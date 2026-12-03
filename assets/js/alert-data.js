/* =========================================================================
   CELLULE BIOSIS — Système d'alerte « signal anormal » · DONNÉES
   -------------------------------------------------------------------------
   PASSER DE CONFIDENTIEL À PUBLIC : changer UNE ligne
       visibility: "confidential"   →   visibility: "public"
   puis remplir le bloc "public" (titre, résumé, source) avec le texte validé.

   Aperçu sans rien modifier : ajouter ?signal=public à l'adresse de la page.

   AJOUTER UNE MISE À JOUR : ajouter une ligne dans "updates".
     visibility: "confidential" → la ligne apparaît caviardée (texte masqué)
     visibility: "public"       → la ligne apparaît en clair
     Une ligne confidentielle devient lisible quand l'alerte passe en public.

   ATTENTION : tout ce qui est écrit dans ce fichier est lisible par
   n'importe qui dans le code source de la page. Ne pas y écrire
   d'information réellement confidentielle avant sa publication :
   laisser le bloc "public" en attente tant que le CCA n'a pas validé.

   Dates : format ISO, heure du vaisseau (UTC).
   ========================================================================= */

window.SIGNAL_ALERT = {
  id: "SIG-0001",
  visibility: "confidential",            // "confidential" | "public"
  level: "Anomaly",                      // libellé du niveau d'alerte
  detectedAt: "2079-12-03T17:12:00Z",

  // Affiché tant que l'alerte est confidentielle
  confidential: {
    title: "Anomalous signal detected",
    summary: "Odyssey IV has picked up an unidentified signal. Its origin and content are being analysed by the Aurora Control Center. Details will be released after ACC clearance.",
    source: "Classified"
  },

  // Affiché quand l'alerte devient publique — À COMPLÉTER au moment de la publication
  public: {
    title: "Anomalous signal: official statement",
    summary: "[Public statement to be written by BIOSIS once the ACC declassifies the information.]",
    source: "[To be confirmed]"
  },

  updates: [
    { at: "2079-12-03T17:12:00Z", visibility: "public",       text: "Unusual signal recorded by the Odyssey IV long-range receivers." },
    { at: "2079-12-03T17:30:00Z", visibility: "confidential", text: "First analysis of the signal by the science team." },
    { at: "2079-12-03T18:05:00Z", visibility: "confidential", text: "Signal pattern compared with known natural sources." }
  ],

  // Nombre d'emplacements vides affichés pour les prochaines mises à jour
  pendingSlots: 2
};
