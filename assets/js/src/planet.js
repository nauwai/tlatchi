// =========================================================================
// Cellule TLATCHI — Scène 3D du hero
// Kepler-452c (textures cuites dans Blender) + Odyssey IV (modèle Blender .glb)
// L'orbite est calée sur l'heure réelle. La planète se tourne à la souris / au doigt.
// =========================================================================
// SOURCE — ne pas lier directement dans la page.
// Ce fichier est empaqueté (Three.js + textures + modèle) dans assets/js/planet.bundle.js
// pour fonctionner partout : double-clic sur index.html, GitHub Pages, réseau qui bloque les CDN.
// Recompiler après modification :
//   npx esbuild assets/js/src/planet.js --bundle --minify --format=iife \
//     --loader:.jpg=dataurl --loader:.glb=dataurl --outfile=assets/js/planet.bundle.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import colorUrl  from '../../textures/kepler-color.jpg';
import normalUrl from '../../textures/kepler-normal.jpg';
import roughUrl  from '../../textures/kepler-rough.jpg';
import cloudsUrl from '../../textures/kepler-clouds.jpg';
import shipUrl   from '../../models/odyssey-iv.glb';

const stage  = document.querySelector('.hero-stage');
const canvas = document.getElementById('planet-canvas');
const marker = document.getElementById('planet-marker');
const hud = {
  alt:   document.getElementById('hud-alt'),
  vel:   document.getElementById('hud-vel'),
  orbit: document.getElementById('hud-orbit'),
  pos:   document.getElementById('hud-pos'),
};

// ---------- Paramètres de mission ----------
const ORBIT_PERIOD_MS = 3 * 60 * 1000;      // une orbite affichée = 3 min
const PLANET_DAY_MS   = 12 * 60 * 1000;     // une rotation de la planète = 12 min
const ARRIVAL = new Date('2026-12-03T09:00:00+01:00').getTime();
const ORBIT_ALT_KM  = 412;
const ORBIT_VEL_KMS = 7.84;
const R       = 2;                          // rayon de la planète (unités 3D)
const ORBIT_R = R * 1.22;
const SHIP_LENGTH = 0.5;                    // taille affichée du vaisseau

// Zone Alpha — vallée d'Aurelia (sur un continent de la texture)
const ALPHA = { lat: 10, lon: -69 };

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const frozenTime = Date.now();
const clockNow = () => (reduceMotion ? frozenTime : Date.now());

// Même convention que THREE.SphereGeometry (u = phi / 2π, v = 1 - theta / π)
function latLonToDir(lat, lon) {
  const phi = THREE.MathUtils.degToRad(lon + 180);
  const theta = THREE.MathUtils.degToRad(90 - lat);
  return new THREE.Vector3(
    -Math.cos(phi) * Math.sin(theta),
    Math.cos(theta),
    Math.sin(phi) * Math.sin(theta)
  );
}

// =========================================================================
// 1. Moteur de rendu
// =========================================================================
// Sans WebGL (vieux PC, accélération matérielle coupée) : image fixe de secours
const fallback = (reason) => {
  stage.classList.add('no-webgl');
  console.warn('[TLATCHI] Scène 3D désactivée :', reason);
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('contexte WebGL indisponible');
} catch (e) {
  fallback(e.message);
  throw e;
}
canvas.addEventListener('webglcontextlost', () => fallback('contexte WebGL perdu'));

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 200);
camera.position.set(0, 0, 8.2);

// Reflets discrets pour les métaux du vaisseau (la planète n'en reçoit pas)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

// Lumière de l'étoile Kepler-452 (type G, légèrement plus chaude que le Soleil)
const sun = new THREE.DirectionalLight(0xfff1df, 3.6);
sun.position.set(-6, 2.5, 1.5);
scene.add(sun);
scene.add(new THREE.AmbientLight(0x23303d, 0.18));

// Champ d'étoiles fixe et discret
{
  const N = 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(80);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({
    color: 0xffffff, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.4,
  })));
}

// =========================================================================
// 2. Chargement des ressources (textures Blender + modèle)
// =========================================================================
const manager = new THREE.LoadingManager();
manager.onLoad = () => stage.classList.add('is-ready');
manager.onError = (url) => console.warn('[TLATCHI] Ressource non chargée :', url.slice(0, 60));
setTimeout(() => stage.classList.add('is-ready'), 6000);   // filet de sécurité
const texLoader = new THREE.TextureLoader(manager);
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (url, srgb = false) => {
  const t = texLoader.load(url);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
};

