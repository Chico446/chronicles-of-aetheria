"""Ajoute la salle de relique (îlot à rejoindre en planant) au début du niveau 1, fait à la main dans Tiled.
On insère 30 colonnes à la colonne COL (sol à la rangée 14 des deux côtés) : tout ce qui est à droite est décalé.
Usage : python3 relique_niveau1.py ../../../niveaux   (à ne lancer qu'une fois !)"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cartes import Carte, T, GID, FAUX
from niveaux import Gen

COL, G = 11, 14
dossier = sys.argv[1]
p = os.path.join(dossier, 'niveau1.tmj'); d = json.load(open(p))
if any(o.get('type') == 'relique' for l in d['layers'] if l['type'] == 'objectgroup' for o in l['objects']):
    sys.exit('déjà fait')
W, H = d['width'], d['height']
c = Carte('niveau1', '', Gen.REL_L, H, 'foret', 1)
cfg = {'d': 1, 'ennemis': {}, 'graine': 101, 'relique': 'plane', 'cle': 'niveau1'}
gen = Gen(c, cfg); x, g = gen.annexe(0, G); assert g == G and x == Gen.REL_L
L = {l['name']: l for l in d['layers']}
N = Gen.REL_L; W2 = W + N
for nom in ('Terrain', 'Secrets'):
    old = L[nom]['data']; new = []
    for y in range(H):
        rang = old[y * W:(y + 1) * W]
        ins = [(GID.get(v, 0) if nom == 'Terrain' and v != FAUX else (GID[FAUX] if nom == 'Secrets' and v == FAUX else 0)) for v in c.g[y]]
        new += rang[:COL] + ins + rang[COL:]
    L[nom]['data'] = new; L[nom]['width'] = W2
for l in d['layers']:
    if 'width' in l and l['type'] == 'tilelayer': l['width'] = W2
objs = L['Objets']['objects']
for o in objs:
    if o['x'] >= COL * T: o['x'] += N * T
nid = d['nextobjectid']
for o in c.objs:
    o = dict(o); o['id'] = nid; nid += 1; o['x'] += COL * T; objs.append(o)
d['nextobjectid'] = nid; d['width'] = W2
json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
js = ('(function(name,data){\n if(typeof onTileMapLoaded === \'undefined\') {\n  if(typeof TileMaps === \'undefined\') TileMaps = {};\n'
      '  TileMaps[name] = data;\n } else {\n  onTileMapLoaded(name,data);\n }\n if(typeof module === \'object\' && module && module.exports) {\n'
      '  module.exports = data;\n }})("niveau1",\n' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ');')
open(os.path.join(dossier, 'niveau1.js'), 'w').write(js)
print('ok', W, '->', W2)
