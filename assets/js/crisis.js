// Cellule BIOSIS — Centre de crise · AFFICHAGE
// Lit window.CRISIS (crisis-data.js) et window.FACTCHECK (factcheck-data.js).
// Remplit : démenti officiel, faits vérifiés, démentis, vidéo de l'équipage.

(() => {
  const c = window.CRISIS;
  if (!c) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  // ---------- Dernière mise à jour = information la plus récente ----------
  const latest = [...c.facts].sort((a, b) => new Date(b.at) - new Date(a.at))[0];
  const last = $('crisis-last');
  if (last && latest) last.textContent = `${stamp(latest.at)} UTC`;

  // ---------- Démenti officiel ----------
  const st = $('crisis-statement');
  if (st) {
    st.innerHTML = c.statement.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
    const t = $('crisis-statement-time');
    if (t) t.textContent = `${stamp(c.statement.at)} UTC`;
  }
  const copy = document.querySelector('[data-copy-crisis]');
  copy?.addEventListener('click', async () => {
    const text = c.statement.paragraphs.join('\n\n') + `\n\n${c.statement.signature}, ${stamp(c.statement.at)} UTC`;
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = 'Démenti copié';
      setTimeout(() => { copy.textContent = 'Copier le démenti'; }, 2500);
    } catch (e) { window.prompt('Copiez le démenti :', text); }
  });

  // ---------- Faits vérifiés ----------
  const facts = $('crisis-facts');
  if (facts) {
    facts.innerHTML = [...c.facts].sort((a, b) => new Date(b.at) - new Date(a.at)).map((f) => `
      <li class="crisis-fact">
        <time class="mono" datetime="${esc(f.at)}">${stamp(f.at)}</time>
        <div>
          <p>${esc(f.title)}</p>
          <p class="crisis-fact-src mono">${esc(f.source)}${f.href ? ` · <a href="${esc(f.href)}">voir</a>` : ''}</p>
        </div>
      </li>`).join('');
  }

  // ---------- Démentis (liste commune avec vrai-ou-faux.html) ----------
  const deb = $('crisis-debunks');
  const fc = window.FACTCHECK;
  if (deb && fc) {
    const LABEL = { faux: 'Faux', trompeur: 'Trompeur', vrai: 'Vrai' };
    deb.innerHTML = fc.claims.map((r) => `
      <li>
        <a class="crisis-debunk" href="vrai-ou-faux.html#${esc(r.id)}">
          <p class="fc-verdict" data-verdict="${esc(r.verdict)}"><i aria-hidden="true"></i>${LABEL[r.verdict]}</p>
          <span class="crisis-debunk-claim">${esc(r.claim)}</span>
          <span class="mono">${esc(r.source.when)}</span>
        </a>
      </li>`).join('');
  }

  // ---------- Vidéo de l'équipage ----------
  const v = $('crisis-video');
  if (v) {
    v.innerHTML = c.video.embed
      ? `<div class="crisis-video-frame"><iframe src="${esc(c.video.embed)}" title="${esc(c.video.title)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
         <p class="mono crisis-video-meta">Publiée le ${stamp(c.video.publishedAt)} UTC</p>`
      : `<div class="slot-pending crisis-video-slot"><span class="mono">En attente de transmission</span><span>${esc(c.video.pending)}</span></div>`;
  }
})();
