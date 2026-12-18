"""Kairo - sprites pixel art 48x48 (dessinés par code, palette indexée)."""
import numpy as np
from PIL import Image, ImageDraw

PAL = {
    '.': None,
    'K': (26, 18, 32),      # contour
    'H': (138, 51, 36),     # cheveux auburn
    'h': (92, 31, 26),      # cheveux ombre
    'L': (196, 96, 52),     # cheveux reflet
    'S': (242, 192, 138),   # peau
    's': (208, 143, 95),    # peau ombre
    'W': (255, 255, 255),   # blanc (yeux, dents)
    'E': (26, 18, 32),      # pupille
    'N': (150, 66, 60),     # cicatrice
    'G': (30, 38, 58),      # veste noire bleutée
    'g': (16, 21, 35),      # veste ombre
    'l': (90, 170, 245),    # liseré de lumière (rim light)
    'Y': (79, 209, 255),    # ceinture bleu électrique
    'y': (40, 150, 210),    # ceinture ombre
    'R': (43, 140, 255),    # bleu (bandes, lien, liseré)
    'r': (24, 90, 190),     # bleu ombre
    'P': (26, 30, 44),      # pantalon
    'p': (14, 16, 24),      # pantalon ombre
    'q': (70, 110, 170),    # liseré de lumière pantalon
    'B': (122, 74, 40),     # bottes
    'b': (74, 44, 26),      # bottes ombre
    'M': (226, 234, 242),   # lame
    'm': (142, 160, 178),   # lame ombre
    'O': (255, 214, 80),    # garde dorée
    'o': (184, 130, 40),    # garde ombre / poignée
    'F': (200, 245, 255),   # effet (arc de coup, éclair) - pas de contour
    'f': (79, 190, 255),
}

HEAD = [  # regard vers la droite
    ".....h..H.......",
    "...h.HH.HH..H...",
    "..hHHHHHHHHHH...",
    ".hHHLLHHHHLLHH..",
    "hHHHHHLHHHHHHHH.",
    "hHHHHHHHHHHHHHHH",
    "hhHHHSHHHSSHHHh.",
    "hhHSKKSSSKKSSH..",
    "hhSSSWESSSWESS..",
    ".hSSSEESSSEESS..",
    ".hsSSSSNNNSSSS..",
    ".hsSSKWWWWWKSS..",
    "..sSSSKWWWKSSs..",
    "...ssSSSSSSss...",
]
HEAD_BLINK_EYES = None

# Tête « touché » : yeux plissés (> <), sourcils relevés, dents serrées
HEAD_TOUCHE = HEAD[:7] + [
    "hhHSSKSSSSKSSH..",
    "hhSSSKKSSKKSSS..",
    ".hSSKSSSSSSKSS..",
    ".hsSSSSNNNSSSS..",
    ".hsSSSKKKKKSSS..",
    "..sSSSKWWKSSSs..",
    "...ssSSSSSSss...",
]


