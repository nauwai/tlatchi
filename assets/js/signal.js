// Cellule BIOSIS — Visualiseur du signal du secteur 7 (decouverte.html#signal)
//
// Ce qui est mesuré (transmission du 4 décembre, 00:01) : la structure émet de
// la lumière selon un cycle de 47 secondes et un champ électromagnétique faible.
// Ce qui ne l'est pas encore publiquement : la valeur absolue du champ.
// L'intensité affichée est donc RELATIVE (100 % = pic du cycle) et la forme
// exacte de la courbe est une représentation BIOSIS, pas un relevé brut.
//
// Interactions : pause / reprise (bouton ou barre d'espace sur le tracé),
// fenêtre de 1, 3 ou 10 cycles, survol (ou doigt) pour lire une valeur.

(() => {
  const root = document.getElementById('signal');
  if (!root) return;

  const PERIOD = 47;                                   // secondes
  const FIRST_SEEN = '2079-12-03T22:23:00Z';           // premier contact visuel (EVA, 22:23)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Heure de mission = même jour, même heure, année en cours (comme alert.js)
  const t0 = new Date(FIRST_SEEN);
  t0.setUTCFullYear(new Date().getUTCFullYear());
  const T0 = t0.getTime() / 1000;

  // Intensité relative à l'instant t (secondes) : montée rapide, lente décrue,
  // un léger frémissement qui ne se répète pas tout à fait d'un cycle à l'autre.
  function intensity(t) {
    const s = (((t - T0) % PERIOD) + PERIOD) % PERIOD;
    const n = Math.floor((t - T0) / PERIOD);
    const peak = 0.92 + 0.08 * Math.sin(n * 2.3);      // chaque pic diffère un peu
    let v;
    if (s < 2.6) { const k = s / 2.6; v = k * k * (3 - 2 * k) * peak; }
    else v = peak * Math.exp(-(s - 2.6) / 7.5);
    const base = 0.07;
    const grain = 0.012 * Math.sin(t * 5.1) + 0.008 * Math.sin(t * 13.7 + 1.3);
    const ripple = v * 0.035 * Math.sin(t * 2 * Math.PI * 1.6);
    return Math.max(0, Math.min(1, base + v * (1 - base) + grain + ripple));
  }
  const phase = (t) => (((t - T0) % PERIOD) + PERIOD) % PERIOD;

  // ---------- Éléments ----------
  const canvas = root.querySelector('canvas');
  const wrap = root.querySelector('.sig-canvas-wrap');
  const readout = root.querySelector('.sig-readout');
  const playBtn = root.querySelector('.sig-play');
  const zoomBtns = [...root.querySelectorAll('[data-cycles]')];
  const ring = root.querySelector('.sig-ring .progress');
  const ringText = root.querySelector('.sig-ring text');
  const out = (k) => root.querySelector(`[data-sig="${k}"]`);
  const ctx = canvas.getContext('2d');

  const css = getComputedStyle(document.documentElement);
  const C = {
    line: css.getPropertyValue('--dark-ink').trim() || '#f5f3f1',
    grid: css.getPropertyValue('--dark-line').trim() || '#2E2921',
    text: css.getPropertyValue('--dark-ink-3').trim() || '#8f8a83',
    now: css.getPropertyValue('--accent').trim() || '#f0521c',
    mono: css.getPropertyValue('--font-mono').trim() || 'monospace'
  };

  let cycles = 3;
  let paused = false;
  let frozenAt = 0;          // heure affichée quand le tracé est en pause
  let hoverX = null;
  let W = 0, H = 0, dpr = 1;

  const resize = () => {
    const r = wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', () => { resize(); draw(); });

  const nowSec = () => Date.now() / 1000;
  const viewEnd = () => (paused ? frozenAt : nowSec());

  // ---------- Tracé ----------
  const PAD_T = 28, PAD_B = 26, PAD_R = 56;
  const yOf = (v) => PAD_T + (1 - v) * (H - PAD_T - PAD_B);

  function draw() {
    const end = viewEnd();
    const span = cycles * PERIOD;
    const start = end - span;
    const plotW = W - PAD_R;
    const xOf = (t) => ((t - start) / span) * plotW;

    ctx.clearRect(0, 0, W, H);

    // Lignes horizontales : 0, 50, 100 %
    ctx.font = `11px ${C.mono}`;
    ctx.textBaseline = 'middle';
    [0, 0.5, 1].forEach((v) => {
      const y = Math.round(yOf(v)) + 0.5;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.setLineDash(v === 0 ? [] : [2, 4]);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(plotW, y); ctx.stroke();
      ctx.fillStyle = C.text; ctx.fillText(`${v * 100} %`, plotW + 10, y);
    });
    ctx.setLineDash([]);

    // Début de chaque cycle : trait vertical + numéro
    const firstN = Math.ceil((start - T0) / PERIOD);
    ctx.textBaseline = 'top';
    for (let n = firstN; T0 + n * PERIOD <= end; n++) {
      const x = Math.round(xOf(T0 + n * PERIOD)) + 0.5;
      ctx.strokeStyle = C.grid;
      ctx.beginPath(); ctx.moveTo(x, PAD_T - 8); ctx.lineTo(x, H - PAD_B); ctx.stroke();
      if (cycles <= 3 || n % 2 === 0) { ctx.fillStyle = C.text; ctx.fillText(`N° ${n + 1}`, x + 6, 8); }
    }

    // Courbe
    const step = Math.max(1, Math.floor(plotW / 900));
    ctx.beginPath();
    for (let x = 0; x <= plotW; x += step) {
      const t = start + (x / plotW) * span;
      const y = yOf(intensity(t));
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.lineTo(plotW, yOf(0)); ctx.lineTo(0, yOf(0)); ctx.closePath();
    ctx.globalAlpha = 0.06; ctx.fillStyle = C.line; ctx.fill(); ctx.globalAlpha = 1;

    // « Maintenant » (ou instant figé) : trait orange au bord droit
    const xn = plotW - 0.5;
    ctx.strokeStyle = paused ? C.text : C.now;
    ctx.beginPath(); ctx.moveTo(xn, PAD_T - 8); ctx.lineTo(xn, H - PAD_B); ctx.stroke();
    ctx.fillStyle = paused ? C.text : C.now;
    ctx.beginPath(); ctx.arc(xn, yOf(intensity(end)), 3.5, 0, Math.PI * 2); ctx.fill();

    // Axe du temps (secondes avant l'instant affiché)
    ctx.fillStyle = C.text; ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left'; ctx.fillText(`− ${span} s`, 4, H - 6);
    ctx.textAlign = 'right'; ctx.fillText(paused ? 'en pause' : 'maintenant', plotW - 6, H - 6);
    ctx.textAlign = 'left';

    // Lecture au survol
    if (hoverX !== null && hoverX <= plotW) {
      const t = start + (hoverX / plotW) * span;
      const v = intensity(t);
      ctx.strokeStyle = C.text; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(hoverX + 0.5, PAD_T - 8); ctx.lineTo(hoverX + 0.5, H - PAD_B); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(hoverX, yOf(v), 3, 0, Math.PI * 2); ctx.fill();
      readout.hidden = false;
      readout.textContent = `${(end - t).toFixed(1).replace('.', ',')} s avant · ${Math.round(v * 100)} % · ${phase(t).toFixed(1).replace('.', ',')} s du cycle`;
      const rw = readout.offsetWidth;
      readout.style.left = `${Math.min(Math.max(8, hoverX - rw / 2), W - rw - 8)}px`;
    } else {
      readout.hidden = true;
    }
  }

  // ---------- Données en direct (toujours sur l'heure réelle) ----------
  const fmt = (n, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const CIRC = 2 * Math.PI * 38;
  if (ring) ring.style.strokeDasharray = CIRC;

  function update() {
    const t = nowSec();
    const s = phase(t);
    const count = Math.floor((t - T0) / PERIOD) + 1;
    out('count').textContent = count > 0 ? fmt(count) : '--';
    out('intensity').textContent = `${fmt(intensity(t) * 100)} %`;
    out('next').textContent = `${fmt(PERIOD - s, 0)} s`;
    if (ring) ring.style.strokeDashoffset = CIRC * (1 - s / PERIOD);
    if (ringText) ringText.textContent = fmt(Math.floor(s));
  }

  // ---------- Boucle ----------
  let last = 0;
  function loop(ts) {
    // 30 images/s suffisent ; 1 image/s si l'utilisateur réduit les animations
    const every = reduceMotion ? 1000 : 33;
    if (ts - last >= every) { last = ts; draw(); update(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------- Interactions ----------
  function setPaused(p) {
    paused = p;
    if (p) frozenAt = nowSec();
    playBtn.setAttribute('aria-pressed', String(p));
    playBtn.textContent = p ? 'Reprendre' : 'Pause';
    draw();
  }
  playBtn.addEventListener('click', () => setPaused(!paused));
  wrap.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); setPaused(!paused); } });

  zoomBtns.forEach((b) => b.addEventListener('click', () => {
    cycles = Number(b.dataset.cycles);
    zoomBtns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    draw();
  }));

  const pointer = (e) => { const r = wrap.getBoundingClientRect(); hoverX = e.clientX - r.left; draw(); };
  wrap.addEventListener('pointermove', pointer);
  wrap.addEventListener('pointerdown', pointer);
  wrap.addEventListener('pointerleave', () => { hoverX = null; draw(); });
})();
