"""Kaïren Sol - sprites pixel art (cellule 64 x 64, regard vers la droite), dessinés par code.
Référence : REF_VALIDEES/kairen (turnaround v1) du projet vidéo « Les Marées de l'Ombre ».
Palette indexée : chaque lettre = une couleur. Le foulard utilise UNIQUEMENT R, r, Q
pour que le jeu puisse le recolorer (cosmétiques, src/art/tenues.js).
Usage : python3 kairen.py <dossier de sortie>  -> kairen_sheet_64.png + aperçu ×4"""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw

T = 64
PAL = {
    '.': None,
    'K': (28, 20, 26),      # contour
    'H': (40, 32, 38),      # cheveux noirs
    'h': (22, 16, 22),      # cheveux ombre
    'L': (84, 64, 66),      # cheveux reflet
    'S': (234, 172, 130),   # peau
    's': (192, 126, 92),    # peau ombre
    'W': (250, 244, 232),   # blanc des yeux
    'A': (222, 146, 42),    # iris ambre
    'E': (60, 30, 20),      # pupille
    'R': (186, 46, 40),     # FOULARD (recolorable)
    'r': (124, 26, 30),     # foulard ombre (recolorable)
    'Q': (230, 92, 72),     # foulard reflet (recolorable)
    'G': (46, 82, 90),      # veste bleu-vert
    'g': (28, 52, 60),      # veste ombre
    'l': (96, 150, 156),    # liseré de lumière veste
    'I': (238, 220, 196),   # chemise ivoire / manches retroussées / revers
    'i': (190, 168, 142),   # ivoire ombre
    'O': (130, 86, 50),     # cuir (bandoulière, ceinture, sacoche)
    'o': (84, 54, 34),      # cuir ombre
    'D': (54, 42, 42),      # gants sans doigts
    'P': (54, 44, 46),      # pantalon sombre
    'p': (34, 27, 30),      # pantalon ombre
    'q': (92, 78, 78),      # liseré pantalon
    'B': (122, 78, 44),     # bottes
    'b': (78, 48, 30),      # bottes ombre
    'M': (44, 38, 40),      # cloche noir-bronze
    'm': (120, 88, 52),     # bronze (anse, bord)
    'N': (201, 160, 76),    # boussole d'Elya (laiton)
    'n': (122, 88, 40),
    'U': (238, 234, 224),   # bandages blancs (chapitre 2, début de l'E02 validé)
    'u': (184, 178, 166),
    'Y': (99, 217, 234),    # fissures cyan
    'y': (40, 150, 180),    # cyan ombre
    'F': (210, 250, 255),   # effets (sans contour)
    'f': (99, 217, 234),
}

# Tête 16 x 15, regard à droite (cheveux noirs en bataille, yeux ambre)
HEAD = [
    "...h..H..H.h....",
    "..hHH.HHHHHH.H..",
    ".hHHHHHHHHHHHH..",
    "hHHLHHHHHHLHHHH.",
    "hHHHHHHHHHHHHHHH",
    "hHHHHHHHHHHHHHH.",
    "hhHHHHSHHSHHSHHh",
    "hhHHHSSSHSSSHSH.",
    "hhHHSSKKSSSKKS..",
    ".hHSSSWASSSWAS..",
    ".hhSSSWESSSWES..",
    ".hsSSSSSSSSSSs..",
    "..sSSSSSSSKKSs..",
    "...ssSSSSSSSs...",
    ".....ssssss.....",
]
HEAD_TOUCHE = HEAD[:8] + [
    "hhHHSKSSSSSKSS..",
    ".hHSSSKKSSKKSS..",
    ".hhSSKSSSSSSKS..",
    ".hsSSSSSSSSSSs..",
    "..sSSSSSSKKKKs..",
    "...ssSSSSKKSs...",
    ".....ssssss.....",
]
HEAD_CRI = HEAD[:11] + [
    ".hsSSSSSSSKKSs..",
    "..sSSSSSSKWWKs..",
    "...ssSSSSKKSs...",
    ".....ssssss.....",
]


