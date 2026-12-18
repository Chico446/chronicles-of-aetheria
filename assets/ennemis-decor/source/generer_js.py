"""Génère src/art/ennemis-decor-sprites.js (PNG intégrés en base64, pour le double-clic)."""
import sys, os, io, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ennemis import feuilles
from tuiles import feuille, NOMS
def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
F = feuilles()
L = ["/* =====================================================================",
     "   SPRITES PIXEL ART : ennemis + tuiles de la forêt — fichier GÉNÉRÉ.",
     "   Source : assets/ennemis-decor/source/ (ennemis.py, tuiles.py, generer_js.py).",
     "   Images intégrées en base64 pour que le jeu marche en double-clic (file://).",
     "   Ennemis regardent vers la DROITE ; pieds en bas du cadre (piedY).",
     "   ===================================================================== */",
     "COA.SPRITES_PX = {"]
info = {'gobelin': 'marche: [0, 1, 2, 3]', 'gobelin_bouclier': 'marche: [0, 1, 2, 3], parade: 4',
        'golem': 'marche: [0, 1, 2, 3], prepare: 4, charge: 5', 'chauve_souris': 'vol: [0, 1, 2, 3]'}
pied = {'gobelin': 46, 'gobelin_bouclier': 46, 'golem': 62, 'chauve_souris': 24}
for n, (sh, t, _) in F.items():
    L.append(f"  {n}: {{ taille: {t}, piedY: {pied[n]}, {info[n]},\n    png: '{b64(sh)}' }},")
L.append("  // Tuiles 32 x 32, 8 par ligne. Ordre : " + ', '.join(f'{i} {n}' for i, n in enumerate(NOMS)))
L.append(f"  tuiles: {{ taille: 32, colonnes: 8,\n    png: '{b64(feuille())}' }}")
L.append("};")
open(sys.argv[1], 'w').write('\n'.join(L) + '\n')
