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
    title: "Défaillance d'un capteur thermique, module 3",
    nature: "Contrôle thermique",
    severity: "low",
    detectedAt: "2079-12-03T11:00:00Z",
    summary: "Capteur redondant : le capteur de secours a pris le relais. Aucun impact sur la mission.",
    fix: "Capteur défaillant remplacé par Spc. T. Wong en 4 h. Les mesures du module 3 sont revenues à la normale, le capteur de secours repasse en veille.",
    updates: [
      { at: "2079-12-03T11:00:00Z", status: "investigating", text: "Défaillance du capteur détectée. Le capteur de secours prend le relais. Diagnostic en cours." },
      { at: "2079-12-03T11:25:00Z", status: "in-progress",   text: "Spc. T. Wong, ingénieure de bord, commence la réparation. Durée estimée : 4 h." },
      { at: "2079-12-03T14:40:00Z", status: "monitoring",    text: "Nouveau capteur installé. Mesures comparées à celles du capteur de secours pendant 20 min." },
      { at: "2079-12-03T15:05:00Z", status: "resolved",      text: "Mesures stables et cohérentes. Incident clos." }
    ]
  },
  {
    // EVT-04 — Tempête solaire
    id: "INC-0002",
    title: "Tempête solaire de classe M4, communications réduites",
    nature: "Météo spatiale · Communications",
    severity: "medium",
    detectedAt: "2079-12-03T15:00:00Z",
    summary: "Débit réduit à 10 % pendant 6 à 8 h. Équipage en sécurité. Messages courts uniquement.",
    fix: "Tempête terminée. Retour au plein débit à 21:50 UTC, avant la sortie de Laurent et Wong dans le secteur 7.",
    updates: [
      { at: "2079-12-03T15:00:00Z", status: "investigating", text: "Tempête détectée. Impact sur les communications attendu à 15:45." },
      { at: "2079-12-03T15:45:00Z", status: "in-progress",   text: "Le débit chute à 10 %. Protocole COM-DEGRAD activé : mode économie de bande passante." },
      { at: "2079-12-03T16:31:00Z", status: "monitoring",    text: "Tempête en décroissance, le signal se stabilise (point d'étape de l'équipage)." },
      { at: "2079-12-03T21:50:00Z", status: "resolved",      text: "Plein débit rétabli. Protocole COM-DEGRAD levé. Incident clos." }
    ]
  }
];
