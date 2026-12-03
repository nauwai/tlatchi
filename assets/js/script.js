// Cellule TLATCHI — scripts de la page d'accueil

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

// ---------- Compte à rebours : fin de mission (ven. 4 déc. 2026, 17h00, Paris) ----------
const countdown = document.getElementById('countdown');
const missionEnd = new Date('2026-12-04T17:00:00+01:00');

const pad = (n) => String(n).padStart(2, '0');

function updateCountdown() {
  const diff = missionEnd - new Date();
  if (diff <= 0) {
    countdown.textContent = 'Mission complete';
    return;
  }
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  countdown.textContent = `T-${pad(h)}:${pad(m)}:${pad(s)}`;
}

updateCountdown();
setInterval(updateCountdown, 1000);
