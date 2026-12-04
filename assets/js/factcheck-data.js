/* =========================================================================
   CELLULE BIOSIS — Vrai ou faux · DONNÉES
   -------------------------------------------------------------------------
   AJOUTER UNE RUMEUR : copier un bloc { ... } EN HAUT de la liste, changer
   l'id (il sert d'ancre : vrai-ou-faux.html#id), remplir. Rien d'autre à
   toucher : la carte, le filtre, le compteur et les liens de partage
   se mettent à jour seuls.

     verdict : "faux" | "trompeur" | "vrai"
     claim   : la phrase telle qu'elle circule (sans guillemets, ils sont ajoutés)
     seen    : où et quand elle a été vue
     facts   : la réponse, en deux à quatre phrases, sans adjectif inutile
     source  : la transmission du CCA qui permet de trancher
               { label, when, href } — href = page du site qui la publie

   Règle de la cellule : on ne répond qu'avec des faits transmis par
   l'Odyssey IV ou le CCA. Pas de faits = pas de verdict, on attend.
   ========================================================================= */

window.FACTCHECK = {
  updatedAt: "2079-12-04T03:45:00Z",

  // Déclaration courte du CCA, réutilisable partout (3 lignes)
  statement: [
    "Le Centre de Contrôle Aurora publie tout ce qu'il confirme, avec l'heure et la source.",
    "La structure du secteur 7 est d'origine inconnue ; elle est étudiée sans conclusion hâtive.",
    "La cellule qui a faussé le classement a été identifiée. Les données de la mission ne sont pas concernées."
  ],

  claims: [
    {
      id: "video-truquee",
      verdict: "faux",
      claim: "Une vidéo montre une présence inconnue filmée à l'intérieur de l'Odyssey IV.",
      seen: "Vidéo reprise par 4 chaînes de télévision · 4 déc.",
      facts: "Cette vidéo est un montage. Elle ne correspond à aucune transmission de l'Odyssey IV : chaque image venue du bord arrive au CCA avec son heure et son numéro de transmission, et aucune ne montre cela. La seule découverte confirmée se trouve à la surface, dans le secteur 7, et elle est observée à 70 mètres de distance.",
      source: { label: "Démenti officiel du CCA", when: "4 déc. · 03:45 UTC", href: "crise.html#dementi" }
    },
    {
      id: "le-cca-cache-quelque-chose",
      verdict: "faux",
      claim: "Le CCA cache une forme de vie extraterrestre découverte sur Kepler-452c.",
      seen: "#AuroraAlien · réseaux sociaux · 4 déc.",
      facts: "L'équipage a trouvé une structure cristalline de 3,2 mètres, d'origine inconnue. Tout ce qui a été mesuré est publié : sa taille, son cycle lumineux de 47 secondes, son champ électromagnétique faible. Aucune observation ne va au-delà, et la commandante l'a dit elle-même : « Nous avons trouvé une structure cristalline, pas des petits hommes verts. »",
      source: { label: "Transmission de la Cdt. E. Ripley", when: "4 déc. · 02:01 UTC", href: "decouverte.html#chronologie" }
    },
    {
      id: "le-signal-est-un-message",
      verdict: "faux",
      claim: "Le signal capté par l'Odyssey IV est un message envoyé vers la Terre.",
      seen: "Vidéo partagée sur les réseaux sociaux · 4 déc.",
      facts: "Le signal vient de la structure du secteur 7. Il est régulier et sa fréquence ne figure dans aucune base connue. Rien n'indique qu'il soit dirigé vers la Terre, ni qu'il contienne une information. Un signal régulier n'est pas un message : de nombreux phénomènes naturels le sont aussi.",
      source: { label: "Log automatique, puis découverte confirmée", when: "3 déc. · 18:31 et 4 déc. · 00:01 UTC", href: "decouverte.html#signal" }
    },
    {
      id: "communications-coupees",
      verdict: "trompeur",
      claim: "Le CCA a coupé les communications pour cacher la découverte.",
      seen: "Commentaires sous les publications du CCA · 4 déc.",
      facts: "Les communications ont bien été réduites le 3 décembre, mais à cause d'une tempête solaire de classe M4, détectée à 15:01 : débit ramené à 10 % pendant 6 à 8 heures. C'était plus de trois heures avant que le signal ne soit capté, à 18:31. Les deux événements n'ont aucun lien.",
      source: { label: "Alerte tempête solaire, incident INC-0002", when: "3 déc. · 15:01 UTC", href: "journal.html" }
    },
    {
      id: "la-structure-respire",
      verdict: "trompeur",
      claim: "La structure « respire » : elle se gonfle toutes les 47 secondes.",
      seen: "Publication virale · 4 déc.",
      facts: "Le cycle de 47 secondes existe, mais il concerne la lumière, pas la forme : la structure s'illumine faiblement, puis s'éteint. Aucun changement de taille n'a été signalé. Le mot « respirer » lui prête des propriétés que personne n'a observées.",
      source: { label: "Découverte confirmée, protocole NOVA", when: "4 déc. · 00:01 UTC", href: "decouverte.html#signal" }
    },
    {
      id: "classement-truque",
      verdict: "vrai",
      claim: "Une cellule de communication a truqué le classement du CCA.",
      seen: "Médias en ligne · 4 déc.",
      facts: "Le CCA l'a confirmé : une cellule a manipulé les systèmes de scoring et injecté plus de 3 600 CM frauduleux dans le classement. Cette affaire touche le classement entre cellules, pas les mesures de la mission, qui arrivent directement de l'Odyssey IV. L'équipage a réagi : « Restez factuel, restez intègre. »",
      source: { label: "Alerte sécurité du CCA", when: "4 déc. · 02:01 UTC", href: "#declaration" }
    },
    {
      id: "odyssey-en-panne",
      verdict: "faux",
      claim: "L'Odyssey IV est en panne depuis son arrivée en orbite.",
      seen: "Forum de discussion · 3 déc.",
      facts: "Un seul incident technique depuis l'arrivée : un capteur thermique du module 3, le 3 décembre à 11:01. Un capteur de secours a pris le relais aussitôt et la réparation a duré 4 heures. Le vaisseau fonctionne normalement.",
      source: { label: "Journal de bord technique, incident INC-0001", when: "3 déc. · 11:01 UTC", href: "journal.html" }
    }
  ]
};