class Spr:
    def __init__(s, w=T, h=T):
        s.a = np.full((h, w), '.', dtype='<U1')
        s.fx = np.full((h, w), '.', dtype='<U1')

    def px(s, x, y, c, fx=False):
        t = s.fx if fx else s.a
        x, y = int(round(x)), int(round(y))
        if 0 <= x < t.shape[1] and 0 <= y < t.shape[0]:
            t[y, x] = c

    def rect(s, x0, y0, x1, y1, c):
        for y in range(int(min(y0, y1)), int(max(y0, y1)) + 1):
            for x in range(int(min(x0, x1)), int(max(x0, x1)) + 1):
                s.px(x, y, c)

    def poly(s, pts, c):
        m = Image.new('1', (s.a.shape[1], s.a.shape[0]), 0)
        ImageDraw.Draw(m).polygon([(round(x), round(y)) for x, y in pts], fill=1, outline=1)
        ys, xs = np.nonzero(np.array(m))
        for x, y in zip(xs, ys): s.px(x, y, c)

    def line(s, x0, y0, x1, y1, c, w=1, fx=False):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n; y = y0 + (y1 - y0) * i / n
            for dx in range(w):
                for dy in range(w):
                    s.px(x + dx - w // 2, y + dy - w // 2, c, fx)

    def stamp(s, rows, ox, oy):
        for j, row in enumerate(rows):
            for i, c in enumerate(row):
                if c != '.': s.px(ox + i, oy + j, c)

    def outline(s):
        a = s.a; h, w = a.shape; out = a.copy()
        for y in range(h):
            for x in range(w):
                if a[y, x] != '.': continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < w and 0 <= Y < h and a[Y, X] not in '.K':
                        out[y, x] = 'K'; break
        s.a = out
        # liseré de lumière sur la veste et le pantalon, côté droit / haut (lisibilité sur fond sombre)
        out = s.a.copy()
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                c = s.a[y, x]
                if c in 'G' and (s.a[y, x + 1] == 'K' or s.a[y - 1, x] == 'K'): out[y, x] = 'l'
                elif c == 'P' and s.a[y, x + 1] == 'K' and s.a[y + 1, x] in 'Pp': out[y, x] = 'q'
        s.a = out

    def image(s):
        im = Image.new('RGBA', (s.a.shape[1], s.a.shape[0]), (0, 0, 0, 0)); p = im.load()
        for lay in (s.a, s.fx):
            for y in range(lay.shape[0]):
                for x in range(lay.shape[1]):
                    c = lay[y, x]
                    if c != '.' and PAL[c]: p[x, y] = PAL[c] + (255,)
        return im


# ---------------- pièces ----------------
def foulard_pans(s, x, y, bouts):
    """Deux pans du foulard qui flottent derrière (bouts = [(x, y), (x, y)])."""
    (a, b), (c, d) = bouts
    s.poly([(x, y), (x + 1, y + 3), (a + 1, b + 1), (a, b - 1)], 'R')
    s.line(x, y + 1, a, b, 'Q')
    s.poly([(x, y + 2), (x + 1, y + 5), (c + 1, d + 1), (c - 1, d)], 'r')
    # bout effiloché
    s.px(a - 1, b + 1, 'R'); s.px(c - 2, d + 1, 'r')


def foulard_col(s, cx, y):
    """Foulard enroulé autour du cou (remonte un peu sur le menton)."""
    s.rect(cx - 5, y, cx + 5, y + 3, 'R')
    s.line(cx - 5, y, cx + 4, y, 'Q')
    s.line(cx - 4, y + 3, cx + 5, y + 3, 'r')
    s.px(cx + 2, y + 1, 'r'); s.px(cx - 1, y + 2, 'r')


def torse(s, cx, top, lean=0):
    c = cx + lean
    # pan arrière de veste
    s.poly([(c - 8, top), (c - 3, top), (c - 3, top + 15), (c - 8, top + 15)], 'G')
    s.rect(c - 8, top + 2, c - 7, top + 15, 'g')
    # chemise ivoire
    s.rect(c - 3, top, c + 3, top + 12, 'I'); s.rect(c - 3, top + 7, c - 2, top + 12, 'i')
    # pan avant de veste
    s.poly([(c + 3, top), (c + 7, top), (c + 7, top + 15), (c + 4, top + 15)], 'G')
    s.line(c + 3, top + 1, c + 4, top + 14, 'g')
    # boussole d'Elya (laiton) au cou, sur la chemise, sous le foulard (REF_VALIDEES/kairen, script S1E01)
    s.px(c - 2, top + 1, 'n'); s.rect(c - 3, top + 2, c - 1, top + 4, 'N'); s.rect(c - 3, top + 4, c - 1, top + 4, 'n'); s.px(c - 2, top + 3, 'I')
    # une seule étoile à 4 branches, ivoire, sur la poitrine (REF_VALIDEES/kairen, canon 22/12)
    for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)): s.px(c + 5 + dx, top + 5 + dy, 'i')
    s.px(c + 5, top + 5, 'I')
    # bandoulière (épaule avant -> hanche arrière)
    s.line(c + 5, top, c - 6, top + 12, 'O', 2)
    # ceinture
    s.rect(c - 8, top + 12, c + 7, top + 13, 'O'); s.line(c - 8, top + 13, c + 7, top + 13, 'o')
    s.rect(c + 1, top + 12, c + 2, top + 13, 'm')
    # sacoche (hanche arrière)
    s.rect(c - 11, top + 11, c - 5, top + 17, 'O'); s.rect(c - 11, top + 11, c - 5, top + 12, 'o')
    s.px(c - 8, top + 13, 'm')


