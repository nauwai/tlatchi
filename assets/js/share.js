// Cellule BIOSIS — Partage d'un communiqué
// « Copy link » copie l'adresse de l'article. « Share » ouvre le menu de partage
// du système (mobile surtout), affiché seulement si le navigateur le permet.

(() => {
  const box = document.querySelector('[data-share]');
  if (!box) return;
  const copyBtn = box.querySelector('[data-share-copy]');
  const nativeBtn = box.querySelector('[data-share-native]');
  const msg = box.querySelector('.press-share-msg');
  const url = document.querySelector('link[rel="canonical"]')?.href || location.href;
  const title = document.querySelector('h1')?.textContent.trim() || document.title;

  let timer;
  const say = (text) => {
    msg.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { msg.textContent = ''; }, 2500);
  };

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      say('Link copied');
    } catch (e) {
      // Repli : sélection manuelle si le presse-papiers est bloqué
      window.prompt('Copy this link:', url);
    }
  });

  if (navigator.share) {
    nativeBtn.hidden = false;
    nativeBtn.addEventListener('click', () => {
      navigator.share({ title, url }).catch(() => { /* partage annulé */ });
    });
  }
})();
