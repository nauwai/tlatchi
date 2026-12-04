// Cellule BIOSIS — Vrai ou faux · AFFICHAGE
// Lit window.FACTCHECK (assets/js/factcheck-data.js) et remplit vrai-ou-faux.html.
// Une carte par affirmation, verdict caché jusqu'au clic, filtre par verdict,
// partage par carte (lien direct #id, X, menu de partage du téléphone).

(() => {
  const data = window.FACTCHECK;
  const grid = document.getElementById('fc-grid');
  if (!data || !grid) return;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const LABEL = { faux: 'Faux', trompeur: 'Trompeur', vrai: 'Vrai' };
  const base = location.href.split('#')[0].split('?')[0];

  // ---------- Déclaration du CCA ----------
  const stmt = document.getElementById('fc-statement-text');
  if (stmt) stmt.innerHTML = data.statement.map((l) => `<p>${esc(l)}</p>`).join('');
  const copyStmt = document.querySelector('[data-copy-statement]');
  copyStmt?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.statement.join('\n') + '\n— Centre de Contrôle Aurora');
      copyStmt.textContent = 'Déclaration copiée';
      setTimeout(() => { copyStmt.textContent = 'Copier la déclaration'; }, 2500);
    } catch (e) { window.prompt('Copiez la déclaration :', data.statement.join(' ')); }
  });

  // ---------- Mise à jour + compteur ----------
  const d = new Date(data.updatedAt);
  const upd = document.getElementById('fc-updated');
  if (upd) upd.textContent = `${data.claims.length} affirmations vérifiées · mis à jour le ${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)} à ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;

  // ---------- Cartes ----------
  grid.innerHTML = data.claims.map((c) => {
    const url = `${base}#${c.id}`;
    const tweet = `Vrai ou faux : « ${c.claim} » ${LABEL[c.verdict]}. Vérifié avec les transmissions du CCA.`;
    const x = `https://x.com/intent/post?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(url)}`;
    return `
    <li id="${esc(c.id)}" class="fc-card" data-verdict="${esc(c.verdict)}">
      <p class="fc-meta mono"><span>Vu sur : ${esc(c.seen)}</span></p>
      <p class="fc-claim">${esc(c.claim)}</p>
      <button type="button" class="fc-reveal" aria-expanded="false" aria-controls="${esc(c.id)}-answer">Voir le verdict</button>
      <div class="fc-answer" id="${esc(c.id)}-answer">
        <div><div class="fc-answer-inner">
          <p class="fc-verdict" data-verdict="${esc(c.verdict)}"><i aria-hidden="true"></i>${LABEL[c.verdict]}</p>
          <p>${esc(c.facts)}</p>
          <p class="fc-source">
            <span class="mono">Source · ${esc(c.source.when)}</span>
            <span>${esc(c.source.label)}</span>
            <a href="${esc(c.source.href)}">Lire la source</a>
          </p>
          <div class="fc-share">
            <button type="button" class="press-share-btn" data-copy="${esc(url)}">Copier le lien</button>
            <a class="press-share-btn" href="${esc(x)}" target="_blank" rel="noopener">Partager sur X</a>
            <button type="button" class="press-share-btn" data-native hidden>Partager</button>
            <span class="fc-share-msg" role="status"></span>
          </div>
        </div></div>
      </div>
    </li>`;
  }).join('');

  const cards = [...grid.querySelectorAll('.fc-card')];

  const open = (card) => {
    card.classList.add('is-open');
    const btn = card.querySelector('.fc-reveal');
    btn.setAttribute('aria-expanded', 'true');
    // le bouton disparaît : on garde le focus dans la carte
    if (document.activeElement === btn) {
      const verdict = card.querySelector('.fc-verdict');
      verdict.setAttribute('tabindex', '-1');
      verdict.focus();
    }
  };

  cards.forEach((card) => {
    const claim = data.claims.find((c) => c.id === card.id);
    card.querySelector('.fc-reveal').addEventListener('click', () => open(card));

    const msg = card.querySelector('.fc-share-msg');
    let t;
    const say = (s) => { msg.textContent = s; clearTimeout(t); t = setTimeout(() => { msg.textContent = ''; }, 2500); };

    card.querySelector('[data-copy]').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(e.currentTarget.dataset.copy); say('Lien copié'); }
      catch (err) { window.prompt('Copiez ce lien :', e.currentTarget.dataset.copy); }
    });

    const native = card.querySelector('[data-native]');
    if (navigator.share) {
      native.hidden = false;
      native.addEventListener('click', () => {
        navigator.share({ title: 'Vrai ou faux · BIOSIS', text: `« ${claim.claim} » ${LABEL[claim.verdict]}.`, url: `${base}#${claim.id}` }).catch(() => {});
      });
    }
  });

  // ---------- Filtre ----------
  const filters = [...document.querySelectorAll('[data-fc-filter]')];
  const empty = document.getElementById('fc-empty');
  filters.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.fcFilter;
    filters.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    let shown = 0;
    cards.forEach((c) => {
      const ok = f === 'all' || c.dataset.verdict === f;
      c.hidden = !ok;
      if (ok) { shown++; if (f !== 'all') open(c); }
    });
    if (empty) empty.hidden = shown > 0;
  }));

  // ---------- Lien direct vers une carte (#id) : ouverte et mise en évidence ----------
  const fromHash = () => {
    const card = cards.find((c) => `#${c.id}` === location.hash);
    if (!card) return;
    cards.forEach((c) => c.classList.toggle('is-target', c === card));
    open(card);
    card.scrollIntoView({ block: 'start' });
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