// =========================================================================
// 3. Kepler-452c
// =========================================================================
const system = new THREE.Group();        // planète + orbite, positionnés ensemble
scene.add(system);

// Repère piloté par l'utilisateur : la planète ET l'orbite tournent ensemble
const userFrame = new THREE.Group();
system.add(userFrame);

const axialTilt = new THREE.Group();     // inclinaison de l'axe
axialTilt.rotation.z = THREE.MathUtils.degToRad(-14);
userFrame.add(axialTilt);

const spin = new THREE.Group();          // rotation propre (heure réelle)
axialTilt.add(spin);

const planet = new THREE.Mesh(
  new THREE.SphereGeometry(R, 160, 120),
  new THREE.MeshStandardMaterial({
    map: tex(colorUrl, true),
    normalMap: tex(normalUrl),
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: tex(roughUrl),
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0,
  })
);
spin.add(planet);

const cloudTex = tex(cloudsUrl);

// Ombre portée des nuages sur le sol
const cloudShadow = new THREE.Mesh(
  new THREE.SphereGeometry(R * 1.002, 128, 96),
  new THREE.MeshBasicMaterial({
    color: 0x000000, alphaMap: cloudTex, transparent: true, opacity: 0.35, depthWrite: false,
  })
);
spin.add(cloudShadow);

const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(R * 1.008, 128, 96),
  new THREE.MeshStandardMaterial({
    color: 0xffffff, alphaMap: cloudTex, transparent: true, depthWrite: false,
    roughness: 1, metalness: 0, envMapIntensity: 0,
  })
);
spin.add(clouds);

// Atmosphère : diffusion sur le limbe, plus forte côté jour, teinte chaude au terminateur
const lightDirView = new THREE.Vector3();
const atmoMaterial = (back, power, strength) => new THREE.ShaderMaterial({
  uniforms: { uLight: { value: lightDirView } },
  vertexShader: /* glsl */`
    varying vec3 vN; varying vec3 vP;
    void main() {
      vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vP = mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 uLight;
    varying vec3 vN; varying vec3 vP;
    void main() {
      vec3 v = normalize(-vP);
      vec3 n = normalize(vN) * ${back ? '-1.0' : '1.0'};
      float rim = 1.0 - abs(dot(n, v));
      float l = dot(n, uLight);
      float day = smoothstep(-0.25, 0.55, l);
      float dusk = smoothstep(-0.25, 0.05, l) * (1.0 - smoothstep(0.05, 0.4, l));
      vec3 col = mix(vec3(0.38, 0.62, 1.0), vec3(1.0, 0.55, 0.32), dusk * 0.6);
      float a = pow(rim, ${power.toFixed(1)}) * (day + dusk * 0.5) * ${strength.toFixed(2)};
      gl_FragColor = vec4(col, a);
    }`,
  side: back ? THREE.BackSide : THREE.FrontSide,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
axialTilt.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 96, 72), atmoMaterial(false, 3.5, 0.9)));
axialTilt.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 96, 72), atmoMaterial(true, 6.0, 1.6)));

// Repère de la zone Alpha, attaché à la surface
const alphaPoint = new THREE.Object3D();
alphaPoint.position.copy(latLonToDir(ALPHA.lat, ALPHA.lon)).multiplyScalar(R * 1.01);
planet.add(alphaPoint);

// =========================================================================
// 4. Odyssey IV
// =========================================================================
const orbitPlane = new THREE.Group();
orbitPlane.rotation.set(THREE.MathUtils.degToRad(66), 0, THREE.MathUtils.degToRad(24));
userFrame.add(orbitPlane);

{
  const pts = [];
  for (let i = 0; i <= 256; i++) {
    const t = (i / 256) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t) * ORBIT_R, Math.sin(t) * ORBIT_R, 0));
  }
  orbitPlane.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 })
  ));
}

