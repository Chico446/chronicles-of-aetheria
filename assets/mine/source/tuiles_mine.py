"""Jeu de tuiles pixel art des Mines de Cristal (niveau 2), 32 x 32 px.
Même ordre que les tuiles de la forêt (le jeu applique la même logique d'autotile),
plus 5 tuiles propres à la mine : cristal fragile (intact / fissuré),
nacelle mobile (gauche / droite) et maillon de chaîne."""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr, OUT
from PIL import Image

T = 32
# roche bleu-violet
S0, S1, S2, S3 = (60, 54, 86), (45, 41, 66), (78, 72, 106), (28, 25, 42)
P0, P1, P2 = (104, 98, 134), (74, 68, 100), (146, 138, 176)        # pierres / arête
# cristaux (mêmes teintes que le Geôlier)
CRY, CRYd, CRYl, CRYw = (226, 62, 108), (140, 28, 74), (255, 140, 176), (255, 220, 232)
# givre (cristal fragile, bleu pâle)
GV0, GV1, GV2, GVw = (92, 150, 196), (60, 104, 150), (150, 206, 236), (226, 246, 255)
# bois de mine et fer
W0, W1, W2, W3 = (64, 42, 28), (94, 64, 40), (128, 90, 56), (42, 27, 18)
F0, F1, F2 = (70, 66, 80), (110, 106, 120), (40, 38, 48)
RU = (120, 66, 44)
LAN, LANc = (255, 176, 70), (255, 236, 170)                        # lanterne


def roche(seed):
    s = Spr(T, T); r = random.Random(100 + seed)
    s.rect(0, 0, T - 1, T - 1, S0)
    for _ in range(30):
        x, y = r.randrange(T), r.randrange(T)
        c = r.choice([S1, S1, S2, S3]); s.px(x, y, c)
        if r.random() < .5: s.px(x + 1, y, c)
    for _ in range(r.randint(1, 2)):   # strates
        y = r.randrange(4, 28); x = r.randrange(0, 16); l = r.randrange(6, 14)
        s.line(x, y, x + l, y + r.choice([-1, 0, 1]), S3); s.line(x + 1, y - 1, x + l - 1, y - 1, S2)
    if seed % 4 == 1:   # veine de cristal
        x, y = r.randrange(6, 22), r.randrange(8, 22)
        s.line(x, y, x + 5, y + 3, CRYd); s.px(x + 2, y + 1, CRY); s.px(x + 4, y + 2, CRYl)
    if seed % 4 == 3:   # fissure
        pts = [(r.randrange(8, 24), 0), (r.randrange(8, 24), 12), (r.randrange(8, 24), 22), (r.randrange(8, 24), 31)]
        for a, b in zip(pts, pts[1:]): s.line(*a, *b, S3)
    return s


def arete(gauche, droite):
    """Dessus de la roche : arête claire + petits cristaux (remplace l'herbe)."""
    s = Spr(T, T); r = random.Random(17 + gauche * 2 + droite)
    for x in range(T):
        h = 4 + (r.random() < .3)
        s.line(x, 0, x, h, P1); s.line(x, 0, x, 1, P0); s.px(x, h + 1, S3)
    for x in range(0, T, 3): s.px(x + r.randrange(2), 0, P2)
    for cx in (5 + r.randrange(4), 20 + r.randrange(5)):   # éclats de cristal posés sur l'arête
        if r.random() < .75:
            hh = 3 + r.randrange(3)
            s.line(cx, 0, cx, -hh, CRY)   # hors case : ignoré, on reste dans la tuile
            s.px(cx, 1, CRYd); s.px(cx + 1, 1, CRY); s.px(cx, 2, CRYd)
    if gauche:
        s.a[:, 0] = 0; s.a[0, 0:3] = 0
        for y in range(1, 7): s.px(1, y, P1 if y > 1 else P0)
    if droite:
        s.a[:, T - 1] = 0; s.a[0, T - 3:T] = 0
        for y in range(1, 7): s.px(T - 2, y, P1 if y > 1 else P0)
    return s


