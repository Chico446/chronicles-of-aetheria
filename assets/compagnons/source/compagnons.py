"""Lysa Venn et Brann Olt jouables : sprites pixel art (cellule 64 x 64, mêmes 13 poses que Kaïren), dessinés par code.
Recalés le 27/12 sur leurs fiches validées (Projet vidéo/00_SERIE/REF_VALIDEES/lysa et /brann).
Couteau de Lysa : script S1E10. Insigne des Veilleurs de Brann = LOSANGE (canon), rayé.
On réutilise le squelette et les poses de Kaïren (assets/kairen/source/kairen.py) en remplaçant
palette, tête, torse et arme. Usage : python3 compagnons.py <dossier de sortie> -> planches + aperçus ×4"""
import sys, os, math, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'kairen', 'source'))
from PIL import Image


def charger():
    import kairen as K
    return importlib.reload(K)


# ---------------- Lysa (REF_VALIDEES/lysa/lysa_ref_v1.png, vue le 27/12) ----------------
# cheveux courts gris argent, lunettes d'aviateur relevées sur le front, veste en jean bleu aux manches
# retroussées, gilet sombre sur chemise crème, harnais et ceinture de cuir, tube à cartes dans le dos
# (cuir brun, embouts laiton), boussole pendue à la ceinture, pantalon sombre, bottines lacées brunes.
LYSA_PAL = {
    'H': (186, 196, 210), 'h': (124, 134, 152), 'L': (230, 234, 242),  # cheveux gris argent
    'A': (124, 146, 170),                                              # yeux gris-bleu
    'S': (238, 202, 180), 's': (196, 152, 130),                        # peau claire
    'G': (72, 104, 142), 'g': (46, 68, 98), 'l': (122, 150, 182),      # veste en jean
    'I': (232, 224, 204), 'i': (184, 174, 152),                        # chemise crème
    'T': (58, 58, 52), 't': (38, 38, 34),                              # gilet sombre
    'P': (50, 54, 66), 'p': (32, 34, 44), 'q': (78, 82, 96),           # pantalon sombre
    'B': (118, 80, 50), 'b': (76, 50, 32),                             # bottines
    'D': (238, 202, 180),                                              # mains nues
    'V': (176, 136, 62), 'U': (96, 70, 40), 'C': (120, 150, 150),      # lunettes : laiton, sangle, verre
    'Z': (176, 186, 196), 'z': (110, 118, 128),                        # lame du couteau
}
LYSA_HEAD = [
    "....hHHHHHh.....",
    "..hHHHLHHHHHh...",
    ".hHVVVVUVVVVH...",
    ".hHVCCVUVCCVHh..",
    "hHHVVVVHVVVVHH..",
    "hHHHHHLHHHHHHHh.",
    "hHHHHSHHSHHHSHh.",
    "hHHHSSSSSSSSSH..",
    "hHHSSSSSSSSSSS..",
    "hHHSSSWASSSWAS..",
    "hHhSSSWESSSWES..",
    ".hHsSSSSSSSSSs..",
    ".hh.sSSSSSSKSs..",
    "..h..ssSSSSSs...",
    ".....ssssss.....",
]
LYSA_TOUCHE = LYSA_HEAD[:9] + [
    "hHHSSSKKSSKKSS..",
    "hHhSSSSSSSSSSS..",
    ".hHsSSSSSSSSSs..",
    ".hh.sSSSSKKKSs..",
    "..h..ssSSKKSs...",
    ".....ssssss.....",
]


def lysa_torse(K):
    def torse(s, cx, top, lean=0):
        c = cx + lean
        s.poly([(c - 8, top), (c - 3, top), (c - 3, top + 14), (c - 8, top + 14)], 'G')        # veste (dos)
        s.rect(c - 8, top + 2, c - 7, top + 14, 'g')
        s.rect(c - 3, top, c + 3, top + 2, 'I')                                               # col de chemise
        s.rect(c - 3, top + 3, c + 3, top + 12, 'T'); s.rect(c - 3, top + 3, c - 2, top + 12, 't')   # gilet
        s.px(c, top + 5, 'q'); s.px(c, top + 8, 'q')
        s.poly([(c + 3, top), (c + 7, top), (c + 7, top + 14), (c + 4, top + 14)], 'G')       # veste (devant)
        s.line(c + 3, top + 1, c + 4, top + 13, 'g'); s.rect(c + 5, top + 4, c + 6, top + 5, 'l')   # poche
        s.line(c + 5, top, c - 6, top + 12, 'O', 2)                                          # sangle du tube
        s.rect(c - 8, top + 12, c + 7, top + 13, 'O'); s.line(c - 8, top + 13, c + 7, top + 13, 'o')
        s.rect(c - 1, top + 12, c, top + 13, 'V')                                            # boucle
        s.rect(c - 10, top + 12, c - 6, top + 17, 'O'); s.rect(c - 10, top + 12, c - 6, top + 12, 'o')   # sacoche
        s.line(c + 4, top + 14, c + 4, top + 15, 'U')                                        # boussole pendue
        s.rect(c + 3, top + 16, c + 5, top + 18, 'V'); s.px(c + 4, top + 17, 'I')
    return torse


