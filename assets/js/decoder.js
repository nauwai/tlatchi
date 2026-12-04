// Cellule BIOSIS — Décodeur de la séquence du secteur 7 (decodeur.html#decoder)
//
// Quatre étapes, sur le même tracé :
//   1. Capter      : le signal brut, avec le bruit. Un curseur filtre le bruit.
//   2. Isoler      : la séquence se répète tous les 47 temps (3 min 41 s).
//   3. Transcrire  : impulsion = 1, silence = 0 ; on compte chaque groupe.
//   4. Interpréter : 2, 3, 5, 7, 11, 13 : les six premiers nombres premiers.
//
// Interactions : étapes (boutons, ← → sur le tracé), précédent / suivant,
// décodage automatique, filtre du bruit, survol du tracé, clic sur un groupe,
// question « quel groupe vient ensuite ? ».
// Données : assets/js/decoder-data.js.

(() => {
  const root = document.getElementById('decoder');
  const D = window.DECODER;
  if (!root || !D) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Séquence ----------
  const GROUPS = D.groups;
  const REP = [];                                     // une répétition : 1 = impulsion, 0 = silence
  const GROUP_AT = [];                                // { start, len } de chaque groupe
  GROUPS.forEach((g) => {
    GROUP_AT.push({ start: REP.length, len: g });
    for (let i = 0; i < g; i++) REP.push(1);
    REP.push(0);
  });
  const REP_LEN = REP.length;                         // 47 avec 2, 3, 5, 7, 11, 13
  const SLOTS = REP.concat(REP);                      // ce qui a été capté : deux répétitions
  const SPS = 24;                                     // échantillons par temps
  const N = SLOTS.length * SPS;

  // ---------- Signal simulé (déterministe : le même à chaque visite) ----------
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = rng(4710);
  const clean = new Float32Array(N);
  const noise = new Float32Array(N);
  let n = 0;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(i / SPS);
    const s = (i % SPS) / SPS;
    if (SLOTS[k]) {
      const peak = 0.9 + 0.08 * Math.sin(k * 1.7);
      clean[i] = s < 0.18 ? ((s / 0.18) ** 2) * (3 - 2 * (s / 0.18)) * peak : peak * Math.exp(-(s - 0.18) / 0.22);
    }
    n = 0.55 * n + 0.45 * (rand() * 2 - 1);
    const drift = 0.14 * Math.sin(i / SPS * 0.6) + 0.07 * Math.sin(i / SPS * 2.3 + 1);
    const spike = rand() < 0.006 ? 0.35 + rand() * 0.3 : 0;
    noise[i] = 0.32 * n + drift + spike;
  }
  const BASE = 0.06;
  const value = (i, f) => Math.max(0, Math.min(1, BASE + clean[i] * (1 - BASE) + (1 - f) * noise[i] + 0.012 * Math.sin(i * 0.9)));

  // ---------- Éléments ----------
  const canvas = root.querySelector('canvas');
  const wrap = root.querySelector('.sig-canvas-wrap');
  const readout = root.querySelector('.sig-readout');
  const ctx = canvas.getContext('2d');
  const stepBtns = [...root.querySelectorAll('[data-go]')];
  const panels = [...root.querySelectorAll('[data-panel]')];
  const prevBtn = root.querySelector('[data-prev]');
  const nextBtn = root.querySelector('[data-next]');
  const autoBtn = root.querySelector('[data-auto]');
  const filterWrap = root.querySelector('.dec-filter');
  const filterInput = root.querySelector('#dec-filter');
  const filterOut = root.querySelector('[data-filter-out]');
  const binaryOut = root.querySelector('[data-binary]');
  const groupsOut = root.querySelector('[data-groups]');
  const quiz = root.querySelector('.dec-quiz');
  const quizMsg = root.querySelector('[data-quiz-msg]');
  const live = root.querySelector('[data-live]');

  const css = getComputedStyle(document.documentElement);
  const C = {
    line: css.getPropertyValue('--dark-ink').trim() || '#f5f3f1',
    grid: css.getPropertyValue('--dark-line').trim() || '#2E2921',
    text: css.getPropertyValue('--dark-ink-3').trim() || '#8f8a83',
    text2: css.getPropertyValue('--dark-ink-2').trim() || '#b8b3ac',
    band: css.getPropertyValue('--secondary').trim() || '#221E18',
    mono: css.getPropertyValue('--font-mono').trim() || 'monospace'
  };

  const LABELS = [
    "Tracé du signal brut capté dans le secteur 7 : des impulsions noyées dans le bruit.",
    "Tracé filtré : la même suite d'impulsions et de silences se répète tous les 47 temps.",
    "Une répétition transcrite : groupes de 2, 3, 5, 7, 11 et 13 impulsions, séparés par un silence.",
    "La séquence et le groupe suivant attendu, de 17 impulsions, s'il y en avait un."
  ];

  let step = 0;
  let filter = 0;
  let sel = null;            // groupe sélectionné (étapes 3 et 4)
  let hoverX = null;
  let reveal = 1;            // 0 → 1 : tracé dessiné progressivement au changement d'étape
  let W = 0, H = 0, dpr = 1;
  let autoTimers = [];

  // ---------- Textes produits par le décodage ----------
  const pad = (x) => String(x).padStart(2, '0');
  const mmss = (s) => `${Math.floor(s / 60)} min ${pad(Math.round(s % 60))} s`;
  binaryOut.textContent = GROUPS.map((g) => '1'.repeat(g) + ' 0').join(' ');
  groupsOut.innerHTML = GROUPS.map((g, i) =>
    `<li><button type="button" class="dec-chip" data-group="${i}" aria-pressed="false"><strong>${g}</strong><span class="mono">groupe ${i + 1}</span></button></li>`
  ).join('');
  const chips = [...groupsOut.querySelectorAll('[data-group]')];
  root.querySelectorAll('[data-rep-len]').forEach((el) => { el.textContent = REP_LEN; });
  root.querySelectorAll('[data-rep-dur]').forEach((el) => { el.textContent = mmss(REP_LEN * D.slotSeconds); });

  // ---------- Dimensions ----------
  const resize = () => {
    const r = wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // Fenêtre affichée (en temps) selon l'étape
  const view = () => (step <= 1 ? [0, SLOTS.length] : step === 2 ? [0, REP_LEN] : [0, REP_LEN + D.next + 1]);
  const PAD_L = 8, PAD_R = 52;
  const padT = () => (step >= 2 ? 40 : 28);
  const padB = () => (step >= 2 ? 34 : 24);
  const fEff = () => (step === 0 ? filter : 0.94);

  // ---------- Tracé ----------
  function draw() {
    const [v0, v1] = view();
    const pT = padT(), pB = padB();
    const plotW = W - PAD_L - PAD_R;
    const xOf = (slot) => PAD_L + ((slot - v0) / (v1 - v0)) * plotW;
    const yOf = (v) => pT + (1 - v) * (H - pT - pB);
    const slotW = plotW / (v1 - v0);
    const f = fEff();

    ctx.clearRect(0, 0, W, H);
    ctx.font = `11px ${C.mono}`;

    // Étape 2 : bandes des répétitions
    if (step === 1) {
      for (let r = 0; r < 2; r++) {
        const x0 = xOf(r * REP_LEN), x1 = xOf((r + 1) * REP_LEN);
        if (r === 1) { ctx.fillStyle = C.band; ctx.fillRect(x0, 0, x1 - x0, H - pB); }
        ctx.strokeStyle = C.text; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(x0) + 0.5, 0); ctx.lineTo(Math.round(x0) + 0.5, H - pB); ctx.stroke();
        ctx.fillStyle = C.text2; ctx.textBaseline = 'top';
        ctx.fillText(`RÉPÉTITION ${r + 1} · ${REP_LEN} TEMPS`, x0 + 8, 8);
      }
    }

    // Lignes horizontales
    ctx.textBaseline = 'middle';
    [0, 0.5, 1].forEach((v) => {
      const y = Math.round(yOf(v)) + 0.5;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.setLineDash(v === 0 ? [] : [2, 4]);
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(PAD_L + plotW, y); ctx.stroke();
      ctx.fillStyle = C.text; ctx.fillText(`${v * 100} %`, PAD_L + plotW + 10, y);
    });
    // Seuil de détection
    if (step >= 2) {
      const y = Math.round(yOf(0.45)) + 0.5;
      ctx.strokeStyle = C.text; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(PAD_L + plotW, y); ctx.stroke();
      ctx.fillStyle = C.text; ctx.fillText('SEUIL', PAD_L + plotW + 10, y);
    }
    ctx.setLineDash([]);

    // Courbe (révélée de gauche à droite au changement d'étape)
    const lastSlot = Math.min(v1, SLOTS.length);
    const iEnd = Math.floor((v0 + (lastSlot - v0) * reveal) * SPS);
    const path = () => {
      ctx.beginPath();
      for (let i = v0 * SPS; i < iEnd; i++) {
        const x = xOf(i / SPS), y = yOf(value(i, f));
        if (i === v0 * SPS) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    };
    ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
    if (sel !== null && step >= 2) {
      ctx.globalAlpha = 0.3; ctx.strokeStyle = C.line; path(); ctx.stroke(); ctx.globalAlpha = 1;
      const g = GROUP_AT[sel];
      ctx.save();
      ctx.beginPath(); ctx.rect(xOf(g.start), 0, g.len * slotW, H); ctx.clip();
      ctx.strokeStyle = C.line; path(); ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = C.line; path(); ctx.stroke();
    }

    // Étapes 3 et 4 : accolades des groupes + transcription
    if (step >= 2 && reveal === 1) {
      const yB = pT - 14;
      ctx.textAlign = 'center';
      GROUP_AT.forEach((g, i) => {
        const x0 = xOf(g.start) + 2, x1 = xOf(g.start + g.len) - 2;
        const on = sel === null || sel === i;
        ctx.globalAlpha = on ? 1 : 0.35;
        ctx.strokeStyle = C.text2; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x0, yB + 5); ctx.lineTo(x0, yB); ctx.lineTo(x1, yB); ctx.lineTo(x1, yB + 5); ctx.stroke();
        ctx.fillStyle = C.line; ctx.textBaseline = 'bottom';
        ctx.font = `13px ${C.mono}`;
        ctx.fillText(String(g.len), (x0 + x1) / 2, yB - 3);
      });
      ctx.globalAlpha = 1;
      ctx.font = `11px ${C.mono}`;
      ctx.textBaseline = 'middle';
      // 1 / 0 sous chaque temps, si la place le permet ; sinon un point par impulsion
      const yD = H - pB / 2;
      for (let k = 0; k < REP_LEN; k++) {
        const cx = xOf(k + 0.5);
        const gi = GROUP_AT.findIndex((g) => k >= g.start && k < g.start + g.len);
        ctx.globalAlpha = sel === null || sel === gi ? 1 : 0.35;
        ctx.fillStyle = REP[k] ? C.line : C.text;
        if (slotW >= 9) ctx.fillText(REP[k] ? '1' : '0', cx, yD);
        else if (REP[k]) { ctx.beginPath(); ctx.arc(cx, yD, 1.5, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;

      // Étape 4 : le groupe suivant attendu, en pointillés
      if (step === 3) {
        const s0 = REP_LEN, x0 = xOf(s0) + 2, x1 = xOf(s0 + D.next) - 2;
        ctx.strokeStyle = C.text; ctx.setLineDash([3, 4]);
        for (let k = 0; k < D.next; k++) {
          const xa = xOf(s0 + k) + slotW * 0.18, xb = xOf(s0 + k + 0.75);
          ctx.beginPath(); ctx.moveTo(xa, yOf(0.06)); ctx.lineTo(xa, yOf(0.92)); ctx.lineTo(xb, yOf(0.12)); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(x0, yB + 5); ctx.lineTo(x0, yB); ctx.lineTo(x1, yB); ctx.lineTo(x1, yB + 5); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.text; ctx.textBaseline = 'bottom'; ctx.font = `13px ${C.mono}`;
        ctx.fillText(`${D.next} ?`, (x0 + x1) / 2, yB - 3);
        ctx.font = `11px ${C.mono}`; ctx.textBaseline = 'middle';
        ctx.fillText('ATTENDU, NON REÇU', (x0 + x1) / 2, H - pB / 2);
      }
      ctx.textAlign = 'left';
    }

    // Curseur de lecture
    if (hoverX !== null && hoverX >= PAD_L && hoverX <= PAD_L + plotW) {
      const x = Math.round(hoverX) + 0.5;
      ctx.strokeStyle = C.text2; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, pT - 4); ctx.lineTo(x, H - pB); ctx.stroke();
    }
  }

  // ---------- Lecture au survol ----------
  function read(x) {
    const [v0, v1] = view();
    const plotW = W - PAD_L - PAD_R;
    const slotF = v0 + ((x - PAD_L) / plotW) * (v1 - v0);
    const k = Math.floor(slotF);
    if (x < PAD_L || x > PAD_L + plotW || k < v0 || k >= v1) { readout.hidden = true; return; }
    let txt;
    if (k >= SLOTS.length) {
      txt = `Temps ${k + 1} · rien reçu`;
    } else {
      let peak = 0;
      for (let i = k * SPS; i < (k + 1) * SPS; i++) peak = Math.max(peak, value(i, fEff()));
      const inRep = (k % REP_LEN) + 1;
      const t = (k * D.slotSeconds).toFixed(1).replace('.', ',');
      txt = step === 0
        ? `t = ${t} s · intensité ${Math.round(peak * 100)} %`
        : step === 1
          ? `Répétition ${Math.floor(k / REP_LEN) + 1} · temps ${inRep} / ${REP_LEN}`
          : `Temps ${inRep} · ${SLOTS[k] ? 'impulsion → 1' : 'silence → 0'}`;
    }
    readout.textContent = txt;
    readout.hidden = false;
    const w = readout.offsetWidth;
    readout.style.left = `${Math.min(Math.max(x + 12, 8), W - w - 8)}px`;
  }

  // Groupe sous le pointeur (étapes 3 et 4)
  function groupAt(x) {
    const [v0, v1] = view();
    const plotW = W - PAD_L - PAD_R;
    const k = Math.floor(v0 + ((x - PAD_L) / plotW) * (v1 - v0));
    return GROUP_AT.findIndex((g) => k >= g.start && k < g.start + g.len);
  }

  // ---------- Étapes ----------
  function animateReveal() {
    if (reduceMotion) { reveal = 1; draw(); return; }
    const t0 = performance.now();
    const dur = 700;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      reveal = 1 - (1 - p) ** 3;
      draw();
      if (p < 1) requestAnimationFrame(tick);
    };
    reveal = 0;
    requestAnimationFrame(tick);
  }

  function setStep(i, { animate = true } = {}) {
    step = Math.max(0, Math.min(3, i));
    if (step < 2) setSel(null, false);
    stepBtns.forEach((b, j) => {
      b.setAttribute('aria-current', j === step ? 'step' : 'false');
      b.dataset.done = String(j < step);
    });
    panels.forEach((p) => { p.hidden = Number(p.dataset.panel) !== step; });
    prevBtn.disabled = step === 0;
    nextBtn.disabled = step === 3;
    filterWrap.hidden = step !== 0;
    wrap.setAttribute('aria-label', `${LABELS[step]} Flèches gauche et droite : changer d'étape.`);
    live.textContent = `Étape ${step + 1} sur 4 : ${stepBtns[step].querySelector('strong').textContent}`;
    readout.hidden = true;
    hoverX = null;
    if (animate) animateReveal(); else { reveal = 1; draw(); }
  }

  function setSel(i, redraw = true) {
    sel = i === sel ? null : i;
    chips.forEach((c, j) => c.setAttribute('aria-pressed', String(j === sel)));
    if (redraw) draw();
  }

  function setFilter(v) {
    filter = v;
    filterInput.value = Math.round(v * 100);
    filterOut.textContent = `${Math.round(v * 100)} %`;
    draw();
  }

  // ---------- Décodage automatique ----------
  function stopAuto() {
    autoTimers.forEach(clearTimeout);
    autoTimers = [];
    autoBtn.setAttribute('aria-pressed', 'false');
    autoBtn.textContent = 'Décoder automatiquement';
  }
  function runAuto() {
    stopAuto();
    autoBtn.setAttribute('aria-pressed', 'true');
    autoBtn.textContent = 'Arrêter';
    setFilter(0);
    setStep(0);
    const later = (ms, fn) => autoTimers.push(setTimeout(fn, ms));
    // Le filtre monte de 0 à 100 % en 1,6 s
    const STEPS = 16;
    for (let s = 1; s <= STEPS; s++) later(900 + s * 100, () => setFilter(s / STEPS));
    later(3600, () => setStep(1));
    later(6400, () => setStep(2));
    later(9400, () => setStep(3));
    later(9500, stopAuto);
  }

  // ---------- Événements ----------
  stepBtns.forEach((b, j) => b.addEventListener('click', () => { stopAuto(); setStep(j); }));
  prevBtn.addEventListener('click', () => { stopAuto(); setStep(step - 1); });
  nextBtn.addEventListener('click', () => { stopAuto(); if (step === 0 && filter < 1) setFilter(1); setStep(step + 1); });
  autoBtn.addEventListener('click', () => (autoTimers.length ? stopAuto() : runAuto()));
  filterInput.addEventListener('input', () => { stopAuto(); setFilter(filterInput.value / 100); });
  chips.forEach((c, j) => c.addEventListener('click', () => setSel(j)));

  const pos = (e) => e.clientX - wrap.getBoundingClientRect().left;
  wrap.addEventListener('pointermove', (e) => { hoverX = pos(e); read(hoverX); draw(); });
  wrap.addEventListener('pointerleave', () => { hoverX = null; readout.hidden = true; draw(); });
  wrap.addEventListener('click', (e) => {
    if (step < 2) return;
    const g = groupAt(pos(e));
    if (g >= 0) setSel(g);
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); stopAuto(); setStep(step + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stopAuto(); setStep(step - 1); }
  });

  // Question : quel groupe vient ensuite ?
  quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = Number(quiz.elements.guess.value);
    quizMsg.dataset.state = '';
    if (!quiz.elements.guess.value) { quizMsg.textContent = 'Entrez un nombre.'; return; }
    if (v === D.next) {
      quizMsg.dataset.state = 'ok';
      quizMsg.textContent = `C'est aussi la réponse des analystes : 17 est le nombre premier suivant. Mais la structure n'a jamais envoyé ce groupe. Après 13, la séquence recommence à 2.`;
    } else {
      const isPrime = v > 1 && Array.from({ length: Math.floor(Math.sqrt(v)) - 1 }, (_, i) => i + 2).every((d) => v % d);
      quizMsg.textContent = isPrime
        ? `${v} est bien un nombre premier, mais ce n'est pas celui qui suit 13. Indice : il n'y en a qu'un entre 13 et 18.`
        : `Pas tout à fait. Regardez ce que 2, 3, 5, 7, 11 et 13 ont en commun : chacun ne se divise que par 1 et par lui-même.`;
    }
  });

  window.addEventListener('resize', () => { resize(); draw(); });
  resize();
  setFilter(0);
  setStep(0, { animate: false });
})();