BANDAGES = False   # vrai : mains bandées de blanc au lieu des gants (chapitre 2, début de l'E02 validé le 29/12)


def bras(s, ep, co, ma, gant=True):
    """Épaule -> coude (manche de veste) -> main ; manche retroussée ivoire au coude."""
    s.line(ep[0], ep[1], co[0], co[1], 'G', 3)
    s.rect(co[0] - 1, co[1] - 1, co[0] + 1, co[1] + 1, 'I')
    s.line(co[0], co[1], ma[0], ma[1], 'S', 2)
    if BANDAGES:   # bande blanche du poignet à la main, deux tours marqués
        p = (co[0] + (ma[0] - co[0]) * 0.3, co[1] + (ma[1] - co[1]) * 0.3)
        s.line(int(round(p[0])), int(round(p[1])), ma[0], ma[1], 'U', 2)
        s.rect(ma[0] - 1, ma[1] - 1, ma[0] + 1, ma[1] + 1, 'U')
        s.px(ma[0] - 1, ma[1], 'u'); s.px(int(round(p[0])), int(round(p[1])), 'u')
        s.px(ma[0] + 1, ma[1] + 1, 'U')
        return
    s.rect(ma[0] - 1, ma[1] - 1, ma[0] + 1, ma[1] + 1, 'D' if gant else 'S')
    s.px(ma[0] + 1, ma[1] + 1, 'S')


def jambe(s, ha, ge, pi, pointe=2):
    s.line(ha[0], ha[1], ge[0], ge[1], 'P', 4)
    s.line(ge[0], ge[1], pi[0], pi[1] - 4, 'P', 3)
    # revers ivoire
    s.rect(pi[0] - 2, pi[1] - 6, pi[0] + 2, pi[1] - 5, 'I')
    # botte
    s.rect(pi[0] - 2, pi[1] - 4, pi[0] + 2, pi[1], 'B')
    s.rect(pi[0] + 2, pi[1] - 2, pi[0] + 2 + pointe, pi[1], 'B')
    s.line(pi[0] - 2, pi[1], pi[0] + 2 + pointe, pi[1], 'b')
    s.line(pi[0] - 2, pi[1] - 4, pi[0] + 2, pi[1] - 4, 'b')


