# Assets (à venir)
Range ici les visuels et sons, en PNG haute résolution :
- `kairo/` : planches de sprites de Kairo (course, saut, attaque, dash)
- `ennemis/` : spore, feu follet, golem
- `tuiles/` : jeu de tuiles de la forêt (32 × 32 px par case, ou multiple)
- `fonds/` : couches de parallaxe
- `sons/` : effets sonores et musique

## Kairo (18/12/2026)
- `kairo/kairo_sheet_48.png` : 12 images de 48 × 48 px utilisées par le jeu
  (0-1 repos, 2-5 course, 6 saut, 7 chute, 8-10 attaque, 11 dash).
- Le jeu lit une copie intégrée dans `src/art/kairo-sprites.js` (base64, pour le double-clic).
  Après une retouche : relancer `kairo/source/anim.py`, puis régénérer ce fichier.
- Ancienne version des fichiers modifiés : `Projet Jeu/Sauvegardes/avant-sprites-kairo/`.
