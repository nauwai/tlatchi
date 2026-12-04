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
  visibility: "public",                  // "confidential" | "public" — publique depuis le protocole NOVA (04.12, 00:01)
  level: "Protocole NOVA",               // libellé du niveau d'alerte
  detectedAt: "2079-12-03T18:31:00Z",

  // Affiché tant que l'alerte est confidentielle
  confidential: {
    title: "Signal anormal détecté",
    summary: "L'Odyssey IV a capté un signal non identifié. Son origine et son contenu sont en cours d'analyse par le Centre de Contrôle Aurora. Les détails seront communiqués après validation du CCA.",
    source: "Classifiée"
  },

  // Affiché quand l'alerte est publique (vocabulaire du protocole NOVA)
  public: {
    title: "Le signal vient d'une structure d'origine inconnue",
    summary: "Le signal capté le 3 décembre à 18:31 provient d'une structure cristalline translucide de 3,2 mètres, découverte dans le secteur 7 de la vallée d'Aurelia. Elle s'illumine toutes les 47 secondes. Le CCA a activé le protocole NOVA : les analyses se poursuivent, aucune conclusion n'est tirée à ce stade.",
    source: "Secteur 7 · Vallée d'Aurelia"
  },

  updates: [
    { at: "2079-12-03T18:31:00Z", visibility: "public", text: "Signal électromagnétique enregistré depuis le secteur 7. Durée : 3 min 42 s. Fréquence non répertoriée." },
    { at: "2079-12-03T19:46:00Z", visibility: "public", text: "Briefing de l'équipage. Le Dr. S. Patel demande une sortie d'investigation." },
    { at: "2079-12-03T22:01:00Z", visibility: "public", text: "Laurent et Wong entrent dans le secteur 7." },
    { at: "2079-12-03T22:23:00Z", visibility: "public", text: "Contact visuel avec une formation cristalline qui s'illumine à intervalle régulier." },
    { at: "2079-12-04T00:01:00Z", visibility: "public", text: "La structure est confirmée comme source du signal. Protocole NOVA activé." }
  ],

  // Nombre d'emplacements vides affichés pour les prochaines mises à jour
  pendingSlots: 1
};
