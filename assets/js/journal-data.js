/* =========================================================================
   CELLULE BIOSIS — Journal de bord technique · DONNÉES
   -------------------------------------------------------------------------
   Une entrée = un incident. journal.js trie du plus récent au plus ancien.

   AJOUTER UN INCIDENT : copier un bloc { ... }, changer l'id, remplir.
   FAIRE ÉVOLUER UN STATUT : ajouter une ligne dans "updates".
     Le statut affiché = le statut de la DERNIÈRE ligne de "updates".
   CLÔTURER : ajouter une dernière ligne { status: "resolved", ... }
     et remplacer "fix" par le texte de la résolution.

   Valeurs autorisées
     severity : "low" | "medium" | "high"
     status   : "investigating" | "in-progress" | "monitoring" | "resolved"
     Dates    : format ISO, heure du vaisseau (UTC), ex. "2079-12-03T11:00:00Z"
   ========================================================================= */

window.JOURNAL_INCIDENTS = [
  {
    // EVT-02 — Incident technique mineur
    id: "INC-0001",
    title: "Thermal sensor failure, module 3",
    nature: "Thermal control",
    severity: "low",
    detectedAt: "2079-12-03T11:00:00Z",
    summary: "Redundant sensor: the backup took over. No impact on the mission.",
    fix: "Repair by the crew, estimated at 4 h (around 15:00 UTC).",
    updates: [
      { at: "2079-12-03T11:00:00Z", status: "investigating", text: "Sensor failure detected. Diagnosis under way." },
      { at: "2079-12-03T11:00:00Z", status: "in-progress",   text: "Spc. N. Davis and the crew start the repair." }
    ]
  },
  {
    // EVT-04 — Tempête solaire
    id: "INC-0002",
    title: "Class M4 solar storm, communications reduced",
    nature: "Space weather · Communications",
    severity: "medium",
    detectedAt: "2079-12-03T15:00:00Z",
    summary: "Data rate down to 10 % for 6 to 8 h. Crew safe. Short messages only.",
    fix: "Storm expected to pass in 6–8 h. Full data rate back between 21:45 and 23:45 UTC.",
    updates: [
      { at: "2079-12-03T15:00:00Z", status: "investigating", text: "Storm detected. Impact on communications expected at 15:45." },
      { at: "2079-12-03T15:00:00Z", status: "in-progress",   text: "COM-DEGRAD protocol on: bandwidth saving mode." }
    ]
  }
];
