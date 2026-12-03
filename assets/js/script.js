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
