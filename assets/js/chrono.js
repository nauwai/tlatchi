// Cellule BIOSIS — Frise chronologique de la section « À propos »
// Un trait fin = 6 mois. Un trait foncé = une date de la liste EVENTS, cliquable.
// Navigation : clic sur un trait, flèches ‹ ›, touches ← → (frise sélectionnée),
// glisser horizontalement (doigt ou souris).

// ---------- Données (source : dossier de mission AURORA) ----------
// date au format AAAA (ou AAAA-MM si le mois est connu),
// title = au-dessus du curseur, text = en dessous
const EVENTS = [
  { date: '2047', title: 'Premier signal',          text: 'Signatures atmosphériques inhabituelles détectées sur Kepler-452c, à 1 400 années-lumière.' },
  { date: '2058', title: 'Programme AURORA',        text: 'L\'Agence Spatiale Internationale lance AURORA. Budget : 2 000 milliards de crédits.' },
  { date: '2071', title: 'Odyssey IV',              text: 'Achevé après 13 ans de construction en orbite terrestre. 340 mètres de long.' },
  { date: '2072', title: 'Sélection de l\'équipage', text: 'Six astronautes retenus parmi 12 000 candidats, pour 5 ans d\'entraînement.' },
  { date: '2077', title: 'Lancement',               text: 'L\'Odyssey IV quitte l\'orbite terrestre. 8 milliards de témoins.' },
  { date: '2079', title: 'Mise en orbite',          text: 'Après 18 mois de voyage, l\'Odyssey IV atteint l\'orbite de Kepler-452c.' },
];

const START = '2045-01';      // début de la frise
const END   = '2081-12';      // fin de la frise
const TICK_MONTHS = 6;        // un trait fin tous les 6 mois

// ---------- Utilitaires ----------
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
// AAAA seule = milieu de l'année sur la frise, affichée « 2047 »
const toMonths = (d) => { const [y, m] = d.split('-').map(Number); return y * 12 + (m ? m - 1 : 6); };
const fmt = (d) => { const [y, m] = d.split('-').map(Number); return m ? `${MONTHS[m - 1]} ${y}` : String(y); };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const chrono = document.getElementById('chrono');
if (chrono && EVENTS.length) {
  const track  = chrono.querySelector('.chrono-track');
  const ticks  = chrono.querySelector('.chrono-ticks');
  const events = chrono.querySelector('.chrono-events');
  const info   = chrono.querySelector('.chrono-info');
  const prev   = chrono.querySelector('.chrono-prev');
  const next   = chrono.querySelector('.chrono-next');
  const title  = info.querySelector('.chrono-title');
  const text   = info.querySelector('.chrono-text');
  const date   = info.querySelector('.chrono-date');

  // Dates triées et bornes de la frise élargies si une date sort de START / END
  const list = [...EVENTS].sort((a, b) => toMonths(a.date) - toMonths(b.date));
  const t0 = Math.min(toMonths(START), toMonths(list[0].date));
  const t1 = Math.max(toMonths(END), toMonths(list[list.length - 1].date));
  const ratio = (m) => (m - t0) / (t1 - t0 || 1);

  // Les traits sont placés en pixels (translateX) : recalculés au redimensionnement
  const tickEls = [];
  for (let m = t0; m <= t1; m += TICK_MONTHS) {
    const el = document.createElement('span');
    el.dataset.r = ratio(m);
    ticks.appendChild(el);
    tickEls.push(el);
  }

  const buttons = list.map((ev, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chrono-event';
    b.dataset.r = ratio(toMonths(ev.date));
    b.setAttribute('aria-label', `${fmt(ev.date)}, ${ev.title}`);
    b.addEventListener('click', () => select(i));
    events.appendChild(b);
    return b;
  });

  let current = list.length - 1;     // on démarre sur la date la plus récente
  let width = 0;

  function layout() {
    width = track.clientWidth;
    for (const el of [...tickEls, ...buttons]) {
      el.style.transform = `translateX(${(+el.dataset.r * width).toFixed(1)}px)`;
    }
    place();
  }

  function place() {
    // Le bloc d'infos suit la date active sans dépasser des bords ;
    // seul le curseur va jusqu'au trait exact quand on est près d'un bord.
    const half = info.offsetWidth / 2;
    const x = +buttons[current].dataset.r * width;
    const clamped = Math.min(Math.max(x, half), Math.max(width - half, half));
    info.style.transform = `translateX(${clamped}px)`;
    info.style.setProperty('--cursor-shift', `${x - clamped}px`);
  }

  // Changement de texte : sortie rapide, entrée glissée dans le sens du déplacement
  function swapText(ev, dir) {
    const els = [title, text, date];
    const apply = () => {
      title.textContent = ev.title;
      text.textContent = ev.text;
      date.textContent = fmt(ev.date);
    };
    if (reduceMotion.matches || !dir || !els[0].animate) { apply(); return; }
    const out = els.map((el) => el.animate(
      [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-dir * 10}px)` }],
      { duration: 140, easing: 'ease-in', fill: 'forwards' }
    ));
    out[0].finished.then(() => {
      apply();
      els.forEach((el, k) => {
        el.animate(
          [{ opacity: 0, transform: `translateX(${dir * 14}px)` }, { opacity: 1, transform: 'translateX(0)' }],
          { duration: 420, delay: k * 50, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'both' }
        );
      });
      out.forEach((a) => a.cancel());
    }).catch(() => {});
  }

  function select(i, { animate = true } = {}) {
    i = Math.max(0, Math.min(list.length - 1, i));
    const dir = Math.sign(i - current);
    if (i === current && title.textContent) return;
    current = i;

    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    prev.disabled = i === 0;
    next.disabled = i === list.length - 1;

    swapText(list[i], animate ? dir : 0);
    if (animate && dir) {
      chrono.classList.remove('is-moving');
      void chrono.offsetWidth;            // relance l'animation du trait
      chrono.classList.add('is-moving');
    }
    place();
  }

  prev.addEventListener('click', () => select(current - 1));
  next.addEventListener('click', () => select(current + 1));

  // Clavier : ← → / Début / Fin quand la frise ou un de ses boutons a le focus
  chrono.tabIndex = 0;
  chrono.addEventListener('keydown', (e) => {
    const map = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: list.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(map[e.key]);
    if (document.activeElement?.classList.contains('chrono-event')) buttons[current].focus();
  });

  // Glisser horizontalement (doigt ou souris) pour passer à la date voisine
  let startX = null;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  window.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) select(current + (dx < 0 ? 1 : -1));
  });
  window.addEventListener('pointercancel', () => { startX = null; });

  chrono.addEventListener('animationend', () => chrono.classList.remove('is-moving'));

  // Redimensionnement : repositionne sans animation
  let resizeTimer;
  new ResizeObserver(() => {
    chrono.classList.add('no-anim');
    layout();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => chrono.classList.remove('no-anim'), 100);
  }).observe(track);

  // Premier affichage, sans animation
  chrono.classList.add('no-anim');
  layout();
  select(current, { animate: false });
  requestAnimationFrame(() => requestAnimationFrame(() => chrono.classList.remove('no-anim')));
}
