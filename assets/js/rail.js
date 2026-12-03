// Cellule BIOSIS — Rail de l'équipe
// Les flèches font défiler le rail d'une carte. Elles se grisent aux deux bouts.
// Le défilement natif (trackpad, molette + Maj, doigt) reste disponible.

const rail = document.getElementById('team-rail');
if (rail) {
  const prev = document.querySelector('.rail-prev');
  const next = document.querySelector('.rail-next');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Pas de défilement = largeur d'une carte + l'espace entre deux cartes
  const step = () => {
    const card = rail.querySelector('.team-card');
    if (!card) return rail.clientWidth;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  const go = (dir) => rail.scrollBy({
    left: dir * step(),
    behavior: reduceMotion.matches ? 'auto' : 'smooth',
  });

  function update() {
    const max = rail.scrollWidth - rail.clientWidth;
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= max - 2;
  }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // Clavier : ← → quand le rail a le focus
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });

  rail.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(rail);
  update();
}