def cloche(s, hx, hy, ang=90, taille=1.0):
    """Cloche tenue par l'anse en (hx, hy) ; ang = direction anse -> bouche (degrés, 90 = vers le bas)."""
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
    L = 10 * taille; w0, w1 = 2.2 * taille, 5.2 * taille
    P = lambda d, k: (hx + ux * d + vx * k, hy + uy * d + vy * k)
    s.line(*P(-1, 0), *P(2, 0), 'm', 2)                                  # anse
    t = taille
    s.poly([P(1.5, -1.8 * t), P(1.5, 1.8 * t), P(3, 3.2 * t), P(L - 2.5, 3.8 * t), P(L, w1), P(L, -w1), P(L - 2.5, -3.8 * t), P(3, -3.2 * t)], 'M')
    s.line(*P(L, -w1), *P(L, w1), 'm')                                   # bord bronze
    s.line(*P(L - 1.5, -w1 + 0.5), *P(L - 1.5, w1 - 0.5), 'm')
    # fissures cyan
    s.line(*P(3, -0.5), *P(6, 1.5), 'Y'); s.line(*P(6, 1.5), *P(L - 2.5, 0.5), 'Y')
    s.line(*P(5, -2.5), *P(7.5, -3.2), 'y'); s.px(*P(4.5, 1.5), 'Y')


SANS_CLOCHE = False   # vrai : Kaïren avant l'épave (chapitre 1, niveau 1), main libre


