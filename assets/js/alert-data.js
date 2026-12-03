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
  level: "Anomalie",                     // libellé du niveau d'alerte
  detectedAt: "2079-12-03T17:12:00Z",

  // Affiché tant que l'alerte est confidentielle
  confidential: {
    title: "Signal anormal détecté",
    summary: "L'Odyssey IV a capté un signal non identifié. Son origine et son contenu sont en cours d'analyse par le Centre de Contrôle Aurora. Les détails seront communiqués après validation du CCA.",
    source: "Classifiée"
  },

  // Affiché quand l'alerte devient publique — À COMPLÉTER au moment de la publication
  public: {
    title: "Signal anormal : déclaration officielle",
    summary: "[Déclaration publique à rédiger par BIOSIS une fois l'information déclassifiée par le CCA.]",
    source: "[À confirmer]"
  },

  updates: [
    { at: "2079-12-03T17:12:00Z", visibility: "public",       text: "Signal inhabituel enregistré par les récepteurs longue portée de l'Odyssey IV." },
    { at: "2079-12-03T17:30:00Z", visibility: "confidential", text: "Première analyse du signal par l'équipe scientifique." },
    { at: "2079-12-03T18:05:00Z", visibility: "confidential", text: "Profil du signal comparé aux sources naturelles connues." }
  ],

  // Nombre d'emplacements vides affichés pour les prochaines mises à jour
  pendingSlots: 2
};