// Traînée derrière le vaisseau
const TRAIL_N = 90;
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
{
  const col = new Float32Array(TRAIL_N * 3);
  for (let i = 0; i < TRAIL_N; i++) {
    const k = Math.pow(1 - i / TRAIL_N, 2) * 0.8;
    col.set([k * 0.75, k * 0.88, k], i * 3);
  }
  trailGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
orbitPlane.add(new THREE.Line(trailGeo, new THREE.LineBasicMaterial({
  vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
})));

const ship = new THREE.Group();          // pivot orienté sur la trajectoire
orbitPlane.add(ship);
let gravityRing = null;

new GLTFLoader(manager).load(shipUrl, (gltf) => {
  const model = gltf.scene;

  // Mise à l'échelle : le vaisseau (axe +X) mesure SHIP_LENGTH
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const s = SHIP_LENGTH / size.x;
  model.scale.setScalar(s);
  model.position.copy(center).multiplyScalar(-s);

  // L'anneau de gravité et ses rayons tournent autour de l'axe du vaisseau
  gravityRing = new THREE.Group();
  model.add(gravityRing);
  const parts = [];
  model.traverse((o) => { if (/^(Gravity_Ring|Spoke)/.test(o.name)) parts.push(o); });
  parts.forEach((o) => gravityRing.attach(o));

  // Lueur des propulseurs ioniques
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color: 0x7fb6ff, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0.9,
  }));
  glow.scale.setScalar(SHIP_LENGTH * 0.35);
  glow.position.x = -SHIP_LENGTH * 0.53;
  ship.add(glow);

  ship.add(model);
});

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(160,200,255,0.55)');
  grd.addColorStop(1, 'rgba(120,170,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// =========================================================================
// 5. Cadrage responsive : la planète remplit l'arrière-plan
// =========================================================================
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (camera.aspect > 1.15) {
    // Plus l'écran est large, plus la planète glisse à droite (le texte reste libre)
    system.position.set(R * Math.min(0.35 + 0.45 * camera.aspect, 1.6), -R * 0.1, 0);
    camera.position.z = 8.2;
  } else {
    system.position.set(0, -R * 1.55, 0);
    camera.position.z = 12;
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  lightDirView.copy(sun.position).normalize().transformDirection(camera.matrixWorldInverse);
}
new ResizeObserver(layout).observe(stage);
layout();

// =========================================================================
// 6. Rotation de la planète à la souris / au doigt
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const user = { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, dragging: false, x: 0, y: 0, id: null };

function hitsPlanet(e) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(planet, false).length > 0;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!hitsPlanet(e)) return;
  user.dragging = true;
  user.id = e.pointerId;
  user.x = e.clientX; user.y = e.clientY;
  user.vYaw = user.vPitch = 0;
  canvas.setPointerCapture(e.pointerId);
  stage.classList.add('is-dragging');
});

canvas.addEventListener('pointermove', (e) => {
  if (!user.dragging) {
    stage.classList.toggle('is-over-planet', e.pointerType === 'mouse' && hitsPlanet(e));
    return;
  }
  const dx = e.clientX - user.x, dy = e.clientY - user.y;
  user.x = e.clientX; user.y = e.clientY;
  const k = 0.006;
  user.vYaw = dx * k;
  user.vPitch = dy * k;
  user.yaw += user.vYaw;
  user.pitch = THREE.MathUtils.clamp(user.pitch + user.vPitch, -0.9, 0.9);
});

