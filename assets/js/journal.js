// Cellule BIOSIS — Journal de bord technique
// Lit window.JOURNAL_INCIDENTS (assets/js/journal-data.js) et construit
// l'état du vaisseau, les filtres et la liste des incidents.

(() => {
  const incidents = (window.JOURNAL_INCIDENTS || []).slice()
    .sort((a, b) => new Date(b.detectedAt) - new Date(a.detectedAt));

  const SEVERITY = { low: ['Faible', 1], medium: ['Moyenne', 2], high: ['Haute', 3] };
  const STATUS = {
    'investigating': 'Diagnostic',
    'in-progress':   'En cours',
    'monitoring':    'Sous surveillance',
    'resolved':      'Résolu'
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (iso) => {
    const d = new Date(iso);
    return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} — ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  };
  const fmtTime = (iso) => {
    const d = new Date(iso);
    return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  };
  const statusOf = (inc) => inc.updates?.[inc.updates.length - 1]?.status || 'investigating';

  // ---------- État du vaisseau ----------
  const open = incidents.filter((i) => statusOf(i) !== 'resolved');
  const worst = open.reduce((m, i) => Math.max(m, SEVERITY[i.severity]?.[1] || 0), 0);
  const ship = [
    ['Tous systèmes nominaux', 'ok'],
    ['Nominal',                'info'],
    ['Dégradé',                'warn'],
    ['Alerte',                 'alert']
  ][worst];

  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('js-ship-status', ship[0]);
  document.getElementById('js-ship-dot')?.setAttribute('data-tone', ship[1]);
  set('js-open', String(open.length));
  set('js-resolved', String(incidents.length - open.length));

  // ---------- Cartes ----------
  const list = document.getElementById('incident-list');
  const empty = document.getElementById('journal-empty');
  if (!list) return;

  const card = (inc) => {
    const status = statusOf(inc);
    const sev = SEVERITY[inc.severity] || SEVERITY.low;
    const resolved = status === 'resolved';
    const steps = (inc.updates || []).map((u) => `
      <li class="tl-step" data-status="${esc(u.status)}">
        <time class="mono" datetime="${esc(u.at)}">${fmtTime(u.at)}</time>
        <p>${esc(u.text)}</p>
      </li>`).join('');

    return `
    <li>
      <article class="incident" id="${esc(inc.id.toLowerCase())}" data-state="${resolved ? 'resolved' : 'open'}">
        <header class="incident-head">
          <p class="incident-ids mono">
            <span class="incident-id">${esc(inc.id)}</span>
            <time datetime="${esc(inc.detectedAt)}">${fmtDate(inc.detectedAt)}</time>
          </p>
          <p class="incident-badges">
            <span class="badge"><span class="sev-dot sev-${esc(inc.severity)}" aria-hidden="true"></span>${sev[0]}</span>
            <span class="badge badge-status" data-status="${esc(status)}"><span class="state-dot" aria-hidden="true"></span>${esc(STATUS[status])}</span>
          </p>
        </header>

        <h3 class="incident-title">${esc(inc.title)}</h3>
        <p class="incident-summary">${esc(inc.summary)}</p>

        <dl class="incident-facts">
          <div><dt class="mono">Nature</dt><dd>${esc(inc.nature)}</dd></div>
          <div><dt class="mono">${resolved ? 'Résolution' : 'Résolution prévue'}</dt><dd>${esc(inc.fix)}</dd></div>
        </dl>

        <details class="incident-log">
          <summary class="mono">Chronologie · ${(inc.updates || []).length} mises à jour</summary>
          <ol class="incident-timeline">${steps}</ol>
        </details>
      </article>
    </li>`;
  };

  // ---------- Filtres ----------
  const render = (filter) => {
    const shown = incidents.filter((i) => {
      const s = statusOf(i);
      if (filter === 'open') return s !== 'resolved';
      if (filter === 'resolved') return s === 'resolved';
      return true;
    });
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
