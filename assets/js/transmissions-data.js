/* =========================================================================
   CELLULE BIOSIS — Toutes les transmissions · DONNÉES
   -------------------------------------------------------------------------
   Une entrée = une transmission reçue d'Odyssey IV.
   transmissions.js trie du plus récent au plus ancien.

   AJOUTER : copier un bloc { ... }, changer l'id (EVT-05…), remplir.
     type    : "discovery" | "incident" | "crew"
     system  : (facultatif) ligne technique automatique du vaisseau
     note    : (facultatif) commentaire court de la cellule BIOSIS
     link    : (facultatif) lien vers une autre page du site
   État de la liaison (bandeau du haut) : modifier TRANSMISSION_LINK.
   ========================================================================= */

window.TRANSMISSION_LINK = { label: "Reduced · 10 %", tone: "warn" };   // tone : ok | info | warn | alert

window.TRANSMISSIONS = [
  {
    id: "EVT-01",
    at: "2079-12-03T09:45:00Z",
    type: "discovery",
    title: "First visual contact",
    from: "Lt. A. Laurent",
    message:
      "ACC, Laurent here. We just finished the first low-altitude flyover of Zone Alpha. " +
      "The images are coming in. It's… it's something else up close. The Aurelia Valley is huge. " +
      "We can see what looks like layered rock formations. Patel is like a kid in front of a Christmas tree.",
    link: { href: "index.html#gallery", label: "See the first images" }
  },
  {
    id: "EVT-02",
    at: "2079-12-03T11:00:00Z",
    type: "incident",
    title: "Minor technical incident",
    from: "Odyssey IV crew",
    system: "Thermal sensor failure, module 3. Diagnosis in progress. Mission impact: negligible. Estimated repair: 4 h.",
    message:
      "Nothing serious, it's a redundant sensor. Davis and I are on it. " +
      "Still, 18 months of travel: something had to give at some point.",
    link: { href: "journal.html#inc-0001", label: "Follow it in the technical log" }
  },
  {
    id: "EVT-03",
    at: "2079-12-03T13:00:00Z",
    type: "crew",
    title: "A message home",
    from: "Odyssey IV crew member",
    message:
      "Mom, Dad… I know you'll get this in 20 minutes. Today it's exactly 2 years since I left home. " +
      "I just wanted to tell you… I miss Earth. I miss you. But when I look through the porthole and see " +
      "this planet that no human has ever seen this close… I know why I'm here. I love you.",
    note: "This personal message was shared widely on social media, with a wave of support from the public."
  },
  {
    id: "EVT-04",
    at: "2079-12-03T15:00:00Z",
    type: "incident",
    title: "Solar storm",
    from: "Odyssey IV crew",
    system: "Class M4 solar storm detected. Impact on communications in 45 min. Estimated duration: 6–8 h. Data rate reduced to 10 %. COM-DEGRAD protocol on.",
    message:
      "We saw the alert. We're switching to bandwidth saving mode. " +
      "Our next messages will be short. Don't worry if we go quiet.",
    link: { href: "journal.html#inc-0002", label: "Follow it in the technical log" }
  }
];
