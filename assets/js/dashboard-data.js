/* =========================================================================
   CELLULE BIOSIS — Tableau de bord de la mission · DONNÉES
   -------------------------------------------------------------------------
   Affiché par assets/js/dashboard.js (tableau-de-bord.html).

   AJOUTER UNE TRANSMISSION : copier une ligne de "events".
     Une transmission n'apparaît qu'une fois son heure passée (heure du
     vaisseau, même jour, année en cours) : on peut la préparer à l'avance.
     type  : "decouverte" | "information" | "emotion" | "alerte" |
             "respiration" | "mystere" | "conclusion"
     topic : "s7" (secteur 7) | "crise" (alertes et crises) | "bord" (à bord)
   CHANGER L'ÉTAT D'UN SYSTÈME : modifier "systems".
     state : "ok" (vert) | "watch" (jaune) | "alert" (rouge) | "info" (bleu)

   Les autres chiffres viennent d'ailleurs, pour ne rien saisir deux fois :
     équipage  → assets/data/equipage.json
     incidents → assets/js/journal-data.js
     signal    → assets/js/decoder-data.js
   ========================================================================= */

window.DASHBOARD = {
  firstContact: "2079-12-03T09:45:00Z",   // premier survol de la zone Alpha (EVT-01)

  systems: [
    { id: "comms",   label: "Communications",          state: "ok",    value: "Plein débit",        detail: "Tempête solaire terminée le 3 déc. au soir. Liaison normale.", link: "journal.html" },
    { id: "s7",      label: "Structure du secteur 7",   state: "watch", value: "Activité accrue",    detail: "Pulsation toutes les 4,7 s et séquence répétée depuis 10:31.", link: "decodeur.html" },
    { id: "nova",    label: "Protocole NOVA",           state: "info",  value: "Actif",              detail: "Communication encadrée depuis le 4 déc., 00:01.", link: "decouverte.html" },
    { id: "crisis",  label: "Crise médiatique",         state: "ok",    value: "Retombée",           detail: "Familles rassurées depuis 05:31. Démentis toujours en ligne.", link: "crise.html" },
    { id: "rumor",   label: "Rumeur #AuroraAlien",      state: "ok",    value: "Démentie",           detail: "Vidéo truquée identifiée. Vérifications publiées.", link: "vrai-ou-faux.html" }
  ],

  events: [
    { id: "EVT-01", topic: "bord",  at: "2079-12-03T09:45:00Z", type: "decouverte",  title: "Premier contact visuel",               text: "Premier survol à basse altitude de la zone Alpha et de la vallée d'Aurelia.", link: "index.html#transmissions" },
    { id: "EVT-02", topic: "bord",  at: "2079-12-03T11:01:00Z", type: "information", title: "Incident technique mineur",            text: "Capteur thermique du module 3 en panne, réparé en 4 h.", link: "journal.html" },
    { id: "EVT-03", topic: "bord",  at: "2079-12-03T13:01:00Z", type: "emotion",     title: "Message personnel du Dr Silva",        text: "Un message à ses parents fuite sur les réseaux et touche le public.", link: null },
    { id: "EVT-04", topic: "crise", at: "2079-12-03T15:01:00Z", type: "alerte",      title: "Tempête solaire",                      text: "Classe M4 : débit réduit à 10 % pendant plusieurs heures.", link: "journal.html" },
    { id: "EVT-05", topic: "bord",  at: "2079-12-03T16:31:00Z", type: "respiration", title: "Point d'étape de fin de journée",       text: "Tempête en décroissance, capteur réparé, EVA prévue le soir.", link: null },
    { id: "EVT-06", topic: "s7",    at: "2079-12-03T18:31:00Z", type: "mystere",     title: "Signal anormal",                       text: "3 min 42 s, fréquence non répertoriée, source : secteur 7.", link: "decouverte.html#chronologie" },
    { id: "EVT-07", topic: "s7",    at: "2079-12-03T19:46:00Z", type: "mystere",     title: "Briefing confidentiel sur le signal",  text: "Le Dr Patel demande une EVA d'investigation.", link: "decouverte.html#chronologie" },
    { id: "EVT-08", topic: "s7",    at: "2079-12-03T22:01:00Z", type: "information", title: "EVA en direct dans le secteur 7",      text: "Laurent et Wong trouvent une formation cristalline qui pulse.", link: "eva.html" },
    { id: "EVT-09", topic: "s7",    at: "2079-12-04T00:01:00Z", type: "information", title: "Découverte confirmée, protocole NOVA",  text: "Structure de 3,2 m, cycle de 47 s : c'est la source du signal.", link: "decouverte.html" },
    { id: "EVT-10", topic: "crise", at: "2079-12-04T02:01:00Z", type: "information", title: "Manipulation et désinformation",       text: "Tricherie au classement et rumeur #AuroraAlien.", link: "vrai-ou-faux.html" },
    { id: "EVT-11", topic: "crise", at: "2079-12-04T03:31:00Z", type: "alerte",      title: "Crise médiatique, familles harcelées",  text: "Vidéo truquée à la télévision, standard du CCA saturé.", link: "crise.html" },
    { id: "EVT-12", topic: "crise", at: "2079-12-04T05:31:00Z", type: "respiration", title: "Accalmie",                             text: "Les familles sont rassurées, la crise retombe.", link: "crise.html" },
    { id: "EVT-13", topic: "s7",    at: "2079-12-04T10:31:00Z", type: "information", title: "Le signal change",                     text: "Pulsation toutes les 4,7 s et séquence structurée qui se répète.", link: "decodeur.html" },
    { id: "EVT-14", topic: "bord",  at: "2079-12-04T14:01:00Z", type: "conclusion",  title: "Message final de l'équipage",          text: "L'équipage au complet remercie le CCA. Fin de mission.", link: null }
  ],

  // Repères fixes (dossier de mission AURORA)
  facts: [
    { value: "1 400", unit: "années-lumière", label: "Distance de Kepler-452c" },
    { value: "18",    unit: "mois",           label: "Durée du voyage" },
    { value: "340",   unit: "m",              label: "Longueur de l'Odyssey IV" },
    { value: "12 000", unit: "candidats",     label: "Pour six places à bord" },
    { value: "3,2",   unit: "m",              label: "Hauteur de la structure" },
    { value: "3 min 42 s", unit: "",          label: "Durée du premier signal" }
  ]
};
