"""Jeu de tuiles pixel art de la forêt d'Aetheria (32 x 32 px).
Les tuiles « couches » (herbe, bords, racines, déco) sont transparentes et se posent
par-dessus la terre : le jeu choisit lesquelles selon les cases voisines (autotile)."""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr, OUT
from PIL import Image

T = 32
E0, E1, E2, E3 = (40, 30, 23), (30, 22, 17), (58, 43, 31), (22, 16, 12)   # terre
P0, P1, P2 = (78, 74, 72), (52, 49, 50), (110, 106, 100)                  # pierres
G0, G1, G2, G3 = (34, 78, 46), (58, 134, 72), (104, 198, 110), (22, 54, 34)  # herbe
R0, R1 = (70, 50, 34), (96, 70, 46)                                       # racines
W0, W1, W2, W3 = (60, 38, 24), (88, 58, 36), (120, 84, 52), (40, 25, 16)  # bois
BR0, BR1, BR2 = (46, 22, 52), (26, 14, 30), (255, 77, 109)                # ronces
MU, MUc, MUs = (98, 224, 255), (210, 250, 255), (207, 233, 230)           # champignon
FL1, FL2, FLc = (180, 140, 255), (232, 226, 255), (255, 211, 110)         # fleurs


def terre(seed):
    s = Spr(T, T); r = random.Random(seed)
    s.rect(0, 0, T - 1, T - 1, E0)
    for _ in range(34):  # grain
        x, y = r.randrange(T), r.randrange(T)
        c = r.choice([E1, E1, E2, E3])
        s.px(x, y, c)
        if r.random() < .5: s.px(x + 1, y, c)
    for _ in range(r.randint(1, 2)):  # cailloux
        x, y, w = r.randrange(3, 26), r.randrange(3, 26), r.randint(2, 4)
        s.rect(x, y, x + w, y + 2, P1); s.rect(x, y, x + w - 1, y, P0); s.px(x, y, P2)
        s.line(x, y + 3, x + w, y + 3, E3)
    if seed % 4 == 3:  # racine qui traverse
        x = r.randrange(6, 24)
        pts = [(x, 0), (x + 3, 9), (x - 1, 18), (x + 2, 31)]
        for a, b in zip(pts, pts[1:]):
            s.line(*a, *b, R0); s.line(a[0] + 1, a[1], b[0] + 1, b[1], E3)
        s.px(x + 3, 8, R1); s.px(x - 1, 17, R1)
    return s


def herbe(gauche, droite):
    """Calotte d'herbe posée en haut de la tuile (bords arrondis si gauche/droite = bord)."""
    s = Spr(T, T); r = random.Random(7 + gauche * 2 + droite)
    for x in range(T):
        h = 5 + (r.random() < .35) + (r.random() < .2) * 2  # frange qui pend
        s.line(x, 0, x, h, G0)
        s.line(x, 0, x, 3, G1)
        s.px(x, h + 1, G3)
    for x in range(0, T, 2):
        s.px(x + r.randrange(2), 0, G2)
    for x in range(1, T, 5):  # brins au-dessus du sol (dans la case : 1re rangée)
        s.px(x + r.randrange(3), 1, G2)
    for k in range(4):
        s.px(r.randrange(T), 2, G2)
    # bords arrondis
    if gauche:
        for y in range(0, 9): s.px(0, y, None)
        s.a[0:8, 0:2] = 0; s.a[0, 0:3] = 0
        s.rect(0, 2, 1, 6, G0); s.px(1, 1, G1); s.px(2, 1, G1)
        s.a[:, 0] = 0
        for y in range(1, 8): s.px(1, y, G0 if y > 2 else G1)
    if droite:
        s.a[:, T - 1] = 0
        s.a[0, T - 3:T] = 0
        for y in range(1, 8): s.px(T - 2, y, G0 if y > 2 else G1)
    return s


def bord(cote):
    """Ombre + pierres sur un bord vertical (cote = -1 gauche, 1 droite)."""
    s = Spr(T, T); r = random.Random(30 + cote)
    x0 = 0 if cote < 0 else T - 3
    for y in range(T):
        for k in range(3):
            s.px(x0 + k, y, E3 if (k == (0 if cote < 0 else 2)) else E1)
    for y in range(2, T, 7):
        yy = y + r.randrange(3)
        xs = 1 if cote < 0 else T - 5
        s.rect(xs, yy, xs + 3, yy + 2, P1); s.px(xs + (0 if cote < 0 else 3), yy, P0)
    return s


def dessous():
    s = Spr(T, T)
    s.rect(0, T - 5, T - 1, T - 1, E3)
    s.rect(0, T - 6, T - 1, T - 6, E1)
    for x in range(0, T, 4): s.px(x + 1, T - 6, E3)
    return s


