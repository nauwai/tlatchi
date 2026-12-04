// Cellule BIOSIS — Suivi de l'EVA · AFFICHAGE
// Lit window.EVA (assets/js/eva-data.js) et remplit eva.html :
// statut, carte du secteur 7, étapes cliquables, fil horodaté, données, images.
// Aucune donnée ici : pour ajouter une mise à jour, éditer eva-data.js.

(() => {
  const eva = window.EVA;
  if (!eva) return;

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const hhmm = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const day = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}`; };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Heure de mission = même jour, même heure, année en cours (comme alert.js)
  const toNow = (iso) => { const d = new Date(iso); d.setUTCFullYear(new Date().getUTCFullYear()); return d; };

  const log = [...eva.log].sort((a, b) => new Date(a.at) - new Date(b.at));
  const steps = log.filter((e) => e.map);
  const live = !eva.endedAt;

  // ---------- Statut ----------
  const pill = $('[data-eva="status"]');
  if (pill) {
    pill.dataset.state = live ? 'live' : 'ended';
    pill.querySelector('span').textContent = live ? 'EVA en cours' : 'EVA terminée';
  }
  const set = (key, text) => { const el = $(`[data-eva="${key}"]`); if (el) el.textContent = text; };
  set('crew', eva.crew.join(' · '));
  set('last', `${hhmm(log[log.length - 1].at)} UTC`);

  const durEl = $('[data-eva="duration"]');
  const fmtDur = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${Math.floor(s / 3600)} h ${pad(Math.floor((s % 3600) / 60))}`;
  };
  const tick = () => {
    if (!durEl) return;
    const start = toNow(eva.startedAt);
    const end = eva.endedAt ? toNow(eva.endedAt) : new Date();
    durEl.textContent = end < start ? '--' : fmtDur(end - start);
  };
  tick();
  if (live) setInterval(tick, 30000);

  // ---------- Carte ----------
  const svg = $('#sector-map');
  const el = (name, attrs = {}, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  // Petit générateur déterministe : la carte est la même à chaque visite
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Courbe fermée irrégulière autour d'un sommet (courbe de niveau)
  const contour = (cx, cy, r, wobble) => {
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      let k = 1;
      wobble.forEach(([amp, freq, ph]) => { k += amp * Math.sin(freq * a + ph); });
      pts.push([cx + Math.cos(a) * r * k * 1.25, cy + Math.sin(a) * r * k * 0.85]);
    }
    return smooth(pts, true);
  };

  // Catmull-Rom → courbes de Bézier
  function smooth(p, closed) {
    const n = p.length;
    const at = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + (closed ? ' Z' : '');
  }

  let pois = [];
  let routeLength = 0;

  if (svg) {
    const W = 1000, H = 640;

    // Quadrillage : colonnes A–J, rangées 1–6 (100 unités = 50 m)
    const grid = el('g', { class: 'grid' }, svg);
    for (let x = 100; x < W; x += 100) el('line', { x1: x, y1: 0, x2: x, y2: H }, grid);
    for (let y = 100; y < H; y += 100) el('line', { x1: 0, y1: y, x2: W, y2: y }, grid);
    'ABCDEFGHIJ'.split('').forEach((c, i) => { const t = el('text', { x: i * 100 + 8, y: 18 }, grid); t.textContent = c; });
    for (let r = 1; r <= 6; r++) { const t = el('text', { x: 8, y: r * 100 - 8 }, grid); t.textContent = r; }

    // Fond de vallée asséché
    const valley = 'M-20,620 C160,580 330,500 470,420 S700,300 1020,250';
    el('path', { class: 'riverbed', d: valley }, svg);
    el('path', { class: 'riverbed-line', d: valley }, svg);

    // Reliefs : un sommet = une série de courbes de niveau
    const hills = [
      { x: 230, y: 190, n: 9, step: 19 },
      { x: 600, y: 70, n: 7, step: 17 },
      { x: 930, y: 520, n: 8, step: 18 },
      { x: 330, y: 640, n: 4, step: 16 }
    ];
    const relief = el('g', {}, svg);
    hills.forEach((h) => {
      const wob = [[0.06 + rand() * 0.05, 2, rand() * 6], [0.04 + rand() * 0.04, 3, rand() * 6], [0.03, 5, rand() * 6]];
      for (let k = 1; k <= h.n; k++) {
        wob.forEach((w) => { w[2] += 0.18; });
        el('path', { class: `contour${k % 4 === 0 ? ' is-index' : ''}`, d: contour(h.x, h.y, k * h.step, wob) }, relief);
      }
    });

    // Lieux
    const label = (x, y, text, cls = 'place-label', anchor = 'start') => {
      const t = el('text', { x, y, class: cls, 'text-anchor': anchor }, svg);
      t.textContent = text;
      return t;
    };
    label(130, 118, 'Terrasses stratifiées');
    label(24, 626, `← ${eva.origin} · ${(eva.originDistance / 1000).toLocaleString('fr-FR')} km`);

    // Périmètre de 30 m autour de la structure
    const S = eva.structure;
    el('circle', { class: 'zone', cx: S.x, cy: S.y, r: 30 / eva.scale }, svg);
    label(S.x, S.y - 30 / eva.scale - 10, 'Périmètre 30 m', 'zone-label', 'middle');

    // Tracé du parcours
    const route = [[-20, 610]];
    steps.forEach((s) => {
      (eva.via?.[s.at] || []).forEach((v) => route.push([v.x, v.y]));
      route.push([s.map.x, s.map.y]);
    });
    const routePath = el('path', { class: 'route-done', d: smooth(route, false) }, svg);
    routeLength = routePath.getTotalLength ? routePath.getTotalLength() : 0;

    // La structure
    const sg = el('g', { class: 'structure' }, svg);
    el('path', { d: `M${S.x},${S.y - 18} L${S.x + 8},${S.y} L${S.x},${S.y + 14} L${S.x - 8},${S.y} Z` }, sg);
    el('path', { d: `M${S.x},${S.y - 18} L${S.x},${S.y + 14}`, style: 'stroke-width:0.6' }, sg);
    label(S.x + 16, S.y + 4, S.label);

    // Étapes cliquables
    steps.forEach((s, i) => {
      const isHere = live && i === steps.length - 1;
      const g = el('g', {
        class: 'poi', tabindex: 0, role: 'button',
        'aria-label': `Étape ${i + 1}, ${hhmm(s.at)} : ${s.label}`
      }, svg);
      if (isHere) {
        el('circle', { class: 'here-ring', cx: s.map.x, cy: s.map.y, r: 12 }, g);
        el('circle', { class: 'here-dot', cx: s.map.x, cy: s.map.y, r: 6 }, g);
        const t = el('text', { class: 'here-label', x: s.map.x - 16, y: s.map.y + 30, 'text-anchor': 'middle' }, svg);
        t.textContent = 'Laurent · Wong';
        g.classList.add('is-here');
      } else {
        el('rect', { x: s.map.x - 10, y: s.map.y - 10, width: 20, height: 20, rx: 2 }, g);
        const t = el('text', { x: s.map.x, y: s.map.y + 0.5 }, g);
        t.textContent = i + 1;
      }
      g.addEventListener('click', () => select(i));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
      pois.push(g);
    });

    // Échelle : 100 m
    const sx = W - 40 - 100 / eva.scale, sy = H - 28;
    el('line', { x1: sx, y1: sy, x2: W - 40, y2: sy, stroke: 'currentColor', class: 'dim-line', style: 'stroke:var(--ink);stroke-width:1.2' }, svg);
    el('line', { x1: sx, y1: sy - 5, x2: sx, y2: sy + 5, style: 'stroke:var(--ink)' }, svg);
    el('line', { x1: W - 40, y1: sy - 5, x2: W - 40, y2: sy + 5, style: 'stroke:var(--ink)' }, svg);
    label(sx + 50 / eva.scale, sy - 10, '100 m', 'place-label', 'middle');

    // Nord
    el('path', { d: `M${W - 40},40 L${W - 34},58 L${W - 40},54 L${W - 46},58 Z`, style: 'fill:var(--ink)' }, svg);
    label(W - 40, 32, 'N', 'place-label', 'middle');
  }

  // ---------- Liste des étapes + détail ----------
  const list = $('#map-steps');
  const detail = $('#map-detail');
  let stepButtons = [];
  if (list) {
    list.innerHTML = steps.map((s, i) => `
      <button type="button" class="map-step" aria-pressed="false" data-i="${i}">
        <b>${i + 1}</b><time class="mono" datetime="${esc(s.at)}">${hhmm(s.at)}</time><span>${esc(s.label)}</span>
      </button>`).join('');
    stepButtons = [...list.querySelectorAll('.map-step')];
    stepButtons.forEach((b) => b.addEventListener('click', () => select(Number(b.dataset.i))));
  }

  function select(i) {
    const s = steps[i];
    if (!s) return;
    pois.forEach((p, k) => p.classList.toggle('is-active', k === i));
    stepButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (detail) {
      const isHere = live && i === steps.length - 1;
      detail.innerHTML = `
        <p class="mono">Étape ${i + 1} · ${hhmm(s.at)} UTC · ${esc(s.tag)}${isHere ? ' · position actuelle' : ''}</p>
        <h3>${esc(s.label)}</h3>
        <p>${esc(s.title)}${s.text ? ' ' + esc(s.text) : ''}</p>
        ${s.quote ? `<blockquote>« ${esc(s.quote.text)} »<cite class="mono">${esc(s.quote.by)}</cite></blockquote>` : ''}`;
    }
  }
  select(steps.length - 1);

  // ---------- Fil des mises à jour (plus récent en haut) ----------
  const feed = $('#eva-feed');
  if (feed) {
    const pending = Array.from({ length: live ? (eva.pendingSlots || 0) : 0 }, () =>
      `<li class="feed-pending"><time class="mono">--:--</time><span>Prochain point de l'équipage attendu. Cette page se met à jour dès sa réception.</span></li>`).join('');
    const items = [...log].reverse().map((e, k) => {
      const stepIndex = steps.indexOf(e);
      return `<li class="feed-item${k === 0 ? ' is-latest' : ''}">
        <time class="mono" datetime="${esc(e.at)}">${hhmm(e.at)}<br><span class="feed-tag">${day(e.at)}</span></time>
        <div>
          <p class="mono feed-tag">${esc(e.tag)}</p>
          <h3>${esc(e.title)}</h3>
          ${e.text ? `<p>${esc(e.text)}</p>` : ''}
          ${e.quote ? `<blockquote>« ${esc(e.quote.text)} »<cite class="mono">${esc(e.quote.by)}</cite></blockquote>` : ''}
          ${stepIndex >= 0 ? `<button type="button" class="s7-link" data-goto="${stepIndex}">Voir l'étape ${stepIndex + 1} sur la carte</button>` : ''}
        </div>
      </li>`;
    }).join('');
    feed.innerHTML = pending + items;
    feed.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => {
      select(Number(b.dataset.goto));
      document.getElementById('carte').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
  }

  // ---------- Données ----------
  const data = $('#eva-data');
  if (data) {
    const dist = eva.originDistance + routeLength * eva.scale;
    const rows = [{ label: 'Distance parcourue', value: `≈ ${(Math.round(dist / 100) / 10).toLocaleString('fr-FR')} km`, note: 'depuis le site Delta' }, ...eva.data];
    data.innerHTML = rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</dd></div>`).join('');
  }

  // ---------- Images ----------
  const media = $('#eva-media');
  if (media) {
    media.innerHTML = eva.media.map((m) => m.src
      ? `<figure><img src="${esc(m.src)}" alt="${esc(m.alt || '')}" loading="lazy"><figcaption>${esc(m.caption)}</figcaption></figure>`
      : `<div class="slot-pending"><span class="mono">En attente</span><span>${esc(m.caption)}</span></div>`).join('');
  }
})();
