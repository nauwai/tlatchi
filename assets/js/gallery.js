// Cellule BIOSIS — Galerie « Premières images de Kepler-452c »
// Clic sur une image : visionneuse plein écran (<dialog>).
// Navigation : flèches à l'écran, flèches du clavier, balayage au doigt. Échap pour fermer.

(() => {
  const items = [...document.querySelectorAll('.gallery-item')];
  const box = document.getElementById('lightbox');
  if (!items.length || !box) return;

  const img     = box.querySelector('.lightbox-img');
  const place   = box.querySelector('.lightbox-place');
  const meta    = box.querySelector('.lightbox-meta');
  const counter = box.querySelector('.lightbox-count');
  const prev    = box.querySelector('.lightbox-prev');
  const next    = box.querySelector('.lightbox-next');
  const close   = box.querySelector('.lightbox-close');
  const pad = (n) => String(n).padStart(2, '0');
  let index = 0;

  function show(i) {
    index = (i + items.length) % items.length;
    const it = items[index];
    const thumb = it.querySelector('img');
    box.classList.add('is-loading');
    img.onload = () => box.classList.remove('is-loading');
    img.src = it.dataset.full || thumb.src;
    img.alt = thumb.alt;
    place.textContent = it.dataset.place;
    meta.textContent = `${it.dataset.date} · ${it.dataset.author}`;
    counter.textContent = `${pad(index + 1)} / ${pad(items.length)}`;
    // Précharge la suivante pour une navigation instantanée
    const n = items[(index + 1) % items.length];
    new Image().src = n.dataset.full || n.querySelector('img').src;
  }

  items.forEach((it, i) => it.addEventListener('click', () => {
    show(i);
    box.showModal();
    document.documentElement.classList.add('lightbox-open');
  }));

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  close.addEventListener('click', () => box.close());
  box.addEventListener('close', () => {
    document.documentElement.classList.remove('lightbox-open');
    items[index].focus();
  });
  // Clic sur le fond (hors image et commandes) : fermeture
  box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lightbox-stage')) box.close(); });

  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  // Balayage tactile
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