def racines():
    """Racines et mousse qui pendent sous un plafond (posée SOUS la case pleine)."""
    s = Spr(T, T); r = random.Random(5)
    for i, x in enumerate((4, 13, 22, 28)):
        l = [10, 6, 14, 5][i]
        pts = [(x, 0), (x + 2, l // 2), (x, l)]
        for a, b in zip(pts, pts[1:]): s.line(*a, *b, R0 if i % 2 else G3)
        s.px(x, l, G1 if i % 2 == 0 else R1)
    for x in range(0, T, 3): s.px(x, 0, G3)
    return s


def plateforme(g, d):
    s = Spr(T, T)
    x0 = 3 if g else 0; x1 = T - 4 if d else T - 1
    s.rect(x0, 2, x1, 10, W1)
    s.rect(x0, 2, x1, 3, W2)
    s.rect(x0, 9, x1, 10, W0)
    for x in range(x0 + 5, x1, 9):  # veinage
        s.line(x, 5, x + 3, 5, W0); s.px(x + 4, 6, W0)
    if g: s.rect(x0, 2, x0 + 1, 10, W0); s.ell(x0 + 4, 6, 2, 2, W3); s.px(x0 + 4, 6, W1)
    if d: s.rect(x1 - 1, 2, x1, 10, W0); s.ell(x1 - 4, 6, 2, 2, W3); s.px(x1 - 4, 6, W1)
    # mousse sur le dessus
    r = random.Random(g * 2 + d)
    for x in range(x0, x1 + 1):
        if r.random() < .45: s.px(x, 1, G1); s.px(x, 2, G0)
        if r.random() < .15: s.px(x, 0, G2)
    s.outline()
    # liane qui pend
    if not g and not d:
        s.line(14, 12, 15, 17, G0); s.line(15, 17, 14, 21, G0); s.px(14, 21, G2)
    return s


def ronces(var):
    s = Spr(T, T); r = random.Random(40 + var)
    s.rect(0, T - 6, T - 1, T - 1, BR1)
    for i in range(5):
        bx = 3 + i * 6 + r.randrange(2); hh = 12 + r.randrange(8)
        s.poly([(bx - 3, T - 5), (bx, T - 5 - hh), (bx + 3, T - 5)], BR0)
        s.line(bx, T - 5 - hh, bx, T - 5 - hh + 3, BR2)
        s.px(bx - 1, T - 5 - hh + 3, BR2)
    # tige tordue
    pts = [(0, T - 4), (8, T - 9), (16, T - 4), (24, T - 8), (31, T - 5)]
    for a, b in zip(pts, pts[1:]): s.line(*a, *b, (66, 34, 72))
    for x in (6, 15, 23): s.px(x, T - 8 + (x % 3), BR2)
    s.outline()
    return s


def touffe():
    s = Spr(T, T); r = random.Random(3)
    for x in (4, 7, 9, 18, 21, 26):
        h = 3 + r.randrange(6)
        s.line(x, T - 1, x + r.choice([-1, 0, 1]), T - h, G1 if x % 2 else G2)
    return s


def champignon():
    s = Spr(T, T)
    for (x, h, rr) in ((12, 7, 4), (19, 4, 2)):
        s.rect(x, T - h, x + 1, T - 1, MUs)
        s.ell(x + .5, T - h - 1, rr, rr - 1, MU)
        s.rect(x - rr, T - h - 1, x + rr + 1, T - h, MU)
        s.px(x - 1, T - h - 2, MUc); s.px(x, T - h - 3, MUc)
    s.outline()
    return s


def fleurs():
    s = Spr(T, T)
    for (x, h, c) in ((8, 8, FL1), (14, 6, FL2), (23, 9, FL1)):
        s.line(x, T - 1, x, T - h, G1)
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): s.px(x + dx, T - h - 1 + dy, c)
        s.px(x, T - h - 1, FLc)
    s.px(10, T - 3, G2); s.px(12, T - 2, G2)
    return s


def fissure():
    s = Spr(T, T)
    pts = [(8, 0), (14, 9), (10, 17), (17, 26), (14, 31)]
    for a, b in zip(pts, pts[1:]): s.line(*a, *b, (120, 190, 210))
    s.px(15, 10, (170, 230, 240)); s.px(16, 25, (170, 230, 240))
    return s


NOMS = ['terre A', 'terre B', 'terre C', 'terre D', 'herbe', 'herbe g', 'herbe d', 'herbe seule',
        'bord g', 'bord d', 'dessous', 'racines', 'plateau g', 'plateau', 'plateau d', 'plateau seul',
        'ronces A', 'ronces B', 'touffe', 'champignon', 'fleurs', 'faux mur']


def tuiles():
    L = [terre(0), terre(1), terre(2), terre(3), herbe(0, 0), herbe(1, 0), herbe(0, 1), herbe(1, 1),
         bord(-1), bord(1), dessous(), racines(), plateforme(1, 0), plateforme(0, 0), plateforme(0, 1), plateforme(1, 1),
         ronces(0), ronces(1), touffe(), champignon(), fleurs(), fissure()]
    return [t.image() for t in L]


def feuille():
    ims = tuiles(); C = 8
    sh = Image.new('RGBA', (C * T, ((len(ims) + C - 1) // C) * T), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        sh.alpha_composite(im, ((i % C) * T, (i // C) * T))
    return sh


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    feuille().save(f'{out}/foret_tuiles_32.png')
