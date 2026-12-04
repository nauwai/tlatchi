// Cellule BIOSIS — Statut de l'équipage · AFFICHAGE
// Charge assets/data/equipage.json et remplit #crew-status.
// Aucune donnée ici : pour changer un statut, modifier uniquement le JSON.
// Le fichier est relu toutes les 60 s : une modification apparaît sans recharger la page.

(() => {
  const root = document.getElementById('crew-status');
  if (!root) return;

  const SRC = root.dataset.src || 'assets/data/equipage.json';
  const STATUS = {
    service: 'En service',
    eva: 'En EVA',
    repos: 'Au repos'
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const hhmm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  // Heure de mission = même jour, même heure, année en cours (comme le reste du site)
  const toNow = (iso) => { const d = new Date(iso); d.setUTCFullYear(new Date().getUTCFullYear()); return d; };

  const ago = (iso) => {
    const min = Math.round((Date.now() - toNow(iso)) / 60000);
    if (min < 0) return '';
    if (min < 1) return "à l'instant";
    if (min < 60) return `il y a ${min} min`;
    const h = Math.floor(min / 60);
    return h < 24 ? `il y a ${h} h ${pad(min % 60)}` : '';
  };

  const updated = document.getElementById('crew-updated');
  let data = null;

  function render() {
    if (!data) return;
    root.innerHTML = data.crew.map((m) => {
      const when = new Date(m.lastSign);
      const rel = ago(m.lastSign);
      const label = STATUS[m.status] || m.status;
      const initials = m.name.split(' ').map((p) => p[0]).join('').replace('.', '');
      return `
      <li class="crew-card" data-status="${esc(m.status)}">
        <div class="crew-top">
          <span class="crew-mark mono" aria-hidden="true">${esc(initials)}</span>
          <p class="crew-badge"><i aria-hidden="true"></i>${esc(label)}</p>
        </div>
        <h3>${m.title ? `<span>${esc(m.title)}</span> ` : ''}${esc(m.name)}</h3>
        <p class="crew-role mono">${esc(m.role)} · ${esc(m.location)}</p>
        <p class="crew-activity">${esc(m.activity)}</p>
        <p class="crew-sign">
          <span class="mono">Dernier signe de vie</span>
          <span><time datetime="${esc(m.lastSign)}">${hhmm(when)} UTC</time>${rel ? ` · ${rel}` : ''}</span>
          <span class="crew-sign-src">${esc(m.lastSignSource)}</span>
        </p>
      </li>`;
    }).join('');

    const counts = data.crew.reduce((acc, m) => { acc[m.status] = (acc[m.status] || 0) + 1; return acc; }, {});
    const sum = Object.keys(STATUS).filter((k) => counts[k]).map((k) => `${counts[k]} ${STATUS[k].toLowerCase()}`).join(' · ');
    if (updated) updated.textContent = `Mis à jour à ${hhmm(new Date(data.updatedAt))} UTC · ${sum}`;
  }

  async function load() {
    try {
      const res = await fetch(`${SRC}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
      render();
    } catch (e) {
      if (!data) root.innerHTML = '<li class="crew-error">Le statut de l\'équipage n\'a pas pu être chargé. Réessayez dans un instant.</li>';
    }
  }

  load();
  setInterval(load, 60000);     // relit le fichier
  setInterval(render, 30000);   // met à jour « il y a … »
})();
