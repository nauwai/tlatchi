// Cellule BIOSIS — Système d'alerte « signal anormal » · AFFICHAGE
// Lit window.SIGNAL_ALERT (assets/js/alert-data.js) et remplit la section #alert.
// Aucune donnée ici : pour modifier l'alerte, éditer alert-data.js.

(() => {
  const data = window.SIGNAL_ALERT;
  const root = document.getElementById('alert');
  if (!data || !root) return;

  // ?signal=public ou ?signal=confidential : aperçu, sans modifier les données
  const preview = new URLSearchParams(location.search).get('signal');
  const isPublic = (preview || data.visibility) === 'public';
  const content = isPublic ? data.public : data.confidential;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const fmtDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };

  // Barres de caviardage : largeurs fixes, sans rapport avec le vrai texte
  const redacted = (n) => Array.from({ length: n }, (_, i) => `<span class="redact" style="width:${[92, 78, 64, 86, 55][i % 5]}%"></span>`).join('');

  const set = (sel, html) => { const el = root.querySelector(sel); if (el) el.innerHTML = html; };

  root.classList.toggle('is-public', isPublic);
  set('[data-alert="id"]', esc(data.id));
  set('[data-alert="level"]', esc(data.level));
  set('[data-alert="status"]', isPublic ? 'Public' : 'Confidentiel');
  set('[data-alert="title"]', esc(content.title));
  set('[data-alert="summary"]', esc(content.summary));
  set('[data-alert="source"]', esc(content.source));
  set('[data-alert="detected"]', `${fmtDate(data.detectedAt)} — ${fmtTime(data.detectedAt)} UTC`);
  set('[data-alert="redacted"]', isPublic ? '' : redacted(3));

  // Mises à jour + emplacements réservés pour les prochaines
  const rows = [...data.updates]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .map((u) => {
      const hidden = !isPublic && u.visibility === 'confidential';
      return `<li class="alert-update${hidden ? ' is-redacted' : ''}">
        <time class="mono" datetime="${esc(u.at)}">${fmtTime(u.at)}</time>
        ${hidden
          ? '<span class="alert-update-text"><span class="redact" style="width:70%"></span><span class="sr-only">Mise à jour classifiée</span></span>'
          : `<span class="alert-update-text">${esc(u.text)}</span>`}
      </li>`;
    });
  const slots = Array.from({ length: data.pendingSlots || 0 }, () =>
    `<li class="alert-update is-pending"><time class="mono">--:--</time><span class="alert-update-text">En attente de la prochaine mise à jour</span></li>`);
  set('[data-alert="updates"]', slots.concat(rows).join(''));

  // Durée depuis la détection (heure de la mission = même jour et même heure, année courante)
  const detected = new Date(data.detectedAt);
  detected.setUTCFullYear(new Date().getUTCFullYear());
  const elapsedEl = root.querySelector('[data-alert="elapsed"]');
  const tick = () => {
    if (!elapsedEl) return;
    const s = Math.floor((Date.now() - detected) / 1000);
    if (s < 0) { elapsedEl.textContent = '--:--:--'; return; }
    elapsedEl.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  };
  tick();
  setInterval(tick, 1000);

  // Tracé d'oscilloscope : signal de fond régulier avec une anomalie
  const wave = root.querySelector('[data-alert="wave"]');
  if (wave) {
    const W = 600, H = 80, mid = H / 2;
    let d = '';
    for (let rep = 0; rep < 2; rep++) {                 // deux fois pour un défilement sans couture
      for (let x = 0; x <= W; x += 4) {
        const X = x + rep * W;
        // fréquences multiples de la largeur : la boucle se raccorde sans saut
        let y = mid + Math.sin((x / W) * Math.PI * 2 * 7) * 4 + Math.sin((x / W) * Math.PI * 2 * 23) * 1.5;
        if (x > 380 && x < 440) y = mid + Math.sin((x - 380) / 3) * 30 * Math.sin(((x - 380) / 60) * Math.PI);
        d += `${d ? 'L' : 'M'}${X},${y.toFixed(1)} `;
      }
    }
    wave.innerHTML = `<svg viewBox="0 0 ${W * 2} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
  }
})();
