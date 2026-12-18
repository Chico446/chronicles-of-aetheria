"""Construction des cartes Tiled des niveaux 2 à 11 (+ arène du Griffon).
Chaque niveau = une suite de sections (montée, gouffre, mécanique du monde, combat…),
dont la difficulté et la longueur augmentent d'un niveau à l'autre.
Écrit niveaux/<cle>.tmj (ouvrable dans Tiled) et niveaux/<cle>.js (lu par le jeu).
Usage : python3 cartes.py <dossier niveaux> [cle ...]"""
import sys, os, json, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)

T = 32
VIDE, SOL, PLAT, DANGER, FAUX = 0, 1, 2, 3, 4
GID = {SOL: 1, PLAT: 2, DANGER: 3, FAUX: 4}


class Carte:
    def __init__(s, cle, nom, W, H, monde, graine, flottant=False, interieur=False):
        s.cle, s.nom, s.W, s.H, s.monde, s.flottant, s.interieur = cle, nom, W, H, monde, flottant, interieur
        s.g = [[VIDE] * W for _ in range(H)]
        s.objs = []; s.r = random.Random(graine); s.nrune = 0; s.panneaux_vus = set()
        s.plats_dyn = []   # (mode, x0, x1, y, extra) pour le validateur

    # ---- tuiles ----
    def set(s, x, y, v):
        if 0 <= x < s.W and 0 <= y < s.H: s.g[y][x] = v

    def get(s, x, y):
        if x < 0 or x >= s.W: return SOL
        if y < 0 or y >= s.H: return VIDE
        return s.g[y][x]

    def sol(s, x0, x1, y, epais=None):
        """Sol de x0 à x1 (inclus), surface à la rangée y. Îles flottantes : épaisseur limitée, dessous en pointe."""
        for x in range(x0, x1 + 1):
            if s.flottant:
                e = epais or 4
                bord = min(x - x0, x1 - x)
                prof = max(1, min(e + 2, 1 + bord + (s.r.random() < .4)))
                for yy in range(y, min(s.H, y + prof)): s.set(x, yy, SOL)
            else:
                for yy in range(y, s.H): s.set(x, yy, SOL)

    def bloc(s, x0, x1, y0, y1, v=SOL):
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1): s.set(x, y, v)

    def plat(s, x0, x1, y):
        for x in range(x0, x1 + 1): s.set(x, y, PLAT)

    def danger(s, x0, x1, y):
        """Rangée de danger posée sur un sol (y = rangée du danger)."""
        for x in range(x0, x1 + 1):
            s.set(x, y, DANGER)
            if s.flottant:
                for yy in range(y + 1, min(s.H, y + 3)): s.set(x, yy, SOL)
            else:
                for yy in range(y + 1, s.H): s.set(x, yy, SOL)

    # ---- objets ----
    def obj(s, type_, x, y, nom='', props=None, w=0, h=0):
        o = {'id': len(s.objs) + 1, 'name': nom or type_, 'type': type_, 'x': round(x), 'y': round(y), 'width': w, 'height': h,
             'rotation': 0, 'visible': True, 'properties': [{'name': k, 'type': ('int' if isinstance(v, bool) is False and isinstance(v, int) else 'float' if isinstance(v, float) else 'bool' if isinstance(v, bool) else 'string'), 'value': v} for k, v in (props or {}).items()]}
        if not w and not h: o['point'] = True
        s.objs.append(o); return o

    def au_sol(s, type_, tx, ty, **props):
        """Objet posé sur le sol de la case tx, surface à la rangée ty."""
        return s.obj(type_, tx * T + T / 2, ty * T, props=props)

    def eclats(s, x0, x1, y, pas=2, arc=0):
        n = max(1, (x1 - x0) // pas + 1)
        for i in range(n):
            x = x0 + i * pas
            if x > x1: break
            t = i / max(1, n - 1); dy = -arc * 4 * t * (1 - t)
            s.obj('eclat', x * T + T / 2, (y + dy) * T - 20, props={'valeur': 1})

    def gros_eclat(s, tx, ty):
        s.obj('eclat', tx * T + T / 2, ty * T - 22, props={'valeur': 5})

    def checkpoint(s, tx, ty):
        s.au_sol('checkpoint', tx, ty)

    def panneau(s, tx, ty, cle, tactile, clavier=None):
        if cle in s.panneaux_vus: return
        s.panneaux_vus.add(cle)
        s.au_sol('panneau', tx, ty, texte_tactile=tactile, texte_clavier=clavier or tactile)

    def rune(s, tx, ty):
        s.nrune += 1
        s.obj('rune', tx * T + T / 2, ty * T - 24, props={'id': f'{s.cle}-rune{s.nrune}'})

    def dyn(s, mode, tx, ty, largeur, **props):
        """Plate-forme de mécanique (objet), centrée sur la case tx, dessus à la rangée ty."""
        p = {'mode': mode, 'largeur': largeur}; p.update(props)
        s.obj('plateforme', tx * T + (T / 2 if largeur % 2 else 0), ty * T, props=p)
        s.plats_dyn.append((mode, tx - largeur // 2, tx - largeur // 2 + largeur - 1, ty, props))

    def zone(s, type_, x0, y0, x1, y1, **props):
        s.obj(type_, x0 * T, y0 * T, props=props, w=(x1 - x0 + 1) * T, h=(y1 - y0 + 1) * T)

    # ---- export ----
    def plafond(s):
        """Mondes souterrains : roche au-dessus de tout ce qui est construit (6 rangées d'air au moins)."""
        haut = []
        for x in range(s.W):
            top = s.H
            for y in range(s.H):
                if s.g[y][x] != VIDE: top = y; break
            haut.append(top)
        for o in s.objs:
            tx = int(o['x'] // T)
            if 0 <= tx < s.W: haut[tx] = min(haut[tx], int(o['y'] // T) - 1)
        for x in range(s.W):
            m = min(haut[max(0, x - 4):x + 5]) - 6 - (1 if (x // 5) % 3 == 0 else 0)
            for y in range(0, max(0, m)):
                if s.g[y][x] == VIDE: s.g[y][x] = SOL

    def tmj(s):
        data = [GID.get(v, 0) for row in s.g for v in row]
        vide = [0] * (s.W * s.H)
        sec = [GID[FAUX] if v == FAUX else 0 for row in s.g for v in row]
        data = [0 if v == GID[FAUX] else v for v in data]
        return {
            'compressionlevel': -1, 'height': s.H, 'width': s.W, 'infinite': False, 'orientation': 'orthogonal', 'renderorder': 'right-down',
            'tiledversion': '1.11.2', 'version': '1.10', 'type': 'map', 'tilewidth': T, 'tileheight': T,
            'properties': [{'name': 'nom', 'type': 'string', 'value': s.nom}, {'name': 'monde', 'type': 'string', 'value': s.monde},
                           {'name': 'runes_total', 'type': 'int', 'value': s.nrune}],
            'nextlayerid': 4, 'nextobjectid': len(s.objs) + 1,
            'tilesets': [{'firstgid': 1, 'name': 'foret', 'image': 'foret-tuiles.png', 'imagewidth': 128, 'imageheight': 32, 'tilewidth': 32, 'tileheight': 32,
                          'tilecount': 4, 'columns': 4, 'margin': 0, 'spacing': 0,
                          'tiles': [{'id': i, 'properties': [{'name': 'type', 'type': 'string', 'value': n}]} for i, n in enumerate(['sol', 'plateforme', 'ronces', 'faux_mur'])]}],
            'layers': [
                {'id': 1, 'name': 'Terrain', 'type': 'tilelayer', 'x': 0, 'y': 0, 'width': s.W, 'height': s.H, 'opacity': 1, 'visible': True, 'data': data},
                {'id': 2, 'name': 'Secrets', 'type': 'tilelayer', 'x': 0, 'y': 0, 'width': s.W, 'height': s.H, 'opacity': 1, 'visible': True, 'data': sec},
                {'id': 3, 'name': 'Objets', 'type': 'objectgroup', 'x': 0, 'y': 0, 'opacity': 1, 'visible': True, 'draworder': 'topdown', 'objects': s.objs}]}

    def ecrire(s, dossier):
        m = s.tmj()
        json.dump(m, open(os.path.join(dossier, s.cle + '.tmj'), 'w'), ensure_ascii=False, separators=(',', ':'))
        js = ('(function(name,data){\n if(typeof onTileMapLoaded === \'undefined\') {\n  if(typeof TileMaps === \'undefined\') TileMaps = {};\n'
              '  TileMaps[name] = data;\n } else {\n  onTileMapLoaded(name,data);\n }\n if(typeof module === \'object\' && module && module.exports) {\n'
              '  module.exports = data;\n }})(' + json.dumps(s.cle) + ',\n' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ');')
        open(os.path.join(dossier, s.cle + '.js'), 'w').write(js)
