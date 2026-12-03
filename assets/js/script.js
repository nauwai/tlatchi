// Cellule BIOSIS — scripts de la page d'accueil

// ---------- Menu mobile ----------
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('main-nav');

toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('is-open', !open);
  document.querySelector('.site-header').classList.toggle('menu-open', !open);
});

// Ferme le menu après un clic sur un lien
nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
    document.querySelector('.site-header').classList.remove('menu-open');
  });
});

// ---------- Menu déroulant « Resources » ----------
// Clic pour ouvrir / fermer ; survol sur ordinateur ; fermé par Échap,
// par un clic ailleurs ou par le choix d'un lien.
const dropToggle = document.querySelector('.nav-drop-toggle');
const drop = dropToggle?.closest('.nav-drop');
if (dropToggle && drop) {
  const setDrop = (open) => dropToggle.setAttribute('aria-expanded', String(open));
  const isOpen = () => dropToggle.getAttribute('aria-expanded') === 'true';

  dropToggle.addEventListener('click', () => setDrop(!isOpen()));

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 721px)');
  let closeTimer;
  drop.addEventListener('mouseenter', () => { if (canHover.matches) { clearTimeout(closeTimer); setDrop(true); } });
  drop.addEventListener('mouseleave', () => { if (canHover.matches) closeTimer = setTimeout(() => setDrop(false), 150); });

  document.addEventListener('click', (e) => { if (!drop.contains(e.target)) setDrop(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setDrop(false); dropToggle.focus(); }
  });
  drop.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrop(false)));
}

// ---------- Header : transparent sur la scène 3D, clair ensuite ----------
const header = document.querySelector('.site-header');
const heroStage = document.querySelector('.hero-stage');
const onScroll = () => {
  const y = window.scrollY;
  const onHero = heroStage && y < heroStage.offsetHeight - header.offsetHeight;
  header.classList.toggle('on-hero', !!onHero);
  header.classList.toggle('is-scrolled', !onHero && y > 8);
};
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();