def lysa_bras(s, ep, co, ma, gant=True):
    s.line(ep[0], ep[1], co[0], co[1], 'G', 3)
    s.rect(co[0] - 1, co[1] - 1, co[0] + 1, co[1] + 1, 'l')                                 # manche retroussée
    s.line(co[0], co[1], ma[0], ma[1], 'S', 2)
    s.rect(ma[0] - 1, ma[1] - 1, ma[0] + 1, ma[1] + 1, 'S')


def lysa_jambe(s, ha, ge, pi, pointe=2):
    s.line(ha[0], ha[1], ge[0], ge[1], 'P', 4)
    s.line(ge[0], ge[1], pi[0], pi[1] - 5, 'P', 3)
    s.rect(ge[0] - 1, ge[1] - 1, ge[0] + 1, ge[1] + 1, 'p')                                 # pièce au genou
    s.rect(pi[0] - 2, pi[1] - 6, pi[0] + 2, pi[1], 'B')                                     # bottine lacée
    s.rect(pi[0] + 2, pi[1] - 2, pi[0] + 2 + pointe, pi[1], 'B')
    s.line(pi[0] - 2, pi[1], pi[0] + 2 + pointe, pi[1], 'b')
    s.px(pi[0], pi[1] - 5, 'b'); s.px(pi[0], pi[1] - 3, 'b')


def lysa_couteau(s, hx, hy, ang=90, taille=1.0):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a)
    P = lambda d: (hx + ux * d, hy + uy * d)
    s.line(*P(-1), *P(2), 'o', 2)                       # manche
    s.line(*P(2), *P(8 * taille), 'Z', 2)               # lame
    s.line(*P(3), *P(8 * taille), 'z')


def lysa_tube(s, x, y, bouts):
    # tube à cartes en cuir porté dans le dos (dessiné derrière tout le reste), embouts laiton
    s.line(x - 6, y - 6, x - 3, y + 14, 'O', 3); s.line(x - 7, y - 5, x - 4, y + 14, 'o')
    s.line(x - 7, y - 7, x - 4, y - 7, 'V', 2); s.line(x - 4, y + 14, x - 1, y + 14, 'V', 2)


def lysa_col(s, cx, y):
    s.rect(cx - 5, y + 1, cx + 5, y + 3, 'G'); s.line(cx - 5, y + 1, cx + 5, y + 1, 'l')    # capuche rabattue


# ---------------- Brann (REF_VALIDEES/brann/brann_ref_v1.png, vue le 27/12) ----------------
# grand, cheveux longs sombres avec une mèche grise, barbe, long manteau bleu nuit, plastron d'acier,
# ancien insigne des Veilleurs (losange doré, rayé) sur la poitrine, ceinture de cuir et chaîne,
# ancre au bout de la chaîne, gants et brassards de cuir brun, bottes brunes.
BRANN_PAL = {
    'H': (46, 38, 36), 'h': (26, 20, 20), 'L': (160, 160, 164),       # cheveux sombres, mèche grise
    'S': (214, 160, 122), 's': (166, 114, 84),
    'A': (98, 84, 70), 'J': (58, 44, 38),                              # yeux bruns, barbe
    'G': (40, 52, 88), 'g': (24, 32, 58), 'l': (74, 92, 140),         # manteau bleu nuit
    'I': (118, 124, 134), 'i': (80, 86, 96),                           # plastron d'acier
    'P': (48, 44, 46), 'p': (30, 26, 30), 'q': (76, 70, 76),
    'B': (82, 60, 44), 'b': (50, 36, 26),                              # bottes
    'D': (96, 68, 46),                                                 # gants de cuir
    'X': (204, 168, 86),                                               # insigne losange (doré)
    'Z': (128, 136, 146), 'z': (78, 84, 94), 'C': (170, 178, 186),     # ancre et chaîne
}
BRANN_HEAD = [
    "..hhHHHHHHHh....",
    ".hHHHHHHLHHHH...",
    "hHHHHHHHLLHHHH..",
    "hHHHHHHHHLLHHHH.",
    "hHHHHHHHHHLLHHH.",
    "hHHHHHSHHHSLHH..",
    "hHHHHSSSSSSSSS..",
    "hHHHSKKKSSKKKS..",
    "hHHSSSWASSSWAS..",
    "hhHSSSWESSSWES..",
    "hhHJSSSSSSSSSJ..",
    "hhhJJSSSSSSSJJ..",
    "hhhJJJJKKKKJJJ..",
    "hh..JJJJJJJJJ...",
    "h....JJJJJJ.....",
]
BRANN_TOUCHE = BRANN_HEAD[:8] + [
    "hHHSSKSSSSSKSS..",
    "hhHSSSKKSSKKSS..",
    "hhHJSSSSSSSSSJ..",
    "hhhJJSSSSSSSJJ..",
    "hhhJJJKKKKKKJJ..",
    "hh..JJJJJJJJJ...",
    "h....JJJJJJ.....",
]


