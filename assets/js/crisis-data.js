/* =========================================================================
   CELLULE BIOSIS — Centre de crise · DONNÉES
   -------------------------------------------------------------------------
   AJOUTER UNE INFORMATION VÉRIFIÉE : ajouter une ligne dans "facts".
   Chaque ligne a son heure, sa source et, si possible, la page qui la publie.
   L'affichage trie de la plus récente à la plus ancienne.

   VIDÉO DE L'ÉQUIPAGE : quand elle est publiée, remplir video.embed avec
   l'adresse d'intégration (ex. https://www.youtube-nocookie.com/embed/XXXX)
   et video.publishedAt. Tant que c'est vide, un emplacement d'attente s'affiche.

   Les démentis viennent de assets/js/factcheck-data.js (même liste que la
   page « Vrai ou faux ») : une rumeur ajoutée là-bas apparaît ici aussi.

   Heure du vaisseau (UTC), format ISO.
   ========================================================================= */

window.CRISIS = {
  openedAt: "2079-12-04T03:45:00Z",

  statement: {
    at: "2079-12-04T03:45:00Z",
    paragraphs: [
      "Une vidéo présentée comme filmée à bord de l'Odyssey IV circule depuis cette nuit et a été reprise par plusieurs chaînes de télévision. Cette vidéo est un faux. Elle ne provient d'aucune transmission de l'Odyssey IV.",
      "La seule découverte confirmée est celle du secteur 7 : une structure cristalline de 3,2 mètres, d'origine inconnue, observée à distance par deux membres de l'équipage. Tout ce qui a été mesuré est publié, avec l'heure et la source. Il n'y a rien d'autre.",
      "Les six membres de l'équipage sont en contact régulier avec le Centre de Contrôle Aurora. Leur statut est publié sur cette page et mis à jour en continu.",
      "Nous demandons aux médias de laisser les familles de l'équipage tranquilles. Toute demande doit passer par le service presse du CCA, et uniquement par lui."
    ],
    signature: "Centre de Contrôle Aurora"
  },

  facts: [
    { at: "2079-12-04T03:45:00Z", title: "Démenti officiel du CCA et ouverture de ce centre de crise.", source: "Centre de Contrôle Aurora", href: "#dementi" },
    { at: "2079-12-04T03:40:00Z", title: "Point de situation de la commandante : les six membres de l'équipage sont joignables. Laurent et Wong restent au poste d'observation du secteur 7.", source: "Odyssey IV · Cdt. E. Ripley", href: "#equipage" },
    { at: "2079-12-04T03:30:00Z", title: "Une vidéo truquée circule et la rumeur est reprise par 4 chaînes de télévision nationales. Des journalistes se sont présentés chez un proche de l'équipage. Les appels au standard du CCA ont été multipliés par vingt.", source: "Alerte du CCA" },
    { at: "2079-12-04T02:01:00Z", title: "Une cellule de communication a faussé le classement du CCA. La commandante répond à la rumeur : « Nous avons trouvé une structure cristalline, pas des petits hommes verts. »", source: "Alerte sécurité du CCA et transmission de l'Odyssey IV", href: "vrai-ou-faux.html#classement-truque" },
    { at: "2079-12-04T00:01:00Z", title: "La structure du secteur 7 est confirmée comme source du signal. Protocole NOVA activé.", source: "Transmission de l'Odyssey IV", href: "decouverte.html#chronologie" },
    { at: "2079-12-03T22:23:00Z", title: "Pendant l'EVA, Laurent et Wong repèrent une formation cristalline translucide d'environ 3 mètres.", source: "EVA en direct", href: "eva.html" },
    { at: "2079-12-03T18:31:00Z", title: "Un signal électromagnétique de 3 min 42 s est capté depuis le secteur 7. Fréquence non répertoriée.", source: "Log automatique de l'Odyssey IV", href: "decouverte.html#signal" },
    { at: "2079-12-03T15:01:00Z", title: "Tempête solaire de classe M4 : communications réduites pendant 6 à 8 heures, sans lien avec la découverte.", source: "Journal de bord technique", href: "journal.html" }
  ],

  video: {
    title: "Message de l'équipage au complet",
    embed: null,          // adresse d'intégration une fois la vidéo publiée
    publishedAt: null,
    pending: "Les six membres de l'équipage enregistreront un message ensemble dès le retour à bord de Laurent et Wong. Il sera publié ici, avec son heure et son numéro de transmission."
  }
};
