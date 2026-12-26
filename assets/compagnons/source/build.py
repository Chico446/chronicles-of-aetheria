"""Génère src/art/compagnons-sprites.js (planches 64 px de Lysa et Brann intégrées en base64).
Usage : python3 build.py <chemin de src/art/compagnons-sprites.js>"""
import sys, os, io, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import compagnons as C

parts = []
for p in ('lysa', 'brann'):
    b = io.BytesIO(); C.planche(p).save(b, 'PNG', optimize=True)
    parts.append(f"  {p}: {{ taille: 64, piedY: 62, png: 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}' }}")
js = """/* =====================================================================
   SPRITES DE LYSA ET BRANN (pixel art, cellule 64 x 64, mêmes 13 poses que Kaïren) — fichier GÉNÉRÉ.
   Source : assets/compagnons/source/compagnons.py (python3 build.py <ce fichier>).
   PROVISOIRES : dessinés sans leurs REF_VALIDEES, à recaler.
   ===================================================================== */
COA.PERSO_SPRITES = {
""" + ',\n'.join(parts) + "\n};\n"
open(sys.argv[1], 'w').write(js); print(sys.argv[1], len(js) // 1024, 'Ko')
