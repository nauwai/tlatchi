// Cellule BIOSIS — Tableau de bord de la mission (tableau-de-bord.html)
//
// Rassemble des données déjà publiées ailleurs sur le site :
//   assets/js/dashboard-data.js  → transmissions, états des systèmes, repères
//   assets/data/equipage.json    → équipage (aussi affiché par crew-status.js)
//   assets/js/journal-data.js    → incidents techniques
//   assets/js/decoder-data.js    → rythme actuel de la structure
// Heure de mission = même jour, même heure, année en cours (comme le reste du site).

(() => {
  const D = window.DASHBOARD;
  if (!D || !document.getElementById('dash-events')) return;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const toNow = (iso) => { const d = new Date(iso); d.setUTCFullYear(new Date().getUTCFullYear()); return d; };
  const hhmm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dayLabel = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  const $ = (id) => document.getElementById(id);
  const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };

  const TYPES = {
    decouverte: 'Découverte', information: 'Information', emotion: 'Émotion', alerte: 'Alerte',
    respiration: 'Respiration', mystere: 'Mystère', conclusion: 'Conclusion'
  };
  const STATES = { ok: 'Normal', watch: 'À surveiller', alert: 'Alerte', info: 'Information' };

  const events = D.events.map((e) => ({ ...e, date: toNow(e.at) })).sort((a, b) => a.date - b.date);
  const received = () => events.filter((e) => e.date <= Date.now());

  // ---------- Heure du vaisseau ----------
  function clock() {
    set('dash-clock', `${hhmm(new Date())} <small>UTC</small>`);
  }

  // ---------- Chiffres clés ----------
  function kpis() {
    const start = toNow(D.firstContact);
    const min = Math.max(0, Math.floor((Date.now() - start) / 60000));
    set('kpi-elapsed', `${Math.floor(min / 60)}<small> h </small>${pad(min % 60)}<small> min</small>`);

    const got = received();
    const last = got[got.length - 1];
    set('kpi-transmissions', `${got.length}`);
    set('kpi-transmissions-note', last ? `Dernière : ${esc(last.id)}, ${dayLabel(last.date)} à ${hhmm(last.date)} UTC` : 'Aucune transmission pour le moment');
  }

  function signalKpi() {
    const S = window.DECODER;
    if (!S) return;
    set('kpi-signal', `${String(S.slotSeconds).replace('.', ',')}<small> s</small>`);
    set('kpi-signal-note', `Une pulsation toutes les ${String(S.slotSeconds).replace('.', ',')} s, au lieu de ${S.previousCycle} s`);
  }

  function incidentsKpi() {
    const list = window.JOURNAL_INCIDENTS || [];
    const open = list.filter((i) => (i.updates[i.updates.length - 1] || {}).status !== 'resolved').length;
    set('kpi-incidents', `${list.length}`);
    set('kpi-incidents-note', open ? `${open} en cours · ${list.length - open} résolu${list.length - open > 1 ? 's' : ''}` : `Tous résolus`);
  }

  async function crewKpi() {
    const src = $('crew-status')?.dataset.src || 'assets/data/equipage.json';
    try {
      const res = await fetch(`${src}?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      const total = data.crew.length;
      const by = data.crew.reduce((a, m) => { a[m.status] = (a[m.status] || 0) + 1; return a; }, {});
      const parts = [['service', 'en service'], ['eva', 'en EVA'], ['repos', 'au repos']].filter(([k]) => by[k]).map(([k, l]) => `${by[k]} ${l}`);
      set('kpi-crew', `${total}<small> / ${total}</small>`);
      set('kpi-crew-note', `Joignables · ${parts.join(', ')}`);
    } catch (e) {
      set('kpi-crew-note', 'Statut indisponible pour le moment');
    }
  }

  // ---------- État des systèmes ----------
  function systems() {
    set('dash-systems', D.systems.map((s) => `
      <li class="dash-system" data-state="${esc(s.state)}">
        <p class="dash-system-label mono">${esc(s.label)}</p>
        <p class="dash-system-value"><i aria-hidden="true"></i>${esc(s.value)}<span class="sr-only"> (${esc(STATES[s.state] || s.state)})</span></p>
        <p class="dash-system-detail">${esc(s.detail)}</p>
        ${s.link ? `<a class="s7-link" href="${esc(s.link)}">Voir le détail</a>` : ''}
      </li>`).join(''));
  }

  // ---------- Repères ----------
  function facts() {
    set('dash-facts', D.facts.map((f) => `
      <div><dt class="mono">${esc(f.label)}</dt><dd>${esc(f.value)}${f.unit ? `<small> ${esc(f.unit)}</small>` : ''}</dd></div>`).join(''));
  }

  // ---------- Frise + liste des transmissions ----------
  const axis = $('dash-axis');
  const list = $('dash-events');
  const filterBtns = [...document.querySelectorAll('[data-dash-filter]')];
  let filter = 'all';

  // Bornes de la frise : 45 min avant la première transmission, 4 h après la dernière
  const A0 = events[0].date.getTime() - 45 * 60000;
  const A1 = events[events.length - 1].date.getTime() + 4 * 3600000;
  const pct = (t) => ((t - A0) / (A1 - A0)) * 100;

  function renderAxis() {
    const got = received();
    const ticks = [];
    const first = new Date(A0); first.setUTCMinutes(0, 0, 0);
    for (let t = first.getTime() + 3600000; t < A1; t += 3600000) {
      const d = new Date(t);
      if (d.getUTCHours() % 6) continue;
      ticks.push(`<span class="dash-tick" style="left:${pct(t).toFixed(2)}%"><span class="mono">${d.getUTCHours() === 0 ? dayLabel(d) : `${pad(d.getUTCHours())}:00`}</span></span>`);
    }
    const dots = got.map((e) => `
      <button type="button" class="dash-dot" data-type="${esc(e.type)}" data-ev="${esc(e.id)}" style="left:${pct(e.date).toFixed(2)}%"
        aria-label="${esc(e.id)}, ${dayLabel(e.date)} à ${hhmm(e.date)} UTC : ${esc(e.title)}"><span class="dash-dot-tip mono">${esc(e.id)} · ${hhmm(e.date)}</span></button>`).join('');
    const now = Date.now();
    const nowMark = now > A0 && now < A1
      ? `<span class="dash-now" style="left:${pct(now).toFixed(2)}%"><span class="mono">Maintenant</span></span>` : '';
    axis.innerHTML = `<div class="dash-axis-inner"><div class="dash-axis-line"></div>${ticks.join('')}${nowMark}${dots}</div>`;
    axis.querySelectorAll('[data-ev]').forEach((b) => b.addEventListener('click', () => focusEvent(b.dataset.ev)));
  }

  function renderList() {
    const got = received().filter((e) => filter === 'all' || e.topic === filter).reverse();
    if (!got.length) { list.innerHTML = '<li class="dash-empty">Aucune transmission dans cette catégorie pour le moment.</li>'; return; }
    let day = '';
    list.innerHTML = got.map((e) => {
      const d = dayLabel(e.date);
      const head = d !== day ? `<li class="dash-day mono" aria-hidden="true">${d}</li>` : '';
      day = d;
      return `${head}
      <li class="dash-event" id="ev-${esc(e.id)}" tabindex="-1" data-type="${esc(e.type)}">
        <p class="dash-event-time mono"><time datetime="${e.date.toISOString()}">${hhmm(e.date)}</time></p>
        <div>
          <p class="dash-event-meta mono"><i aria-hidden="true"></i>${esc(e.id)} · ${esc(TYPES[e.type] || e.type)}</p>
          <h3>${esc(e.title)}</h3>
          <p>${esc(e.text)}</p>
        </div>
        ${e.link ? `<a class="s7-link" href="${esc(e.link)}">Voir<span class="sr-only"> : ${esc(e.title)}</span></a>` : '<span></span>'}
      </li>`;
    }).join('');
  }

  function setFilter(f) {
    filter = f;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dashFilter === f)));
    renderList();
  }

  function focusEvent(id) {
    const ev = events.find((e) => e.id === id);
    if (filter !== 'all' && ev && ev.topic !== filter) setFilter('all');
    const el = document.getElementById(`ev-${id}`);
    if (!el) return;
    list.querySelectorAll('.is-active').forEach((x) => x.classList.remove('is-active'));
    el.classList.add('is-active');
    el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    el.focus({ preventScroll: true });
  }

  filterBtns.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.dashFilter)));

  // ---------- Démarrage ----------
  function tick() { clock(); kpis(); }
  let count = received().length;
  tick(); signalKpi(); incidentsKpi(); crewKpi(); systems(); facts(); renderAxis(); renderList();
  setInterval(() => {
    tick();
    // Une transmission préparée à l'avance apparaît à son heure, sans recharger
    if (received().length !== count) { count = received().length; renderAxis(); renderList(); }
  }, 15000);
  setInterval(crewKpi, 60000);
  setInterval(renderAxis, 60000);   // déplace le repère « Maintenant »
})();