class Spr:
    def __init__(s, w=48, h=48):
        s.a = np.full((h, w), '.', dtype='<U1')
        s.fx = np.full((h, w), '.', dtype='<U1')

    def px(s, x, y, c, fx=False):
        t = s.fx if fx else s.a
        if 0 <= x < t.shape[1] and 0 <= y < t.shape[0]:
            t[y, x] = c

    def rect(s, x0, y0, x1, y1, c, fx=False):
        for y in range(min(y0, y1), max(y0, y1) + 1):
            for x in range(min(x0, x1), max(x0, x1) + 1):
                s.px(x, y, c, fx)

    def poly(s, pts, c, fx=False):
        m = Image.new('1', (s.a.shape[1], s.a.shape[0]), 0)
        ImageDraw.Draw(m).polygon(pts, fill=1, outline=1)
        ys, xs = np.nonzero(np.array(m))
        for x, y in zip(xs, ys):
            s.px(x, y, c, fx)

    def line(s, x0, y0, x1, y1, c, w=1, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n)
            y = round(y0 + (y1 - y0) * i / n)
            for dx in range(w):
                for dy in range(w):
                    s.px(x + dx - w // 2, y + dy - w // 2, c, fx)

    def stamp(s, rows, ox, oy, flip=False):
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, c in enumerate(row):
                if c != '.':
                    s.px(ox + i, oy + j, c)

    def outline(s):
        a = s.a
        h, w = a.shape
        out = a.copy()
        for y in range(h):
            for x in range(w):
                if a[y, x] != '.':
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < w and 0 <= Y < h and a[Y, X] not in '.K':
                        out[y, x] = 'K'
                        break
        s.a = out
        s.rim()

    def rim(s):
        """Liseré de lumière bleue sur les bords sombres (lisibilité sur fond sombre)."""
        a = s.a; out = a.copy(); h, w = a.shape
        for y in range(h):
            for x in range(w):
                c = a[y, x]
                if c not in 'Ggpp' and c != 'P':
                    continue
                edge = (x + 1 < w and a[y, x + 1] == 'K') or (y > 0 and a[y - 1, x] == 'K') or (x > 0 and a[y, x - 1] == 'K')
                if c in 'Gg' and edge:
                    out[y, x] = 'l'
                elif c in 'Pp' and x + 1 < w and a[y, x + 1] == 'K' and y + 1 < h and a[y + 1, x] in 'Pp':
                    out[y, x] = 'q'
        s.a = out

    def image(s):
        im = Image.new('RGBA', (s.a.shape[1], s.a.shape[0]), (0, 0, 0, 0))
        p = im.load()
        for lay in (s.fx_back if hasattr(s, 'fx_back') else None, s.a, s.fx):
            if lay is None:
                continue
            for y in range(lay.shape[0]):
                for x in range(lay.shape[1]):
                    c = lay[y, x]
                    if c != '.' and PAL[c]:
                        p[x, y] = PAL[c] + (255,)
        return im


# ---------------- pièces communes ----------------
def tail(s, x, y, dx, dy):
    """Mèche/queue de cheveux nouée (lien rouge) derrière la tête."""
    s.rect(x, y, x + 1, y + 1, 'R')
    s.line(x - 1, y + 1, x - 1 + dx, y + 1 + dy, 'H', 2)
    s.px(x - 1 + dx, y + 2 + dy, 'h')


def sash_tails(s, x, y, pts_end, flutter=0):
    """Deux pans de ceinture or qui flottent derrière."""
    (ex1, ey1), (ex2, ey2) = pts_end
    s.poly([(x, y), (x + 1, y + 2), (ex1, ey1 + 1), (ex1 - 1, ey1)], 'Y')
    s.poly([(x, y + 1), (x + 1, y + 3), (ex2, ey2 + 1), (ex2 - 1, ey2)], 'y')


def sword(s, x0, y0, x1, y1):
    """Sabre à une main : garde en (x0,y0), pointe en (x1,y1)."""
    n = max(abs(x1 - x0), abs(y1 - y0))
    ux, uy = (x1 - x0) / n, (y1 - y0) / n
    px_, py_ = -uy, ux
    s.line(x0, y0, x1, y1, 'm', 2)
    s.line(x0, y0, x1, y1, 'M', 1)
    s.line(round(x0 - ux * 1), round(y0 - uy * 1), round(x0 - ux * 3), round(y0 - uy * 3), 'r', 2)
    s.px(round(x0 - ux * 4), round(y0 - uy * 4), 'O')
    for k in (-2, -1, 0, 1, 2):
        s.px(round(x0 + px_ * k), round(y0 + py_ * k), 'O' if k <= 0 else 'o')


def scabbard(s, hx, hy, ex, ey):
    """Sabre rangé dans le dos : poignée en (hx,hy) au-dessus de l'épaule, fourreau jusqu'à (ex,ey)."""
    n = max(abs(ex - hx), abs(ey - hy))
    ux, uy = (ex - hx) / n, (ey - hy) / n
    px_, py_ = -uy, ux
    g0x, g0y = round(hx + ux * 3), round(hy + uy * 3)
    s.line(g0x, g0y, ex, ey, 'b', 2)
    s.line(g0x + 1, g0y, ex, ey - 1, 'B', 1)
    s.px(ex, ey, 'O'); s.px(ex - 1, ey, 'o')
    s.line(hx, hy, g0x, g0y, 'r', 2)
    s.px(round(hx - ux), round(hy - uy), 'O')
    for k in (-2, -1, 0, 1, 2):
        s.px(round(g0x + px_ * k), round(g0y + py_ * k), 'O' if k <= 0 else 'o')


def torso(s, cx, top, lean=0):
    """Torse 3/4 vers la droite : veste verte ouverte sans manches, liseré rouge, poitrine visible."""
    t = top
    # poitrine (peau)
    s.rect(cx - 4 + lean, t, cx + 4 + lean, t + 10, 'S')
    s.rect(cx - 4 + lean, t + 6, cx - 3 + lean, t + 10, 's')
    s.px(cx + 1 + lean, t + 4, 's'); s.px(cx + 1 + lean, t + 7, 's'); s.px(cx - 1 + lean, t + 7, 's')
    # pan arrière de veste
    s.poly([(cx - 7 + lean, t), (cx - 3 + lean, t), (cx - 2 + lean, t + 11), (cx - 7 + lean, t + 11)], 'G')
    s.rect(cx - 7 + lean, t + 1, cx - 6 + lean, t + 11, 'g')
    s.line(cx - 3 + lean, t + 1, cx - 2 + lean, t + 11, 'R')
    # pan avant de veste (plus étroit, vu de 3/4)
    s.poly([(cx + 4 + lean, t), (cx + 7 + lean, t), (cx + 7 + lean, t + 11), (cx + 5 + lean, t + 11)], 'G')
    s.line(cx + 4 + lean, t + 1, cx + 5 + lean, t + 11, 'R')
    s.px(cx + 7 + lean, t + 2, 'l'); s.px(cx + 7 + lean, t + 3, 'l')
    # col montant
    s.rect(cx - 6 + lean, t - 1, cx - 3 + lean, t, 'g')
    s.rect(cx + 4 + lean, t - 1, cx + 6 + lean, t, 'l')
    # cou
    s.rect(cx - 1 + lean, t - 2, cx + 2 + lean, t, 's')


def sash(s, cx, y, lean=0):
    s.rect(cx - 7 + lean, y, cx + 7 + lean, y + 2, 'Y')
    s.rect(cx - 7 + lean, y + 2, cx + 7 + lean, y + 2, 'y')
    # nœud sur le côté avant
    s.rect(cx + 4 + lean, y - 1, cx + 6 + lean, y + 3, 'Y')
    s.px(cx + 5 + lean, y + 1, 'y')


def arm(s, sx, sy, ex, ey, hx, hy, wrap=True):
    """Bras nu : épaule -> coude -> main ; bandes rouges sur l'avant-bras."""
    s.line(sx, sy, ex, ey, 'S', 2)
    s.line(ex, ey, hx, hy, 'R' if wrap else 'S', 2)
    s.rect(hx - 1, hy - 1, hx + 1, hy + 1, 'S')
    s.px(hx + 1, hy + 1, 's')


def leg(s, hx, hy, kx, ky, fx_, fy_, toe=1):
    s.line(hx, hy, kx, ky, 'P', 3)
    s.line(kx, ky, fx_, fy_ - 2, 'P', 3)
    # botte
    s.rect(fx_ - 2, fy_ - 3, fx_ + 1, fy_, 'B')
    s.rect(fx_ + 2, fy_ - 1, fx_ + 1 + toe, fy_, 'B')
    s.rect(fx_ - 2, fy_, fx_ + 1 + toe, fy_, 'b')
    s.rect(fx_ - 2, fy_ - 3, fx_ + 1, fy_ - 3, 'b')


# ---------------- poses ----------------
def pose_idle():
    s = Spr(); cx = 24
    scabbard(s, 35, 11, 12, 37)                         # sabre dans le dos
    tail(s, 14, 12, -4, 3)
    sash_tails(s, 18, 30, [(11, 38), (13, 40)])
    leg(s, 21, 33, 20, 38, 20, 46)
    leg(s, 27, 33, 28, 38, 28, 46, toe=2)
    s.rect(18, 31, 30, 35, 'P'); s.rect(18, 33, 19, 35, 'p')
    arm(s, 16, 19, 15, 24, 15, 29)                      # bras arrière le long du corps
    torso(s, cx, 19)
    sash(s, cx, 29)
    arm(s, 31, 19, 33, 24, 31, 28)                      # poing sur la hanche
    s.stamp(HEAD, 16, 5)
    s.outline()
    return s


def pose_run():
    s = Spr(); cx = 24
    lean = 1
    scabbard(s, 35, 13, 11, 33)
    tail(s, 15, 12, -6, 1)
    sash_tails(s, 18, 30, [(6, 31), (8, 35)])
    arm(s, 17, 20, 13, 24, 11, 28)          # bras arrière balancé vers l'arrière
    leg(s, 21, 33, 17, 38, 13, 44)          # jambe arrière poussée
    s.rect(18, 31, 30, 34, 'P')
    leg(s, 27, 33, 32, 37, 31, 43, toe=2)   # jambe avant levée
    s.rect(18, 32, 19, 34, 'p')
    torso(s, cx, 19, lean)
    sash(s, cx, 29, lean)
    arm(s, 32, 20, 35, 25, 38, 22)          # bras avant poing en avant
    s.stamp(HEAD, 17, 5)
    s.outline()
    return s


def pose_jump():
    s = Spr(); cx = 24
    scabbard(s, 34, 11, 12, 33)
    tail(s, 15, 10, -3, -4)
    sash_tails(s, 18, 28, [(13, 39), (16, 41)])
    leg(s, 21, 31, 18, 35, 20, 40)          # jambes repliées
    leg(s, 27, 31, 31, 34, 29, 39, toe=2)
    s.rect(18, 29, 30, 32, 'P'); s.rect(18, 30, 19, 32, 'p')
    arm(s, 17, 18, 12, 20, 9, 17)           # bras arrière ouvert
    torso(s, cx, 17)
    sash(s, cx, 27)
    arm(s, 31, 18, 35, 14, 37, 9)           # poing levé
    s.stamp(HEAD, 16, 3)
    s.outline()
    return s


def pose_attack():
    s = Spr(); cx = 18
    lean = 2
    # fourreau vide dans le dos
    n0 = (27, 15)
    s.line(30, 15, 8, 35, 'b', 2); s.line(31, 15, 8, 34, 'B', 1); s.px(8, 35, 'O')
    tail(s, 9, 13, -6, 0)
    sash_tails(s, 12, 30, [(2, 33), (4, 37)])
    leg(s, 15, 33, 10, 38, 7, 46)           # fente : jambe arrière tendue
    leg(s, 21, 33, 26, 37, 27, 46, toe=2)   # jambe avant fléchie
    s.rect(12, 31, 24, 35, 'P'); s.rect(12, 33, 13, 35, 'p')
    arm(s, 12, 20, 8, 24, 4, 23)            # bras arrière tendu pour l'équilibre
    torso(s, cx, 20, lean)
    sash(s, cx, 30, lean)
    arm(s, 26, 21, 30, 23, 33, 24)          # bras avant tendu
    sword(s, 35, 24, 47, 21)
    # arc du coup (effet lumineux, sans contour)
    import math
    for a10 in range(-95, 5, 2):
        a = math.radians(a10)
        for r, c in ((19, 'F'), (18, 'F'), (17, 'f')):
            if a10 < -80 and r == 19:
                continue
            x, y = round(28 + math.cos(a) * r), round(24 + math.sin(a) * r)
            if s.a[y, x] == '.' if 0 <= y < 48 and 0 <= x < 48 else False:
                s.px(x, y, c, fx=True)
    s.stamp(HEAD, 11, 6)
    s.outline()
    return s


POSES = [('Repos (idle)', pose_idle), ('Course (run)', pose_run),
         ('Saut (jump)', pose_jump), ('Attaque (attack)', pose_attack)]
