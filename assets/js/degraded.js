// =========================================================================
// Cellule BIOSIS — Mode dégradé « tempête solaire »
// -------------------------------------------------------------------------
// À charger dans le <head> (sans defer) : la classe est posée avant
// l'affichage, donc pas de flash entre mode normal et mode dégradé.
//
// Retour à la normale :
//   - la classe .is-degraded sur <html> active TOUS les effets ;
//   - bouton « Restore signal » (bandeau) / « Simulate solar storm » (flottant) ;
//   - choix mémorisé (localStorage) ; URL ?comms=normal | ?comms=degraded ;
//   - console : BIOSIS.storm(true | false).
//
// Effets (tous courts, jamais bloquants, texte toujours restauré) :
//   1. glitch des titres      : tranches décalées rouge / cyan, tirées au hasard
//   2. décodage du texte      : caractères brouillés qui se « déchiffrent »
//   3. décrochage des images  : cartes et planète secouées, couleurs faussées
//   4. coupure de signal      : écran parasité « SIGNAL LOST » quelques instants
// Robustesse : pause quand l'onglet est caché, effets uniquement sur les
// éléments visibles, pas de chevauchement, arrêt propre au retour à la normale.
// =========================================================================

(() => {
  const KEY = 'biosis-comms';
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- État initial : dégradé par défaut ----------
  const fromUrl = new URLSearchParams(location.search).get('comms');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* navigation privée */ }
  const initial = fromUrl === 'normal' || fromUrl === 'degraded' ? fromUrl : (saved || 'degraded');
  root.classList.toggle('is-degraded', initial === 'degraded');

  const isOn = () => root.classList.contains('is-degraded');

  function setStorm(on) {
    root.classList.toggle('is-degraded', on);
    try { localStorage.setItem(KEY, on ? 'degraded' : 'normal'); } catch (e) { /* ignoré */ }
    if (on) start(); else stop();
  }
  window.BIOSIS = Object.assign(window.BIOSIS || {}, { storm: setStorm });

  // ---------- Utilitaires ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const pad = (n) => String(n).padStart(2, '0');
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  };

  // Minuteries regroupées pour tout arrêter d'un coup
  let timers = new Set();
  let running = false;
  const later = (ms, fn) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  };
  // Boucle à intervalle aléatoire, en pause si l'onglet est caché
  const loop = (min, max, fn) => {
    const next = () => later(rand(min, max), () => {
      if (!running) return;
      if (!document.hidden) { try { fn(); } catch (e) { /* un effet raté ne casse pas les autres */ } }
      next();
    });
    next();
  };
  // Joue une suite d'images (frames) à intervalle fixe.
  // La fonction de fin (restauration) est garantie : à la fin normale,
  // ou immédiatement si le mode dégradé est coupé en cours de route.
  const active = new Set();
  const frames = (count, every, onFrame, onEnd) => {
    let i = 0;
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      active.delete(end);
      if (onEnd) onEnd();
    };
    active.add(end);
    const step = () => {
      if (!running || i >= count) { end(); return; }
      try { onFrame(i++); } catch (e) { end(); return; }
      later(every, step);
    };
    step();
  };

  // ---------- Bandeau d'alerte, bouton de relance, écran de coupure ----------
  let lossScreen;
  function buildUi() {
    const alert = document.createElement('div');
    alert.className = 'storm-alert';
    alert.setAttribute('role', 'status');
    alert.innerHTML = `
      <div class="container storm-alert-inner">
        <span class="storm-status"><span class="storm-dot" aria-hidden="true"></span>
          Tempête solaire<span class="storm-status-long">&nbsp;· Communications dégradées</span></span>
        <span class="storm-metrics">
          <span>Liaison Odyssey IV <b data-storm="signal">34%</b></span>
          <span class="storm-hide-sm">Perte de paquets <b data-storm="loss">41%</b></span>
          <span class="storm-hide-sm storm-hide-md">Fenêtre dans <b data-storm="window">00:12:47</b></span>
        </span>
        <button class="storm-toggle" type="button">Rétablir le signal</button>
      </div>`;
    document.body.prepend(alert);
    alert.querySelector('.storm-toggle').addEventListener('click', () => setStorm(false));

    // Le bandeau masque ses dernières mesures tant qu'elles ne tiennent pas en entier
    // (aucun libellé coupé, quelle que soit la largeur de l'écran)
    const metrics = alert.querySelector('.storm-metrics');
    const fit = () => {
      const items = [...metrics.children];
      items.forEach((el) => { el.hidden = false; });
      for (let i = items.length - 1; i > 0 && metrics.scrollWidth > metrics.clientWidth + 1; i--) items[i].hidden = true;
    };
    new ResizeObserver(fit).observe(alert);
    if (document.fonts) document.fonts.ready.then(fit);

    const resume = document.createElement('button');
    resume.className = 'storm-resume';
    resume.type = 'button';
    resume.textContent = 'Simuler la tempête solaire';
    resume.addEventListener('click', () => setStorm(true));
    document.body.append(resume);

    lossScreen = document.createElement('div');
    lossScreen.className = 'storm-loss';
    lossScreen.setAttribute('aria-hidden', 'true');
    lossScreen.innerHTML = `
      <div class="storm-loss-box">
        <span class="storm-loss-title">Signal perdu</span>
        <span class="storm-loss-sub">Reconnexion à l'Odyssey IV<span class="storm-loss-dots"></span></span>
      </div>`;
    document.body.append(lossScreen);

    // Titres : copie du texte pour les calques de glitch
    document.querySelectorAll('h1, h2').forEach((h) => {
      h.classList.add('storm-glitch');
      h.dataset.text = h.innerText;
    });
  }

  // ---------- Mesures du bandeau ----------
  let windowLeft = 12 * 60 + 47;
  let forcedSignal = null;              // 0 % pendant une coupure
  function tickMetrics() {
    const q = (k) => document.querySelector(`[data-storm="${k}"]`);
    const signal = forcedSignal ?? Math.round(rand(14, 46));
    if (q('signal')) q('signal').textContent = `${pad(signal)}%`;
    if (q('loss')) q('loss').textContent = `${forcedSignal === 0 ? 100 : Math.round(rand(30, 66))}%`;
    windowLeft = windowLeft > 0 ? windowLeft - 1 : 15 * 60;
    const h = Math.floor(windowLeft / 3600), m = Math.floor((windowLeft % 3600) / 60), s = windowLeft % 60;
    if (q('window')) q('window').textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  // ---------- 1. Glitch des titres ----------
  // Chaque image tire au hasard la tranche visible et le décalage des calques.
  const busy = new WeakSet();
  function glitchTitle(el) {
    if (!el || busy.has(el)) return;
    busy.add(el);
    el.dataset.text = el.innerText;                 // suit les changements de texte
    el.classList.add('is-glitching');
    const slice = () => {
      const top = rand(0, 85);
      return `${top.toFixed(1)}% 0 ${Math.max(0, 100 - top - rand(6, 30)).toFixed(1)}% 0`;
    };
    frames(Math.round(rand(5, 10)), 55, () => {
      el.style.setProperty('--g-clip-a', slice());
      el.style.setProperty('--g-clip-b', slice());
      el.style.setProperty('--g-xa', `${rand(-12, 12).toFixed(1)}px`);
      el.style.setProperty('--g-xb', `${rand(-12, 12).toFixed(1)}px`);
      el.style.setProperty('--g-x', `${rand(-4, 4).toFixed(1)}px`);
      el.style.setProperty('--g-skew', `${rand(-6, 6).toFixed(1)}deg`);
    }, () => {
      el.classList.remove('is-glitching');
      ['--g-clip-a', '--g-clip-b', '--g-xa', '--g-xb', '--g-x', '--g-skew'].forEach((p) => el.style.removeProperty(p));
      busy.delete(el);
    });
  }
  const glitchRandomTitle = () => {
    const visible = [...document.querySelectorAll('.storm-glitch')].filter(isVisible);
    if (visible.length) glitchTitle(pick(visible));
  };

  // ---------- 2. Décodage du texte ----------
  // Le texte se brouille d'un coup puis se « déchiffre » en quelques images.
  const GLYPHS = '▓▒░█#@%&$/\\<>_=+?01';
  const TEXT_TARGETS = '.lead, .impact-card p, .impact-tag, .update-card h3, .update-meta, .chrono-title, .chrono-text, .press-body p, .press-meta dd, .journal-main p, .main-nav a, .brand-name';
  function decodeText(el) {
    if (!el || busy.has(el)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const items = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.trim()) items.push({ node, original: node.nodeValue, last: node.nodeValue });
    }
    if (!items.length) return;
    busy.add(el);
    el.classList.add('storm-corrupt');
    const total = Math.round(rand(5, 9));
    frames(total + 1, 55, (i) => {
      const p = i >= total ? 0 : 0.45 * (1 - i / total);     // de 45 % brouillé à 0 %
      items.forEach((it) => {
        if (it.node.nodeValue !== it.last) return;            // texte changé ailleurs : on n'y touche plus
        const next = [...it.original].map((c) => (c.trim() && Math.random() < p ? pick(GLYPHS) : c)).join('');
        it.node.nodeValue = next;
        it.last = next;
      });
    }, () => {
      items.forEach((it) => { if (it.node.nodeValue === it.last) it.node.nodeValue = it.original; });
      el.classList.remove('storm-corrupt');
      busy.delete(el);
    });
  }
  const decodeRandomText = () => {
    const visible = [...document.querySelectorAll(TEXT_TARGETS)].filter((el) => isVisible(el) && el.textContent.trim().length > 3);
    if (visible.length) decodeText(pick(visible));
  };

  // ---------- 3. Décrochage des images ----------
  const IMAGE_TARGETS = '.impact-card, .update-visual, #planet-canvas, .chrono, .press-facts';
  function shakeImage(el) {
    if (!el || busy.has(el)) return;
    busy.add(el);
    el.classList.add('storm-shake');
    frames(Math.round(rand(4, 8)), 60, () => {
      el.style.setProperty('--s-x', `${rand(-14, 14).toFixed(1)}px`);
      el.style.setProperty('--s-y', `${rand(-3, 3).toFixed(1)}px`);
      el.style.setProperty('--s-hue', `${rand(-90, 90).toFixed(0)}deg`);
      el.style.setProperty('--s-clip', `${rand(0, 60).toFixed(0)}% 0 ${rand(0, 40).toFixed(0)}% 0`);
    }, () => {
      el.classList.remove('storm-shake');
      ['--s-x', '--s-y', '--s-hue', '--s-clip'].forEach((p) => el.style.removeProperty(p));
      busy.delete(el);
    });
  }
  const shakeRandomImage = () => {
    const visible = [...document.querySelectorAll(IMAGE_TARGETS)].filter(isVisible);
    if (visible.length) shakeImage(pick(visible));
  };

  // ---------- 4. Coupure de signal (rare) ----------
  function signalLoss() {
    if (!lossScreen || root.classList.contains('storm-hit')) return;
    forcedSignal = 0;
    tickMetrics();
    root.classList.add('storm-hit');
    // Rafale simultanée sur ce qui est à l'écran
    document.querySelectorAll('.storm-glitch').forEach((el) => { if (isVisible(el)) glitchTitle(el); });
    later(rand(900, 1400), () => {
      root.classList.remove('storm-hit');
      forcedSignal = null;
      tickMetrics();
    });
  }

  // ---------- Démarrage / arrêt ----------
  function start() {
    stop();
    running = true;
    tickMetrics();
    loop(1000, 1000, tickMetrics);
    if (reduceMotion.matches) return;        // bandeau seul, sans effets animés
    loop(900, 2200, glitchRandomTitle);
    loop(500, 1300, decodeRandomText);
    loop(1400, 3200, shakeRandomImage);
    loop(11000, 19000, signalLoss);
  }
  function stop() {
    running = false;
    timers.forEach(clearTimeout);
    timers = new Set();
    [...active].forEach((end) => end());     // restaure tout ce qui était en cours
    root.classList.remove('storm-hit');
    forcedSignal = null;
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildUi();
    if (isOn()) start();
  });
})();
