/* =========================================================================
   CELLULE BIOSIS — Suivi de l'EVA du secteur 7 · DONNÉES
   -------------------------------------------------------------------------
   AJOUTER UNE MISE À JOUR : ajouter une ligne dans "log" (l'ordre n'a pas
   d'importance, eva.js trie par heure). Champs :
     at     heure du vaisseau (UTC), format ISO
     tag    petit libellé : Préparation, Observation, Image, Prélèvement,
            Mesure, Point de situation
     title  une phrase courte
     text   facultatif
     quote  facultatif : { text, by }   — uniquement des mots réellement transmis
     map    facultatif : { x, y }       — l'entrée devient une étape de la carte
            (repère 1000 × 640, 1 unité = 0,5 m, origine en haut à gauche)
     label  facultatif : nom court de l'étape sur la carte

   FIN DE L'EVA : renseigner endedAt (ex. "2079-12-04T03:20:00Z").
   Le statut passe de « En cours » à « Terminée » et le point orange s'éteint.

   Sources : transmissions EVT-05, EVT-07, EVT-08 et EVT-09 de l'Odyssey IV.
   Ce qui n'est pas dans une transmission (heures intermédiaires,
   prélèvement, poste d'observation) est une reconstitution BIOSIS, signalée
   comme telle sur la page.
   ========================================================================= */

window.EVA = {
  id: "EVA-01",
  crew: ["Lt. A. Laurent", "Spc. T. Wong"],
  startedAt: "2079-12-03T21:34:00Z",
  endedAt: null,                       // null = EVA en cours
  origin: "Site Delta",
  originDistance: 1400,                // mètres entre le site Delta et l'entrée du secteur 7
  scale: 0.5,                          // mètres par unité de carte

  // La structure, fixe sur la carte
  structure: { x: 790, y: 196, label: "Structure · 3,2 m" },

  // Points de passage sans étape (pour un tracé qui suit le terrain)
  via: {
    "2079-12-03T22:09:00Z": [{ x: 190, y: 540 }, { x: 300, y: 488 }],
    "2079-12-03T22:23:00Z": [{ x: 540, y: 372 }, { x: 640, y: 300 }],
    "2079-12-04T00:01:00Z": [{ x: 820, y: 300 }, { x: 740, y: 320 }]
  },

  log: [
    {
      at: "2079-12-03T19:46:00Z",
      tag: "Préparation",
      title: "Le Dr. S. Patel demande une sortie d'investigation.",
      text: "Le signal capté à 18:31 vient du secteur 7. La Cdt. E. Ripley évalue les risques avant toute décision.",
      quote: { text: "La fréquence est trop régulière pour être du bruit. Il FAUT qu'on aille voir.", by: "Équipage de l'Odyssey IV, 19:46" }
    },
    {
      at: "2079-12-03T21:12:00Z",
      tag: "Préparation",
      title: "Feu vert de la commandante.",
      text: "La sortie prévue ce soir sur le site Delta est maintenue, mais réorientée vers le secteur 7. Consigne : pas de contact physique avec quoi que ce soit d'inconnu."
    },
    {
      at: "2079-12-03T21:34:00Z",
      tag: "Préparation",
      title: "Laurent et Wong sortent au site Delta.",
      text: "1,4 km les séparent de l'entrée du secteur 7. Ils avancent à pied, le long du fond de la vallée."
    },
    {
      at: "2079-12-03T22:01:00Z",
      tag: "Observation",
      label: "Entrée du secteur 7",
      title: "Entrée dans le secteur 7.",
      quote: { text: "Visibilité correcte. Sol stable.", by: "Lt. A. Laurent" },
      map: { x: 92, y: 566 }
    },
    {
      at: "2079-12-03T22:09:00Z",
      tag: "Image",
      label: "Reflet à 200 m",
      title: "Un reflet, à 200 mètres.",
      text: "Première image prise à cette distance. Elle est arrivée au CCA à 22:11 et attend son traitement.",
      quote: { text: "Il y a quelque chose qui reflète la lumière à 200 mètres. Ce n'est pas rocheux. On continue.", by: "Lt. A. Laurent" },
      map: { x: 420, y: 430 }
    },
    {
      at: "2079-12-03T22:23:00Z",
      tag: "Observation",
      label: "Contact visuel",
      title: "Contact visuel avec une formation cristalline.",
      text: "Translucide, haute d'environ 3 mètres. Elle émet une lumière faible, à intervalle régulier.",
      quote: { text: "C'est une formation cristalline. Jamais vu ça. Elle est translucide, haute d'environ 3 mètres, et elle… elle pulse.", by: "Lt. A. Laurent" },
      map: { x: 712, y: 256 }
    },
    {
      at: "2079-12-03T22:58:00Z",
      tag: "Prélèvement",
      label: "Prélèvement de sol",
      title: "Prélèvement de sol à 30 mètres de la structure.",
      text: "Wong prélève le sol autour de la formation, sans la toucher. L'échantillon est scellé pour l'analyse à bord.",
      map: { x: 760, y: 252 }
    },
    {
      at: "2079-12-03T23:41:00Z",
      tag: "Mesure",
      label: "Relevés du champ",
      title: "Le champ électromagnétique est mesuré.",
      text: "Faible, mais mesurable. La lumière revient selon un cycle de 47 secondes, stable depuis le premier relevé.",
      map: { x: 852, y: 252 }
    },
    {
      at: "2079-12-04T00:01:00Z",
      tag: "Mesure",
      label: "Poste d'observation",
      title: "La source du signal est confirmée. Protocole NOVA activé.",
      text: "Le signal de 18:31 vient de la structure. Hauteur mesurée : 3,2 mètres.",
      quote: { text: "Ce n'est pas un artefact. Ce n'est pas un bug. C'est quelque chose de fondamentalement nouveau.", by: "Équipage de l'Odyssey IV, 00:01" },
      map: { x: 690, y: 318 }
    },
    {
      at: "2079-12-04T01:30:00Z",
      tag: "Point de situation",
      title: "Laurent et Wong restent au poste d'observation.",
      text: "Ils sont à 70 mètres de la structure et relèvent le champ à chaque cycle. Aucune approche plus près sans l'accord du CCA. Les deux astronautes vont bien."
    }
  ],

  // Chiffres affichés à droite du fil
  data: [
    { label: "Hauteur de la structure", value: "3,2 m" },
    { label: "Cycle lumineux", value: "47 s" },
    { label: "Champ électromagnétique", value: "Faible", note: "mesurable, valeur non publiée" },
    { label: "Distance au poste", value: "≈ 70 m" },
    { label: "Visibilité", value: "Correcte" },
    { label: "Prélèvements", value: "1", note: "sol, aucun contact" }
  ],

  // Images : src = image disponible ; sans src = emplacement en attente
  media: [
    { src: "assets/images/gallery/kepler-452c-aurelia-valley.webp", alt: "Vallée d'Aurelia vue depuis l'orbite", caption: "Vallée d'Aurelia, vue d'orbite. Laurent et Wong la remontent à pied jusqu'au secteur 7." },
    { caption: "22:09 · Le reflet, à 200 m. Reçue à 22:11, en traitement." },
    { caption: "22:23 · Images de la structure. Publiées après validation du CCA." },
    { caption: "Prochaine image attendue." }
  ],

  pendingSlots: 1
};
