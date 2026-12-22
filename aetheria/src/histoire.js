/* =====================================================================
   HISTOIRE ET MUSIQUES : fichier à remplir (aucun code à toucher ailleurs).
   Tant qu'une entrée est vide, le jeu fait comme avant.

   1) SCÈNES : des bulles de dialogue, montrées UNE fois (bouton « Passer »).
      Clés :  'intro'            avant le tout premier niveau 1
              '<niveau>:avant'   au début du niveau   (ex. 'niveau3:avant')
              '<niveau>:apres'   à la fin du niveau, avant l'écran de victoire
              '<arène>:avant'    avant le combat de boss (ex. 'arene2:avant'), puis la carte du boss
              '<arène>:apres'    après la victoire sur le boss
      Une bulle : { qui: 'Kairo', texte: '…', cote: 'gauche' | 'droite', image: 'images/xxx.png' (facultatif) }
      Exemple :
        'niveau1:avant': [
          { qui: 'Kairo', texte: 'La forêt est bien calme ce matin…' },
          { qui: '???', texte: 'Pas pour longtemps, petit.', cote: 'droite' }
        ],

   2) MUSIQUES : un fichier par monde ou par boss, dans le dossier musique/
      (mp3 ou m4a, en boucle). Sans fichier : la musique générée par code continue.
      Clés : nom du monde (foret, iles, marais, mines, temple, lueurs, cite, givre,
             necropole, volcan, horloge), ou clé d'arène pour un boss (arene, arene2 … arene11),
             ou 'boss' pour tous les boss sans piste propre.
      Exemple :  foret: 'musique/foret.mp3',   arene2: 'musique/griffon.mp3',
      Sur iPhone, le volume ne se règle pas par le jeu : règle-le dans le fichier (mixage).
   ===================================================================== */
COA.SCENES = {
};

COA.PISTES = {
};
COA.R_PISTES = { VOLUME: 0.6, FONDU: 0.8 };   // volume des fichiers (ordinateur), durée du fondu (s)
