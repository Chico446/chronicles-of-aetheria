"""Génère src/art/kairen-sprites.js (feuille 64 px intégrée en base64, lue par le jeu).
Usage : python3 build.py <chemin de src/art/kairen-sprites.js>"""
import sys, os, io, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kairen as K
from PIL import Image

F = K.images(); F2 = K.images(sans_cloche=True); F3 = K.images(bandages=True)
# rangée 0 : avec la cloche ; rangée 1 : sans la cloche (avant l'épave) ; rangée 2 : mains bandées (chapitre 2), mêmes poses
sh = Image.new('RGBA', (K.T * len(F), K.T * 3))
for i, im in enumerate(F): sh.alpha_composite(im, (K.T * i, 0))
for i, im in enumerate(F2): sh.alpha_composite(im, (K.T * i, K.T))
for i, im in enumerate(F3): sh.alpha_composite(im, (K.T * i, K.T * 2))
b = io.BytesIO(); sh.save(b, 'PNG', optimize=True)
pal = {k: list(v) for k, v in K.PAL.items() if v and k in 'RrQ'}
js = f"""/* =====================================================================
   SPRITES DE KAÏREN (pixel art, cellule 64 x 64, 13 images) — fichier GÉNÉRÉ.
   Source : assets/kairen/source/kairen.py (python3 build.py <ce fichier>).
   Images : 0-1 repos · 2-5 course · 6 saut · 7 chute · 8-10 coup de cloche · 11 onde de choc · 12 touché
   Rangée 2 (images + sansCloche) : les mêmes poses sans la cloche, pour le niveau d'avant l'épave.
   Rangée 3 (images + bandages) : les mêmes poses, mains bandées de blanc (niveaux marqués bandages, chapitre 2).
   Le foulard n'utilise que 3 couleurs (FOULARD) : le jeu les remplace pour les cosmétiques.
   ===================================================================== */
COA.KAIRO_SPRITES = {{
  taille: 64, piedY: 62,
  repos: [0, 1], course: [2, 3, 4, 5], saut: 6, chute: 7, attaque: [8, 9, 10], dash: 11, touche: 12, sansCloche: {len(F)}, bandages: {2 * len(F)},
  FOULARD: {{ R: {pal['R']}, r: {pal['r']}, Q: {pal['Q']} }},
  png: 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'
}};
"""
open(sys.argv[1], 'w').write(js); print(sys.argv[1], len(js) // 1024, 'Ko')
