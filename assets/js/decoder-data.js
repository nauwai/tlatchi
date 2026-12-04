/* =========================================================================
   CELLULE BIOSIS — Décodeur de la séquence du secteur 7 · DONNÉES
   -------------------------------------------------------------------------
   Transmission EVT-13 (4 déc., 10:31) : la structure pulse désormais toutes
   les 4,7 s (contre 47 s) et le signal contient une séquence qui se répète.

   Modèle utilisé par le décodeur (decoder.js) :
     - le temps est découpé en « temps » de 4,7 s ;
     - un temps contient soit une impulsion (1), soit un silence (0) ;
     - un groupe = des impulsions consécutives, suivies d'un silence.

   MODIFIER LA SÉQUENCE : changer "groups" (nombre d'impulsions par groupe).
   Tout le reste (durée, transcription, quiz) se recalcule.

   Ce modèle est une REPRÉSENTATION construite par BIOSIS à partir de la
   transmission. Les relevés bruts n'ont pas été publiés par le CCA.
   ========================================================================= */

window.DECODER = {
  detectedAt: "2079-12-04T10:31:00Z",
  slotSeconds: 4.7,              // durée d'un temps (nouveau cycle de pulsation)
  previousCycle: 47,             // ancien cycle, en secondes (EVT-09)
  groups: [2, 3, 5, 7, 11, 13],  // impulsions par groupe, dans l'ordre reçu
  next: 17,                      // valeur attendue si la séquence se prolongeait
  firstSignalSeconds: 222        // durée du signal capté le 3 déc. à 18:31 (3 min 42 s)
};
