"""Génère src/art/boss-sprites.js (PNG intégrés en base64, pour le double-clic).
Usage : python3 generer_js.py ../../../src/art/boss-sprites.js"""
import sys, os, io, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boss import feuilles
def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
F = feuilles()
L = ["/* =====================================================================",
     "   SPRITES PIXEL ART DU BOSS : Geôlier de Cristal + ronces du sol — fichier GÉNÉRÉ.",
     "   Source : assets/boss/source/ (boss.py, generer_js.py).",
     "   Images intégrées en base64 pour que le jeu marche en double-clic (file://).",
     "   Le Geôlier regarde vers la DROITE ; pieds en bas du cadre (piedY).",
     "   ===================================================================== */",
     "COA.SPRITES_BOSS = {",
     f"  geolier: {{ l: 96, h: 96, piedY: 94, marche: [0, 1, 2, 3], prepare: 4, charge: 5, choc: 6, ronces: 7, vaincu: 8,\n    png: '{b64(F['geolier'][0])}' }},",
     f"  ronce: {{ l: 32, h: 64, piedY: 63, craque: 0, pousse: 1, pleine: 2, fletrit: 3,\n    png: '{b64(F['ronce_sol'][0])}' }}",
     "};"]
open(sys.argv[1], 'w').write('\n'.join(L) + '\n')