const endDrag = (e) => {
  if (!user.dragging || e.pointerId !== user.id) return;
  user.dragging = false;
  stage.classList.remove('is-dragging');
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerleave', () => stage.classList.remove('is-over-planet'));

// Clavier : flèches quand le canvas a le focus
canvas.addEventListener('keydown', (e) => {
  const step = 0.15;
  if (e.key === 'ArrowLeft')  user.yaw -= step;
  if (e.key === 'ArrowRight') user.yaw += step;
  if (e.key === 'ArrowUp')    user.pitch = Math.max(-0.9, user.pitch - step);
  if (e.key === 'ArrowDown')  user.pitch = Math.min(0.9, user.pitch + step);
  if (e.key.startsWith('Arrow')) e.preventDefault();
});

// =========================================================================
// 7. Animation calée sur l'heure réelle
// =========================================================================
const tmp = new THREE.Vector3();
const vel = new THREE.Vector3();
const radial = new THREE.Vector3();
const zAxis = new THREE.Vector3();
const basis = new THREE.Matrix4();
const pad = (n, l = 4) => String(n).padStart(l, '0');
let lastHud = 0, lastT = performance.now();

function update(now, dt) {
  // Inertie après un lâcher, puis retour doux de l'inclinaison
  if (!user.dragging) {
    user.yaw += user.vYaw;
    user.pitch = THREE.MathUtils.clamp(user.pitch + user.vPitch, -0.9, 0.9);
    user.vYaw *= 0.94; user.vPitch *= 0.94;
    if (Math.abs(user.vPitch) < 0.0005) user.pitch *= 0.985;
  }
  userFrame.rotation.set(user.pitch, user.yaw, 0);

  const day = (now / PLANET_DAY_MS) * Math.PI * 2;
  spin.rotation.y = day;
  clouds.rotation.y = day * 0.08;          // les nuages dérivent un peu plus vite
  cloudShadow.rotation.y = day * 0.08 + 0.004;

  // Position orbitale
  const angle = (now / ORBIT_PERIOD_MS) * Math.PI * 2;
  ship.position.set(Math.cos(angle) * ORBIT_R, Math.sin(angle) * ORBIT_R, 0);
  vel.set(-Math.sin(angle), Math.cos(angle), 0);           // +X du modèle = sens de marche
  radial.set(Math.cos(angle), Math.sin(angle), 0);
  zAxis.crossVectors(vel, radial);
  basis.makeBasis(vel, radial, zAxis);
  ship.quaternion.setFromRotationMatrix(basis);
  if (gravityRing) gravityRing.rotation.x += dt * 0.5;

  const arr = trailGeo.attributes.position.array;
  for (let i = 0; i < TRAIL_N; i++) {
    const t = angle - 0.03 - i * 0.012;
    arr[i * 3] = Math.cos(t) * ORBIT_R;
    arr[i * 3 + 1] = Math.sin(t) * ORBIT_R;
    arr[i * 3 + 2] = 0;
  }
  trailGeo.attributes.position.needsUpdate = true;

  // Étiquette de la zone Alpha (masquée sur la face cachée)
  scene.updateMatrixWorld();
  alphaPoint.getWorldPosition(tmp);
  const c = system.getWorldPosition(new THREE.Vector3());
  const facing = tmp.clone().sub(c).normalize().dot(camera.position.clone().sub(tmp).normalize());
  tmp.project(camera);
  if (marker) {
    const x = (tmp.x * 0.5 + 0.5) * stage.clientWidth;
    const y = (-tmp.y * 0.5 + 0.5) * stage.clientHeight;
    marker.style.transform = `translate(${x}px, ${y}px)`;
    marker.classList.toggle('is-hidden', facing < 0.25 || x > stage.clientWidth - 150 || y > stage.clientHeight - 20);
  }

  // Télémétrie (4 fois par seconde)
  if (now - lastHud > 250 || reduceMotion) {
    lastHud = now;
    const orbitNo = Math.max(1, Math.floor((now - ARRIVAL) / ORBIT_PERIOD_MS) + 1);
    ship.getWorldPosition(tmp);
    planet.worldToLocal(tmp).normalize();
    const lat = THREE.MathUtils.radToDeg(Math.asin(tmp.y));
    let lon = THREE.MathUtils.radToDeg(Math.atan2(tmp.z, -tmp.x)) - 180;
    if (lon < -180) lon += 360;
    const alt = ORBIT_ALT_KM + Math.sin(angle * 2) * 3.4;
    const fmt = (v, p, n) => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? p : n}`;
    if (hud.alt) hud.alt.textContent = `${alt.toFixed(1)} km`;
    if (hud.vel) hud.vel.textContent = `${(ORBIT_VEL_KMS - Math.sin(angle * 2) * 0.02).toFixed(2)} km/s`;
    if (hud.orbit) hud.orbit.textContent = pad(orbitNo);
    if (hud.pos) hud.pos.textContent = `${fmt(lat, 'N', 'S')} · ${fmt(lon, 'E', 'W')}`;
  }
}

let running = true;
function frame() {
  if (!running) return;
  const t = performance.now();
  const dt = Math.min((t - lastT) / 1000, 0.1);
  lastT = t;
  update(clockNow(), reduceMotion ? 0 : dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// Pause quand le hero n'est pas visible (économie batterie)
new IntersectionObserver(([e]) => {
  const was = running;
  running = e.isIntersecting;
  if (running && !was) { lastT = performance.now(); requestAnimationFrame(frame); }
}).observe(stage);
requestAnimationFrame(frame);
