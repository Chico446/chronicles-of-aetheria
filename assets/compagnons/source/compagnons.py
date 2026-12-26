"""Lysa Venn et Brann Olt jouables : sprites pixel art (cellule 64 x 64, mêmes 13 poses que Kaïren), dessinés par code.
PROVISOIRE : dessinés SANS leurs REF_VALIDEES (Mac hors ligne le 26/12), d'après les scripts :
  - Lysa : cartographe, lunettes (S1E03), couteau (S1E10). Couleurs de cheveux et de manteau INVENTÉES, à recaler sur la REF.
  - Brann : immense, cheveux longs sombres, manteau bleu nuit, ancre métallique au bout d'une chaîne,
    ancien insigne des Veilleurs rayé (S1E05) ; insigne = LOSANGE (canon), barré.
On réutilise le squelette et les poses de Kaïren (assets/kairen/source/kairen.py) en remplaçant
palette, tête, torse et arme. Usage : python3 compagnons.py <dossier de sortie> -> planches + aperçus ×4"""
import sys, os, math, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'kairen', 'source'))
from PIL import Image


def charger():
    import kairen as K
    return importlib.reload(K)


# ---------------- Lysa ----------------
LYSA_PAL = {
    'H': (122, 60, 38), 'h': (80, 36, 26), 'L': (172, 96, 58),        # cheveux auburn (INVENTÉ)
    'A': (96, 140, 108),                                               # yeux vert-gris (INVENTÉ)
    'G': (170, 126, 62), 'g': (118, 82, 38), 'l': (214, 172, 104),     # manteau ocre de cartographe (INVENTÉ)
    'I': (236, 230, 216), 'i': (186, 178, 160),                        # chemise
    'P': (70, 54, 44), 'p': (46, 34, 28), 'q': (110, 88, 70),          # pantalon brun
    'R': (122, 60, 38), 'r': (80, 36, 26), 'Q': (172, 96, 58),         # (la queue de cheval reprend les cheveux)
    'V': (196, 160, 80),                                               # monture des lunettes (laiton)
    'Z': (176, 186, 196), 'z': (110, 118, 128),                        # lame du couteau
}
LYSA_HEAD = [
    "....hHHHHHh.....",
    "..hHHHHHHHHHH...",
    ".hHHHHHHHHHHHH..",
    "hHHLHHHHHHLHHHH.",
    "hHHHHHHHHHHHHHHH",
    "hHHHHHHHHHHHHHH.",
    "hhHHHHSHHSSHSHHh",
    "hhHHHSSSSSSSSSH.",
    "hhHHSVVVVSVVVV..",
    ".hHSSVWAVVVWAV..",
    ".hhSSVWEVSVWEV..",
    ".hsSSSVVSSSVVs..",
    "..sSSSSSSSSKSs..",
    "...ssSSSSSSSs...",
    ".....ssssss.....",
]


def lysa_torse(K):
    def torse(s, cx, top, lean=0):
        c = cx + lean
        s.poly([(c - 8, top), (c - 3, top), (c - 3, top + 18), (c - 9, top + 18)], 'G')        # pan arrière (manteau plus long)
        s.rect(c - 8, top + 2, c - 7, top + 18, 'g')
        s.rect(c - 3, top, c + 3, top + 12, 'I'); s.rect(c - 3, top + 7, c - 2, top + 12, 'i')
        s.poly([(c + 3, top), (c + 7, top), (c + 8, top + 18), (c + 4, top + 18)], 'G')
        s.line(c + 3, top + 1, c + 4, top + 17, 'g')
        s.line(c + 5, top, c - 6, top + 12, 'O', 2)                                          # bandoulière
        s.rect(c - 8, top + 12, c + 7, top + 13, 'O'); s.line(c - 8, top + 13, c + 7, top + 13, 'o')
        # étui à cartes en cuir dans le dos (tube)
        s.line(c - 10, top - 4, c - 4, top + 14, 'o', 3); s.line(c - 10, top - 4, c - 9, top - 2, 'O', 3)
    return torse


def lysa_couteau(s, hx, hy, ang=90, taille=1.0):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a)
    P = lambda d: (hx + ux * d, hy + uy * d)
    s.line(*P(-1), *P(2), 'o', 2)                       # manche
    s.line(*P(2), *P(8 * taille), 'Z', 2)               # lame
    s.line(*P(3), *P(8 * taille), 'z')


def lysa_queue(s, x, y, bouts):
    (a, b), (c, d) = bouts
    # queue de cheval courte, qui flotte un peu vers l'arrière (direction des « pans » de Kaïren, longueur limitée)
    dx, dy = a - x, b - y; n = max(1.0, math.hypot(dx, dy)); ex, ey = x - 2 + dx / n * 6, y - 8 + dy / n * 4 + 3
    s.poly([(x - 1, y - 10), (x + 1, y - 8), (ex + 1, ey + 1), (ex - 1, ey)], 'R')
    s.line(x - 1, y - 9, ex, ey, 'Q')


def lysa_col(s, cx, y):
    s.rect(cx - 5, y + 1, cx + 5, y + 3, 'G'); s.line(cx - 5, y + 3, cx + 5, y + 3, 'g')


