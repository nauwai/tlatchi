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
    fix: "Faulty sensor replaced by Spc. T. Wong in 4 h. Module 3 readings back to nominal, backup sensor on standby again.",
    updates: [
      { at: "2079-12-03T11:00:00Z", status: "investigating", text: "Sensor failure detected. Backup sensor took over. Diagnosis under way." },
      { at: "2079-12-03T11:25:00Z", status: "in-progress",   text: "Spc. T. Wong, flight engineer, starts the repair. Estimated time: 4 h." },
      { at: "2079-12-03T14:40:00Z", status: "monitoring",    text: "New sensor installed. Readings compared with the backup for 20 min." },
      { at: "2079-12-03T15:05:00Z", status: "resolved",      text: "Readings stable and consistent. Incident closed." }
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
      { at: "2079-12-03T15:45:00Z", status: "in-progress",   text: "Data rate drops to 10 %. COM-DEGRAD protocol on: bandwidth saving mode." }
    ]
  }
];