def bord(cote):
    s = Spr(T, T); r = random.Random(130 + cote)
    x0 = 0 if cote < 0 else T - 3
    for y in range(T):
        for k in range(3): s.px(x0 + k, y, S3 if k == (0 if cote < 0 else 2) else S1)
    for y in range(3, T, 8):
        yy = y + r.randrange(3); xs = 1 if cote < 0 else T - 5
        s.rect(xs, yy, xs + 3, yy + 2, P1); s.px(xs + (0 if cote < 0 else 3), yy, P0)
    return s


def dessous():
    s = Spr(T, T)
    s.rect(0, T - 5, T - 1, T - 1, S3); s.rect(0, T - 6, T - 1, T - 6, S1)
    for x in range(0, T, 4): s.px(x + 2, T - 6, S3)
    return s


def stalactites():
    """Pend sous un plafond (posée SOUS la case pleine)."""
    s = Spr(T, T)
    for x, l in ((3, 9), (11, 5), (17, 13), (26, 7)):
        s.poly([(x - 2, 0), (x + 2, 0), (x, l)], S1); s.line(x - 1, 0, x - 1, l // 2, S2)
    s.px(17, 13, CRYl); s.px(17, 12, CRY)
    s.outline()
    return s


def poutre(g, d):
    """Plate-forme traversable : poutre de mine avec ferrures."""
    s = Spr(T, T)
    x0 = 2 if g else 0; x1 = T - 3 if d else T - 1
    s.rect(x0, 2, x1, 9, W1); s.rect(x0, 2, x1, 3, W2); s.rect(x0, 8, x1, 9, W0)
    for x in range(x0 + 6, x1, 10): s.line(x, 5, x + 3, 5, W0)
    for x in (x0 + 1, x1 - 2) if (g or d) else (14,):
        s.rect(x, 2, x + 1, 9, F0); s.px(x, 4, F1); s.px(x, 7, F1)
    s.outline()
    if g: s.line(x0 + 3, 11, x0 + 3, 31, W0); s.line(x0 + 4, 11, x0 + 4, 31, W3)   # étai
    if d: s.line(x1 - 4, 11, x1 - 4, 31, W0); s.line(x1 - 3, 11, x1 - 3, 31, W3)
    return s


def pics(var):
    """Danger (remplace les ronces) : pics de cristal rose-rouge."""
    s = Spr(T, T); r = random.Random(140 + var)
    s.rect(0, T - 5, T - 1, T - 1, S3)
    for i in range(5):
        bx = 3 + i * 6 + r.randrange(2); hh = 11 + r.randrange(9)
        s.poly([(bx - 3, T - 4), (bx, T - 4 - hh), (bx + 3, T - 4)], CRY)
        s.line(bx - 1, T - 4, bx - 1, T - 4 - hh + 4, CRYd)
        s.line(bx + 1, T - 4 - hh + 3, bx + 1, T - 6, CRYl)
        s.px(bx, T - 4 - hh, CRYw)
    s.outline()
    return s


def cailloux():
    s = Spr(T, T)
    for x, w in ((5, 4), (14, 3), (22, 5)):
        s.rect(x, T - 3, x + w, T - 1, P1); s.rect(x, T - 3, x + w - 1, T - 3, P0)
    s.outline()
    return s


def cristaux():
    """Déco lumineuse : grappe de cristaux."""
    s = Spr(T, T)
    for x, h, a in ((11, 14, -2), (16, 19, 0), (21, 11, 2)):
        s.poly([(x - 3, T - 1), (x - 2 + a, T - h + 2), (x + a, T - h), (x + 2 + a, T - h + 2), (x + 3, T - 1)], CRY)
        s.line(x - 1, T - 2, x - 1 + a, T - h + 3, CRYl); s.px(x + a, T - h, CRYw)
        s.line(x + 2, T - 2, x + 2 + a // 2, T - h + 5, CRYd)
    s.outline()
    return s


def lanterne():
    s = Spr(T, T)
    s.line(9, T - 1, 9, 12, W0); s.line(10, T - 1, 10, 12, W1)
    s.line(9, 12, 16, 12, W1); s.line(15, 12, 15, 15, F0)
    s.rect(13, 16, 18, 22, F2); s.rect(14, 17, 17, 21, LAN); s.px(15, 18, LANc); s.px(16, 19, LANc)
    s.rect(13, 15, 18, 15, F1)
    s.outline()
    return s


def fissure():
    s = Spr(T, T)
    pts = [(9, 0), (15, 9), (11, 17), (18, 26), (14, 31)]
    for a, b in zip(pts, pts[1:]): s.line(*a, *b, (150, 120, 200))
    s.px(16, 10, (210, 190, 250)); s.px(17, 25, (210, 190, 250))
    return s


def givre(fissure_):
    """Cristal fragile : traversable par dessous, s'effrite quand Kairo s'y pose."""
    s = Spr(T, T)
    s.poly([(1, 2), (6, 0), (26, 0), (31, 2), (29, 11), (20, 14), (11, 14), (2, 11)], GV0)
    s.rect(3, 1, 28, 2, GV2); s.line(4, 0, 27, 0, GVw)
    s.poly([(3, 9), (11, 13), (20, 13), (28, 9), (28, 11), (20, 14), (11, 14), (3, 11)], GV1)
    for x in (8, 17, 24): s.line(x, 3, x - 2, 8, GV2); s.px(x, 3, GVw)
    if fissure_:
        for pts in ([(14, 0), (12, 5), (16, 9), (13, 14)], [(23, 2), (25, 7), (22, 12)], [(5, 3), (8, 8)]):
            for a, b in zip(pts, pts[1:]): s.line(*a, *b, (28, 44, 70))
    s.outline()
    return s


def nacelle(cote):
    """Plate-forme mobile (2 tuiles de large) : nacelle de mine pendue à une chaîne."""
    s = Spr(T, T)
    s.rect(0, 4, T - 1, 13, W1); s.rect(0, 4, T - 1, 5, W2); s.rect(0, 12, T - 1, 13, W0)
    s.line(0, 8, T - 1, 8, W0)
    if cote < 0:
        s.rect(0, 4, 2, 13, F0); s.px(1, 6, F1); s.px(1, 11, F1)
        s.line(3, 3, 14, 3, F0)                              # étrier vers le centre
    else:
        s.rect(T - 3, 4, T - 1, 13, F0); s.px(T - 2, 6, F1); s.px(T - 2, 11, F1)
        s.line(T - 15, 3, T - 4, 3, F0)
    s.outline()
    for x in range(2, T - 2, 4):   # rivets sous la nacelle
        s.px(x, 14, F2)
    # lanterne-témoin bleue (lisibilité : « ceci bouge »)
    if cote < 0: s.rect(5, 15, 7, 17, F2); s.px(6, 16, GV2)
    else: s.rect(T - 8, 15, T - 6, 17, F2); s.px(T - 7, 16, GV2)
    return s


def chaine():
    s = Spr(T, T)
    for y in range(0, T, 8):
        s.rect(14, y, 17, y + 5, F0); s.rect(15, y + 1, 16, y + 4, (0, 0, 0)); s.a[y + 1:y + 5, 15:17] = 0
        s.px(14, y, F1)
    return s


NOMS = ['roche A', 'roche B', 'roche C', 'roche D', 'arête', 'arête g', 'arête d', 'arête seule',
        'bord g', 'bord d', 'dessous', 'stalactites', 'poutre g', 'poutre', 'poutre d', 'poutre seule',
        'pics A', 'pics B', 'cailloux', 'cristaux', 'lanterne', 'faux mur',
        'givre', 'givre fissuré', 'nacelle g', 'nacelle d', 'chaîne']


def tuiles():
    L = [roche(0), roche(1), roche(2), roche(3), arete(0, 0), arete(1, 0), arete(0, 1), arete(1, 1),
         bord(-1), bord(1), dessous(), stalactites(), poutre(1, 0), poutre(0, 0), poutre(0, 1), poutre(1, 1),
         pics(0), pics(1), cailloux(), cristaux(), lanterne(), fissure(),
         givre(False), givre(True), nacelle(-1), nacelle(1), chaine()]
    return [t.image() for t in L]


def feuille():
    ims = tuiles(); C = 8
    sh = Image.new('RGBA', (C * T, ((len(ims) + C - 1) // C) * T), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        sh.alpha_composite(im, ((i % C) * T, (i // C) * T))
    return sh


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    feuille().save(f'{out}/mine_tuiles_32.png')