# ---------------- Brann ----------------
BRANN_PAL = {
    'H': (44, 36, 36), 'h': (26, 20, 22), 'L': (80, 66, 62),          # cheveux longs sombres (script S1E05)
    'S': (216, 158, 118), 's': (170, 112, 80),
    'A': (116, 128, 140),
    'G': (34, 46, 82), 'g': (20, 28, 54), 'l': (72, 92, 146),         # manteau bleu nuit (script S1E05)
    'I': (74, 74, 82), 'i': (52, 52, 60),                              # chemise sombre
    'P': (46, 42, 46), 'p': (30, 26, 30), 'q': (76, 70, 76),
    'R': (44, 36, 36), 'r': (26, 20, 22), 'Q': (80, 66, 62),          # (les « pans » = cheveux longs)
    'X': (232, 232, 236),                                              # insigne losange
    'Z': (128, 136, 146), 'z': (78, 84, 94), 'J': (170, 178, 186),     # ancre métallique
}
BRANN_HEAD = [
    "..hhHHHHHHHh....",
    ".hHHHHHHHHHHH...",
    "hHHLHHHHHHLHHH..",
    "hHHHHHHHHHHHHHH.",
    "hHHHHHHHHHHHHHH.",
    "hHHHHHSHHHSHHH..",
    "hHHHHSSSSSSSSS..",
    "hHHHSKKKSSKKKS..",
    "hHHSSSWASSSWAS..",
    "hhHSSSWESSSWES..",
    "hhHsSSSSSSSSSs..",
    "hhhssSSSSSSKSs..",
    ".hhsssSSSSSSs...",
    "..h.ssssssss....",
    ".....ssssss.....",
]


def brann_torse(K):
    def torse(s, cx, top, lean=0):
        c = cx + lean
        # manteau long jusqu'aux genoux, épaules larges
        s.poly([(c - 10, top - 1), (c - 3, top - 1), (c - 3, top + 22), (c - 11, top + 22)], 'G')
        s.rect(c - 10, top + 2, c - 9, top + 22, 'g')
        s.rect(c - 3, top, c + 3, top + 13, 'I')
        s.poly([(c + 3, top - 1), (c + 9, top - 1), (c + 10, top + 22), (c + 4, top + 22)], 'G')
        s.line(c + 3, top + 1, c + 4, top + 21, 'g')
        # ancien insigne des Veilleurs (losange) rayé, sur la poitrine
        for dy, w in ((0, 0), (1, 1), (2, 2), (3, 1), (4, 0)): s.rect(c + 6 - w, top + 3 + dy, c + 6 + w, top + 3 + dy, 'X')
        s.line(c + 4, top + 7, c + 8, top + 3, 'K')
        s.rect(c - 10, top + 13, c + 9, top + 14, 'O'); s.line(c - 10, top + 14, c + 9, top + 14, 'o')
        s.rect(c - 1, top + 13, c, top + 14, 'm')
        s.line(c + 7, top - 1, c - 8, top + 13, 'z', 1)                 # chaîne de l'ancre en travers
    return torse


def brann_ancre(s, hx, hy, ang=90, taille=1.0):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
    L = 13 * taille
    P = lambda d, k=0: (hx + ux * d + vx * k, hy + uy * d + vy * k)
    s.line(*P(-2), *P(0), 'z', 2)                                # anneau / chaîne
    s.line(*P(0), *P(L), 'Z', 3)                                 # verge
    s.line(*P(3, -4), *P(3, 4), 'Z', 2)                          # jas
    s.line(*P(L, 0), *P(L - 4, -6), 'Z', 2); s.line(*P(L, 0), *P(L - 4, 6), 'Z', 2)   # bras
    s.line(*P(L - 4, -6), *P(L - 6, -5), 'J', 2); s.line(*P(L - 4, 6), *P(L - 6, 5), 'J', 2)   # pattes
    s.line(*P(1), *P(L - 1), 'J')


def brann_cheveux(s, x, y, bouts):
    (a, b), (c, d) = bouts
    s.poly([(x - 2, y - 12), (x + 2, y - 10), (x, y + 2), (x - 4, y + 1)], 'R')       # cheveux longs sur la nuque
    s.line(x - 2, y - 10, x - 3, y + 1, 'Q')


def brann_col(s, cx, y):
    s.rect(cx - 6, y, cx + 6, y + 3, 'G'); s.line(cx - 6, y, cx + 6, y, 'l')


def planche(perso):
    K = charger()
    if perso == 'lysa':
        K.PAL.update(LYSA_PAL); K.HEAD[:] = LYSA_HEAD; K.HEAD_TOUCHE[:] = LYSA_HEAD[:8] + K.HEAD_TOUCHE[8:]
        K.torse = lysa_torse(K); K.cloche = lysa_couteau; K.foulard_pans = lysa_queue; K.foulard_col = lysa_col
    else:
        K.PAL.update(BRANN_PAL); K.HEAD[:] = BRANN_HEAD; K.HEAD_TOUCHE[:] = BRANN_HEAD[:8] + K.HEAD_TOUCHE[8:]
        K.torse = brann_torse(K); K.cloche = brann_ancre; K.foulard_pans = brann_cheveux; K.foulard_col = brann_col
        base = K.kairen
        def grand(u=(0, 0), **kw):      # Brann est plus grand : haut du corps remonté de 3 px (le manteau long couvre l'écart)
            return base(u=(u[0], u[1] - 3), **kw)
        K.kairen = grand
    F = K.images()
    sh = Image.new('RGBA', (K.T * len(F), K.T))
    for i, im in enumerate(F): sh.alpha_composite(im, (K.T * i, 0))
    return sh


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    for p in ('lysa', 'brann'):
        sh = planche(p); sh.save(os.path.join(out, p + '_sheet_64.png'))
        ap = Image.new('RGBA', sh.size, (24, 40, 52, 255)); ap.alpha_composite(sh)
        ap.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(os.path.join(out, p + '_apercu.png'))
    print('ok')