def brann_torse(K):
    def torse(s, cx, top, lean=0):
        c = cx + lean
        s.poly([(c - 10, top - 1), (c - 3, top - 1), (c - 3, top + 22), (c - 11, top + 22)], 'G')   # manteau long
        s.rect(c - 10, top + 2, c - 9, top + 22, 'g')
        s.rect(c - 3, top, c + 3, top + 13, 'I'); s.rect(c - 3, top + 1, c - 2, top + 13, 'i')    # plastron d'acier
        s.line(c - 3, top + 6, c + 3, top + 6, 'i'); s.line(c - 3, top + 10, c + 3, top + 10, 'i')
        s.poly([(c + 3, top - 1), (c + 9, top - 1), (c + 10, top + 22), (c + 4, top + 22)], 'G')
        s.line(c + 3, top + 1, c + 4, top + 21, 'g'); s.line(c + 4, top - 1, c + 7, top + 3, 'l')   # revers
        # ancien insigne des Veilleurs : losange doré, rayé
        for dy, w in ((0, 0), (1, 1), (2, 2), (3, 1), (4, 0)): s.rect(c + 6 - w, top + 4 + dy, c + 6 + w, top + 4 + dy, 'X')
        s.line(c + 4, top + 8, c + 8, top + 4, 'K')
        s.rect(c - 10, top + 13, c + 9, top + 14, 'O'); s.line(c - 10, top + 14, c + 9, top + 14, 'o')   # ceinture
        s.rect(c - 1, top + 13, c + 1, top + 14, 'C')
        for i in range(-9, 9, 2): s.px(c + i, top + 15 + (1 if -4 < i < 4 else 0), 'z')               # chaîne en travers
    return torse


def brann_bras(s, ep, co, ma, gant=True):
    s.line(ep[0], ep[1], co[0], co[1], 'G', 4)
    s.line(co[0], co[1], ma[0], ma[1], 'O', 3)                                               # brassard de cuir
    s.rect(ma[0] - 1, ma[1] - 1, ma[0] + 1, ma[1] + 1, 'D')


def brann_jambe(s, ha, ge, pi, pointe=2):
    s.line(ha[0], ha[1], ge[0], ge[1], 'P', 4)
    s.line(ge[0], ge[1], pi[0], pi[1] - 6, 'P', 3)
    s.rect(pi[0] - 2, pi[1] - 7, pi[0] + 2, pi[1], 'B'); s.line(pi[0] - 2, pi[1] - 7, pi[0] + 2, pi[1] - 7, 'b')
    s.rect(pi[0] + 2, pi[1] - 2, pi[0] + 2 + pointe, pi[1], 'B')
    s.line(pi[0] - 2, pi[1], pi[0] + 2 + pointe, pi[1], 'b')


def brann_ancre(s, hx, hy, ang=90, taille=1.0):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
    L = 13 * taille
    P = lambda d, k=0: (hx + ux * d + vx * k, hy + uy * d + vy * k)
    s.line(*P(-2), *P(0), 'z', 2)                                # anneau / chaîne
    s.line(*P(0), *P(L), 'Z', 3)                                 # verge
    s.line(*P(3, -4), *P(3, 4), 'Z', 2)                          # jas
    s.line(*P(L, 0), *P(L - 4, -6), 'Z', 2); s.line(*P(L, 0), *P(L - 4, 6), 'Z', 2)   # bras
    s.line(*P(L - 4, -6), *P(L - 6, -5), 'C', 2); s.line(*P(L - 4, 6), *P(L - 6, 5), 'C', 2)   # pattes
    s.line(*P(1), *P(L - 1), 'C')


def brann_cheveux(s, x, y, bouts):
    s.poly([(x - 2, y - 12), (x + 2, y - 10), (x + 1, y + 4), (x - 4, y + 3)], 'H')        # cheveux longs dans le dos
    s.line(x - 2, y - 10, x - 3, y + 3, 'h')


def brann_col(s, cx, y):
    s.rect(cx - 6, y + 1, cx + 6, y + 3, 'G'); s.line(cx - 6, y + 1, cx + 6, y + 1, 'l')


def planche(perso):
    K = charger()
    if perso == 'lysa':
        K.PAL.update(LYSA_PAL); K.HEAD[:] = LYSA_HEAD; K.HEAD_TOUCHE[:] = LYSA_TOUCHE
        K.torse = lysa_torse(K); K.cloche = lysa_couteau; K.foulard_pans = lysa_tube; K.foulard_col = lysa_col
        K.bras = lysa_bras; K.jambe = lysa_jambe
    else:
        K.PAL.update(BRANN_PAL); K.HEAD[:] = BRANN_HEAD; K.HEAD_TOUCHE[:] = BRANN_TOUCHE
        K.torse = brann_torse(K); K.cloche = brann_ancre; K.foulard_pans = brann_cheveux; K.foulard_col = brann_col
        K.bras = brann_bras; K.jambe = brann_jambe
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