def kairen(u=(0, 0), lean=0, jB=((29, 47), (27, 54), (27, 62)), jA=((35, 47), (37, 54), (37, 62)),
           bB=((27, 34), (25, 40), (25, 45)), bA=((38, 34), (40, 40), (40, 45)),
           pans=((19, 36), (18, 40)), tete=None, cloche_ang=90, cloche_main=None, cloche_t=1.0, cloche_devant=True):
    """Kaïren regard à droite. u décale le haut du corps ; membres en coordonnées absolues
    (les épaules suivent u). Les pieds touchent la rangée 62."""
    s = Spr(); ux, uy = u; cx = 32 + ux; top = 33 + uy
    sh = lambda p: (p[0] + ux, p[1] + uy)
    foulard_pans(s, cx - 4, top - 3, [(pans[0][0] + ux, pans[0][1] + uy), (pans[1][0] + ux, pans[1][1] + uy)])
    bras(s, sh(bB[0]), bB[1], bB[2])
    jambe(s, *jB)
    jambe(s, *jA, pointe=3)
    hy = min(jB[0][1], jA[0][1])
    s.rect(cx - 7, hy - 2, cx + 6, hy + 1, 'P'); s.rect(cx - 7, hy, cx - 6, hy + 1, 'p')
    torse(s, cx, top, lean)
    main = cloche_main or bA[2]
    if not cloche_devant and not SANS_CLOCHE: cloche(s, main[0], main[1] + 1, cloche_ang, cloche_t)
    bras(s, sh(bA[0]), bA[1], bA[2])
    if cloche_devant and not SANS_CLOCHE: cloche(s, main[0], main[1] + 1, cloche_ang, cloche_t)
    s.stamp(tete or HEAD, cx - 8 + lean // 2, top - 16)
    foulard_col(s, cx + lean // 2, top - 3)
    s.outline()
    return s.image()


def images(sans_cloche=False, bandages=False):
    global SANS_CLOCHE, BANDAGES
    SANS_CLOCHE = sans_cloche; BANDAGES = bandages
    F = []
    # 0-1 repos (respiration), cloche pendue à la main avant
    F.append(kairen())
    F.append(kairen(u=(0, 1), bB=((27, 34), (25, 41), (25, 46)), bA=((38, 34), (40, 41), (40, 46)),
                    jB=((29, 48), (27, 55), (27, 62)), jA=((35, 48), (37, 55), (37, 62)), pans=((19, 37), (18, 41))))
    # 2-5 course
    run = [
        dict(u=(1, 0), jB=((29, 47), (24, 54), (19, 60)), jA=((35, 47), (41, 53), (42, 61)),
             bB=((28, 34), (31, 39), (34, 42)), bA=((39, 34), (36, 40), (33, 44)), pans=((11, 34), (12, 39)), cloche_ang=110),
        dict(u=(1, -1), jB=((29, 46), (28, 53), (24, 57)), jA=((35, 46), (38, 53), (36, 61)),
             bB=((28, 33), (28, 39), (30, 43)), bA=((39, 33), (40, 39), (39, 44)), pans=((12, 31), (12, 36)), cloche_ang=95),
        dict(u=(1, 0), jB=((29, 47), (34, 53), (35, 61)), jA=((35, 47), (31, 54), (25, 60)),
             bB=((28, 34), (24, 39), (21, 43)), bA=((39, 34), (43, 39), (47, 37)), pans=((11, 34), (12, 39)), cloche_ang=40),
        dict(u=(1, -1), jB=((29, 46), (30, 53), (29, 61)), jA=((35, 46), (39, 52), (37, 57)),
             bB=((28, 33), (26, 39), (24, 43)), bA=((39, 33), (42, 39), (44, 40)), pans=((12, 31), (12, 36)), cloche_ang=65),
    ]
    for r in run: F.append(kairen(lean=1, **r))
    # 6 saut (montée) : bras avant levé, cloche brandie
    F.append(kairen(u=(0, -2), jB=((29, 45), (25, 50), (27, 56)), jA=((35, 45), (40, 49), (38, 55)),
                    bB=((27, 31), (22, 33), (19, 29)), bA=((38, 31), (42, 26), (44, 21)), pans=((20, 44), (23, 46)), cloche_ang=-60))
    # 7 chute
    F.append(kairen(u=(0, -1), jB=((29, 46), (27, 53), (26, 60)), jA=((35, 46), (39, 52), (39, 59)),
                    bB=((27, 32), (22, 30), (19, 25)), bA=((38, 32), (43, 30), (47, 27)), pans=((21, 24), (25, 22)), cloche_ang=100))
    # 8-10 attaque : cloche armée derrière, coup en avant, fin de geste (l'onde est dessinée par le jeu)
    atk = dict(jB=((28, 47), (22, 53), (18, 62)), jA=((34, 47), (40, 53), (42, 62)), pans=((10, 36), (11, 41)))
    F.append(kairen(u=(-1, 0), bB=((26, 34), (23, 39), (22, 43)), bA=((37, 34), (33, 29), (29, 25)),
                    cloche_ang=-150, cloche_devant=False, **atk))
    F.append(kairen(u=(0, 1), lean=2, bB=((27, 35), (22, 39), (18, 38)), bA=((39, 35), (44, 37), (49, 37)),
                    cloche_ang=0, cloche_t=1.1, **atk))
    F.append(kairen(u=(0, 2), lean=2, bB=((27, 36), (22, 40), (19, 41)), bA=((39, 36), (44, 40), (47, 44)),
                    cloche_ang=40, **atk))
    # 11 onde de choc (ex-dash) : élan, cloche tendue devant
    F.append(kairen(u=(2, 2), lean=2, jB=((30, 49), (24, 53), (18, 57)), jA=((36, 49), (41, 53), (44, 61)),
                    bB=((29, 37), (24, 40), (20, 41)), bA=((41, 37), (46, 37), (51, 35)), pans=((6, 35), (8, 40)), cloche_ang=-10, cloche_t=1.1))
    # 12 touché : projeté en arrière
    F.append(kairen(u=(-3, 1), lean=-2, tete=HEAD_TOUCHE, jB=((27, 48), (23, 54), (20, 61)), jA=((33, 48), (38, 52), (41, 58)),
                    bB=((23, 34), (18, 31), (14, 27)), bA=((35, 34), (40, 30), (44, 26)), pans=((38, 47), (42, 45)), cloche_ang=150))
    SANS_CLOCHE = False
    return F


NOMS = ['repos 1', 'repos 2', 'course 1', 'course 2', 'course 3', 'course 4', 'saut', 'chute',
        'attaque 1', 'attaque 2', 'attaque 3', 'onde de choc', 'touché']

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    F = images(); F2 = images(sans_cloche=True); F3 = images(bandages=True)
    sh = Image.new('RGBA', (T * len(F), T * 3))
    for i, im in enumerate(F): sh.alpha_composite(im, (T * i, 0))
    for i, im in enumerate(F2): sh.alpha_composite(im, (T * i, T))
    for i, im in enumerate(F3): sh.alpha_composite(im, (T * i, T * 2))
    sh.save(os.path.join(out, 'kairen_sheet_64.png'))
    ap = Image.new('RGBA', sh.size, (24, 40, 52, 255)); ap.alpha_composite(sh)
    ap.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(os.path.join(out, 'kairen_sheet_apercu.png'))
    print(len(F), 'images')
