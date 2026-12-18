# Assets (à venir)
Range ici les visuels et sons, en PNG haute résolution :
- `kairo/` : planches de sprites de Kairo (course, saut, attaque, dash)
- `tuiles/` : jeu de tuiles de la forêt (32 × 32 px par case, ou multiple)
- `fonds/` : couches de parallaxe
- `sons/` : effets sonores et musique

## Kairo (18/12/2026)
- `kairo/kairo_sheet_48.png` : 12 images de 48 × 48 px utilisées par le jeu
  (0-1 repos, 2-5 course, 6 saut, 7 chute, 8-10 attaque, 11 dash).
- Le jeu lit une copie intégrée dans `src/art/kairo-sprites.js` (base64, pour le double-clic).
  Après une retouche : relancer `kairo/source/anim.py`, puis régénérer ce fichier.
- Ancienne version des fichiers modifiés : `Projet Jeu/Sauvegardes/avant-sprites-kairo/`.

## Ennemis et tuiles de la forêt (18/12/2026)
- `ennemis-decor/` : gobelin (48 px), gobelin à bouclier (48 px), golem de mousse (64 px),
  chauve-souris géante (48 px), tuiles forêt `foret_tuiles_32.png` (22 tuiles, autotile en couches),
  et la planche de validation.
- Le jeu lit une copie intégrée dans `src/art/ennemis-decor-sprites.js` (base64, pour le double-clic).
  Après une retouche : dans `ennemis-decor/source/`, lancer
  `python3 generer_js.py ../../../src/art/ennemis-decor-sprites.js` (et `python3 planche.py planche.png` pour la planche).
