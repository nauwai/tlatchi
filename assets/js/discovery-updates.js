/* =========================================================================
   CELLULE BIOSIS — Découverte du secteur 7 · MISES À JOUR
   -------------------------------------------------------------------------
   AJOUTER UNE MISE À JOUR : ajouter une ligne en haut de "updates".
   ATTENDU : ce qui est annoncé mais pas encore arrivé. Quand c'est publié,
   retirer la ligne de "expected" et l'ajouter dans "updates".
   Heure du vaisseau (UTC), format ISO.
   ========================================================================= */

window.DISCOVERY_UPDATES = {
  updates: [
    { at: "2079-12-04T01:30:00Z", text: "Laurent et Wong restent au poste d'observation, à 70 mètres de la structure. Le champ est relevé à chaque cycle." },
    { at: "2079-12-04T00:01:00Z", text: "La structure est confirmée comme source du signal. Activation du protocole NOVA et ouverture de cette page." }
  ],
  expected: [
    "Résultats de l'analyse de l'échantillon de sol, à bord de l'Odyssey IV",
    "Premières images de la structure, après validation du CCA"
  ]
};

(() => {
  const data = window.DISCOVERY_UPDATES;
  const list = document.getElementById('disc-updates');
  if (!data || !list) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const when = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  list.innerHTML =
    data.expected.map((t) => `<li class="disc-update is-pending"><span class="mono">À venir</span><span>${esc(t)}</span></li>`).join('') +
    data.updates.map((u) => `<li class="disc-update"><time class="mono" datetime="${esc(u.at)}">${when(u.at)}</time><span>${esc(u.text)}</span></li>`).join('');
})();
