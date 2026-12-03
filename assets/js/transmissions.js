// Cellule BIOSIS — Toutes les transmissions
// Lit window.TRANSMISSIONS (assets/js/transmissions-data.js) et construit
// le bandeau d'état, les filtres et la liste des transmissions.

(() => {
  const items = (window.TRANSMISSIONS || []).slice()
    .sort((a, b) => new Date(b.at) - new Date(a.at));

  const TYPES = {
    discovery: ['Discovery', 'info'],
    incident:  ['Incident',  'warn'],
    crew:      ['Crew',      'ok']
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (iso) => {
    const d = new Date(iso);
    return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} — ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  };

  // ---------- Bandeau d'état ----------
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const link = window.TRANSMISSION_LINK || { label: 'Nominal', tone: 'ok' };
  set('js-link', link.label);
  document.getElementById('js-link-dot')?.setAttribute('data-tone', link.tone);
  set('js-count', String(items.length));
  set('js-last', items[0] ? fmtDate(items[0].at) : '--');

  // ---------- Cartes ----------
  const list = document.getElementById('tx-list');
  const empty = document.getElementById('tx-empty');
  if (!list) return;

  const card = (t) => {
    const type = TYPES[t.type] || ['Transmission', 'info'];
    return `
    <li>
      <article class="incident tx" id="${esc(t.id.toLowerCase())}">
        <header class="incident-head">
          <p class="incident-ids mono">
            <span class="incident-id">${esc(t.id)}</span>
            <time datetime="${esc(t.at)}">${fmtDate(t.at)}</time>
          </p>
          <p class="incident-badges">
            <span class="badge"><span class="state-dot" data-tone="${type[1]}" aria-hidden="true"></span>${type[0]}</span>
          </p>
        </header>

        <h3 class="incident-title">${esc(t.title)}</h3>
        ${t.system ? `<p class="tx-system mono">${esc(t.system)}</p>` : ''}

        <blockquote class="tx-quote">
          <p>“${esc(t.message)}”</p>
          <footer class="mono">— ${esc(t.from)}</footer>
        </blockquote>

        ${t.note ? `<p class="incident-summary">${esc(t.note)}</p>` : ''}
        ${t.link ? `<a class="tx-link" href="${esc(t.link.href)}">${esc(t.link.label)} →</a>` : ''}
      </article>
    </li>`;
  };

  // ---------- Filtres ----------
  const render = (filter) => {
    const shown = items.filter((t) => filter === 'all' || t.type === filter);
    list.innerHTML = shown.map(card).join('');
    if (empty) empty.hidden = shown.length > 0;
  };

  const buttons = document.querySelectorAll('.journal-filter');
  buttons.forEach((btn) => btn.addEventListener('click', () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    render(btn.dataset.filter);
  }));

  render('all');
})();
