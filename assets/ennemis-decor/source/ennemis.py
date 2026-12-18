"""Ennemis de la forêt d'Aetheria en pixel art (designs originaux).
Gobelin (48x48), gobelin à bouclier (48x48), golem de mousse (64x64), feu follet (32x32).
Tous regardent vers la DROITE (le jeu retourne l'image). Pieds en bas du cadre - 2 px.
Code couleur : ennemis = tons chauds (yeux orange), Kairo = bleu électrique."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

# ---------- palette ----------
SK, SKd, SKl = (112, 146, 66), (72, 100, 46), (156, 186, 92)      # peau gobelin
EYE, EYEc = (255, 156, 52), (255, 236, 170)                        # yeux orange
TU, TUd = (98, 62, 40), (64, 40, 28)                               # tunique cuir
HO, HOd, HOl = (128, 44, 52), (86, 28, 38), (166, 70, 70)          # capuche pourpre
BO, BOd = (232, 220, 186), (170, 156, 120)                         # os / dents
ME, MEd, MEl = (140, 150, 162), (86, 94, 108), (196, 206, 216)     # métal
WO, WOd, WOl = (138, 88, 46), (92, 56, 30), (170, 114, 62)         # bois bouclier
MO = (20, 10, 18)                                                  # bouche
RED = (255, 72, 64)
ST, STd, STl = (86, 100, 94), (56, 66, 64), (122, 138, 128)        # pierre golem
MS, MSd, MSl = (78, 150, 74), (48, 102, 54), (132, 198, 102)       # mousse
CR = (36, 42, 42)                                                  # fissures


# ======================= GOBELIN =======================
def gobelin(ph=0, bouclier=False, garde=False):
    """ph = 0..3 cycle de marche ; garde = bouclier levé (parade)."""
    s = Spr(48, 48)
    bob = [0, -1, 0, -1][ph]
    stride = [2, 0, -2, 0][ph]
    lift = [0, 1, 0, 1][ph]
    by = 46
    # --- jambes (arrière puis avant) ---
    for (lx, sgn) in ((21, -1), (26, 1)):
        fx_ = lx + stride * sgn
        top = 39 + bob
        s.line(lx, top, fx_, by - 2 - (lift if sgn > 0 else 0), SKd if sgn < 0 else SK, 2)
        fy = by - 1 - (lift if sgn > 0 else 0)
        s.rect(fx_ - 1, fy, fx_ + 3, fy + 1, TUd if sgn < 0 else TU)
    # --- bras arrière ---
    if not bouclier:
        s.line(19, 31 + bob, 16 + stride // 2, 36 + bob, SKd, 2)
    # --- corps / tunique ---
    y0 = 29 + bob
    s.poly([(19, y0), (29, y0), (31, y0 + 11), (17, y0 + 11)], TU)
    s.poly([(17, y0 + 6), (20, y0), (21, y0), (19, y0 + 11), (17, y0 + 11)], TUd)
    for i, x in enumerate(range(17, 32, 3)):  # bas déchiré
        s.px(x + 1, y0 + 12, TU if i % 2 else TUd)
    s.line(18, y0 + 6, 30, y0 + 6, BOd)  # corde
    s.px(27, y0 + 7, BOd); s.px(27, y0 + 8, BOd)
    s.px(24, y0 + 3, TUd); s.px(26, y0 + 2, TUd)  # coutures
    if bouclier:  # cotte : plaques métal
        s.rect(20, y0 + 1, 28, y0 + 4, MEd)
        for x in range(20, 29, 2):
            s.px(x, y0 + 1, ME)
    # --- tête ---
    hx, hy = 25, 22 + bob
    # oreilles longues (arrière plus sombre)
    s.poly([(hx - 5, hy - 2), (hx - 15, hy - 6), (hx - 13, hy - 4), (hx - 5, hy + 2)], SKd)
    s.px(hx - 13, hy - 5, SKl)
    s.poly([(hx + 3, hy - 4), (hx + 12, hy - 10), (hx + 10, hy - 6), (hx + 5, hy - 1)], SK)
    s.line(hx + 5, hy - 4, hx + 10, hy - 8, SKl)
    s.ell(hx, hy, 7, 6, SK)
    s.ell(hx - 2, hy + 2, 5, 4, SKd)
    s.ell(hx + 1, hy - 1, 5, 4, SK)
    s.px(hx + 3, hy - 3, SKl); s.px(hx + 4, hy - 3, SKl); s.px(hx + 2, hy - 4, SKl)
    # nez crochu
    s.poly([(hx + 6, hy - 1), (hx + 10, hy + 2), (hx + 9, hy + 3), (hx + 6, hy + 2)], SK)
    s.px(hx + 9, hy + 2, SKd)
    # yeux (lueur orange)
    for ex in (hx + 1, hx + 5):
        s.px(ex, hy - 1, EYE); s.px(ex + 1, hy - 1, EYEc); s.px(ex, hy, EYE); s.px(ex + 1, hy, EYE)
    s.line(hx, hy - 3, hx + 2, hy - 2, SKd); s.line(hx + 4, hy - 2, hx + 6, hy - 3, SKd)  # sourcils
    # bouche + crocs
    s.line(hx + 1, hy + 4, hx + 6, hy + 4, MO)
    s.px(hx + 2, hy + 3, BO); s.px(hx + 5, hy + 3, BO); s.px(hx + 6, hy + 5, BO)
    # couvre-chef
    if bouclier:  # casque cabossé avec pointe
        s.ell(hx, hy - 4, 7, 4, ME)
        s.rect(hx - 7, hy - 4, hx + 7, hy - 3, ME)
        s.rect(hx - 7, hy - 3, hx + 7, hy - 3, MEd)
        s.poly([(hx - 1, hy - 8), (hx, hy - 13), (hx + 1, hy - 8)], MEd)
        s.px(hx + 2, hy - 7, MEl); s.px(hx + 3, hy - 7, MEl); s.px(hx + 4, hy - 6, MEl)
        s.px(hx - 4, hy - 5, MEd); s.px(hx - 3, hy - 6, MEd)
    else:  # capuche pourpre à pointe tombante
        s.poly([(hx - 7, hy - 1), (hx - 6, hy - 6), (hx - 1, hy - 8), (hx + 5, hy - 7), (hx + 7, hy - 3), (hx + 7, hy - 2), (hx - 7, hy)], HO)
        s.poly([(hx - 6, hy - 6), (hx - 13, hy - 4 + bob), (hx - 14, hy + 1 + bob), (hx - 7, hy - 1)], HOd)
        s.line(hx - 1, hy - 7, hx + 4, hy - 6, HOl)
        s.line(hx - 7, hy - 1, hx + 7, hy - 2, HOd)
    # --- bras avant + arme ---
    if bouclier:
        sy = 27 if garde else 33
        sx = 33 if garde else 32
        s.line(28, 31 + bob, sx - 2, sy + bob, SK, 2)
        cy = sy + bob
        s.ell(sx, cy, 6, 8, WO)
        s.ell(sx - 1, cy + 1, 5, 7, WOd)
        s.ell(sx, cy, 5, 7, WO)
        for yy in range(cy - 7, cy + 8, 3):
            s.line(sx - 4, yy, sx + 4, yy, WOd)
        s.ell(sx, cy, 6, 8, None)
        # cerclage métal
        for yy in range(cy - 8, cy + 9):
            for xx in range(sx - 6, sx + 7):
                d = ((xx - sx) / 6.5) ** 2 + ((yy - cy) / 8.5) ** 2
                if 0.72 < d <= 1.0:
                    s.px(xx, yy, ME if yy < cy else MEd)
        s.rect(sx - 1, cy - 1, sx + 1, cy + 1, ME); s.px(sx - 1, cy - 1, MEl)
        # griffe peinte (orange)
        s.line(sx - 3, cy - 5, sx - 1, cy - 2, EYE); s.line(sx, cy - 6, sx + 1, cy - 3, EYE); s.line(sx + 3, cy - 5, sx + 3, cy - 2, EYE)
        # bout de lance derrière le bouclier
        if not garde:
            s.line(sx + 4, cy - 12, sx + 8, cy - 18, WOd)
            s.poly([(sx + 8, cy - 18), (sx + 11, cy - 22), (sx + 9, cy - 17)], ME)
    else:
        ax, ay = 32 - stride // 2, 35 + bob
        s.line(28, 31 + bob, ax, ay, SK, 2)
        # dague en os
        s.rect(ax, ay - 1, ax + 1, ay, TUd)
        s.line(ax + 1, ay - 2, ax + 6, ay - 7, BO, 2)
        s.px(ax + 7, ay - 8, BO); s.line(ax + 1, ay - 2, ax + 5, ay - 6, BOd)
    s.outline()
    return s.image()


# ======================= GOLEM DE MOUSSE =======================
def golem(etat='marche', ph=0):
    """etat : 'marche' (ph 0..3), 'prepare' (yeux rouges, bras levé), 'charge' (penché en avant)."""
    s = Spr(64, 64)
    by = 62
    bob = [0, -1, 0, -1][ph] if etat == 'marche' else (1 if etat == 'prepare' else 0)
    lean = 5 if etat == 'charge' else (-2 if etat == 'prepare' else 0)
    st = [2, 0, -2, 0][ph] if etat == 'marche' else (3 if etat == 'charge' else 0)
    eye = RED if etat == 'prepare' else EYE
    # jambes massives
    for lx, sg, c in ((22, -1, STd), (38, 1, ST)):
        x = lx + st * sg
        s.rect(x - 5, 50 + bob, x + 5, by, c)
        s.rect(x - 6, by - 2, x + 6, by, STd)
        s.px(x - 2, 54 + bob, CR); s.px(x - 1, 55 + bob, CR)
    # bras arrière
    s.poly([(14 + lean, 26 + bob), (8 + lean, 32 + bob), (8 + lean, 48 + bob), (15 + lean, 50 + bob), (17 + lean, 34 + bob)], STd)
    # torse = gros rocher
    L = lean
    body = [(16, 52), (12 + L, 34), (16 + L, 18), (28 + L, 10), (44 + L, 12), (52 + L, 24), (50 + L // 2, 52)]
    s.poly([(x, y + bob) for x, y in body], ST)
    # ombre bas-gauche
    s.poly([(x, y + bob) for x, y in [(16, 52), (12 + L, 34), (15 + L, 26), (20 + L, 40), (30, 52)]], STd)
    # reflets haut-droite
    s.line(30 + L, 13 + bob, 43 + L, 14 + bob, STl)
    s.line(44 + L, 15 + bob, 50 + L, 24 + bob, STl)
    # fissures
    for pts in (((24 + L, 30), (28 + L, 36), (25 + L, 42)), ((40 + L, 36), (44 + L, 42)), ((34 + L, 46), (37 + L, 50))):
        for (a, b) in zip(pts, pts[1:]):
            s.line(a[0], a[1] + bob, b[0], b[1] + bob, CR)
    # runes gravées (orange faible)
    s.px(36 + L, 39 + bob, (150, 90, 40)); s.px(37 + L, 40 + bob, (150, 90, 40)); s.px(36 + L, 41 + bob, (150, 90, 40))
    # visage : fente lumineuse
    fy = 25 + bob
    s.rect(33 + L, fy - 1, 46 + L, fy + 3, CR)
    s.rect(34 + L, fy, 45 + L, fy + 1, eye)
    s.rect(36 + L, fy, 38 + L, fy, EYEc if etat != 'prepare' else (255, 200, 190)); s.rect(42 + L, fy, 43 + L, fy, EYEc if etat != 'prepare' else (255, 200, 190))
    s.line(33 + L, fy - 3, 46 + L, fy - 3, STd)  # arcade
    # mousse sur le dessus
    moss = [(12 + L, 26), (16 + L, 17), (28 + L, 9), (44 + L, 11), (53 + L, 22), (48 + L, 20), (40 + L, 18), (30 + L, 17), (22 + L, 22), (16 + L, 30)]
    s.poly([(x, y + bob) for x, y in moss], MS)
    s.line(20 + L, 16 + bob, 40 + L, 11 + bob, MSl)
    s.line(17 + L, 19 + bob, 24 + L, 14 + bob, MSl)
    for x in (16, 22, 30, 38, 46):  # mousse qui pend
        h = 3 + (x * 7) % 4
        s.line(x + L, 20 + bob, x + L, 20 + bob + h - (2 if x > 36 else 0), MSd)
    s.px(26 + L, 9 + bob, MSl); s.px(34 + L, 8 + bob, MS); s.px(35 + L, 7 + bob, MSl)
    # petit champignon lumineux sur l'épaule (clin d'œil à la forêt)
    s.rect(21 + L, 13 + bob, 21 + L, 15 + bob, BO)
    s.poly([(18 + L, 13 + bob), (21 + L, 10 + bob), (24 + L, 13 + bob)], (98, 224, 255))
    # bras avant : pièce séparée avec son propre contour
    s.outline()
    A = Spr(64, 64)
    if etat == 'prepare':
        sx, sy = 50 + L, 34 + bob
        A.poly([(sx - 4, sy + 2), (sx, sy - 20), (sx + 7, sy - 19), (sx + 4, sy + 4)], ST)
        A.poly([(sx - 4, sy + 2), (sx, sy - 20), (sx + 2, sy - 20), (sx - 1, sy + 3)], STd)
        A.ell(sx + 4, sy - 24, 6, 5, ST); A.ell(sx + 3, sy - 23, 5, 4, STd); A.ell(sx + 5, sy - 25, 4, 3, ST)
        A.line(sx + 1, sy - 28, sx + 7, sy - 28, STl)
        A.line(sx + 4, sy - 16, sx + 3, sy - 4, STl)
    elif etat == 'charge':
        sx, sy = 46 + L, 36
        A.poly([(sx - 6, sy - 2), (sx + 8, sy), (sx + 8, sy + 8), (sx - 6, sy + 8)], ST)
        A.ell(sx + 11, sy + 4, 5, 6, ST); A.ell(sx + 10, sy + 5, 4, 5, STd); A.ell(sx + 12, sy + 3, 3, 4, ST)
        A.line(sx - 4, sy - 1, sx + 7, sy + 1, STl)
    else:
        sw = [1, 0, -1, 0][ph]
        sx, sy = 46 + L, 33 + bob
        A.poly([(sx - 5, sy), (sx + 3, sy - 1), (sx + 6 + sw, sy + 12), (sx - 1 + sw, sy + 14)], ST)
        A.poly([(sx - 5, sy), (sx - 2, sy), (sx + sw, sy + 14), (sx - 1 + sw, sy + 14)], STd)
        A.ell(sx + 3 + sw, sy + 16, 6, 5, ST); A.ell(sx + 2 + sw, sy + 17, 5, 4, STd); A.ell(sx + 4 + sw, sy + 15, 4, 3, ST)
        A.line(sx + 1, sy, sx + 4 + sw, sy + 10, STl)
        A.line(sx - 1 + sw, sy + 5, sx + sw, sy + 9, MSd)
        A.px(sx + 3, sy - 1, MS); A.px(sx + 2, sy - 1, MSl); A.px(sx + 1, sy, MS)
    A.outline()
    from px import paste
    paste(s, A)
    return s.image()


# ======================= FEU FOLLET =======================
def feu_follet(ph=0):
    s = Spr(32, 32)
    import math
    t = ph * math.pi / 2
    DK, MG, MGl = (34, 14, 46), (196, 64, 170), (255, 120, 220)
    for i in range(3):
        s.ell(16 + math.sin(t + i * 2) * 2, 13 + math.cos(t * 1.3 + i * 2) * 2, 7 - i, 7 - i, DK)
    tail = [(11, 16), (16, 26 + int(math.sin(t * 2) * 2)), (19, 28 + int(math.sin(t * 2 + 1) * 2)), (21, 16)]
    s.poly(tail, DK)
    s.ell(15, 12, 3, 3, (64, 26, 80))
    s.outline(MG)
    # flammèches magenta en haut
    for k, x in enumerate((12, 16, 20)):
        h = 3 + (k + ph) % 3
        s.line(x, 6, x, 6 - h, MGl if k == 1 else MG, 1, fx=True)
    # yeux orange
    s.rect(12, 12, 14, 13, EYE); s.rect(18, 12, 20, 13, EYE)
    s.px(13, 12, EYEc); s.px(19, 12, EYEc)
    return s.image()


def feuilles():
    """Renvoie {nom: (image feuille, taille, liste des noms d'images)}."""
    G = [gobelin(i) for i in range(4)]
    B = [gobelin(i, bouclier=True) for i in range(4)] + [gobelin(0, bouclier=True, garde=True)]
    Go = [golem('marche', i) for i in range(4)] + [golem('prepare'), golem('charge')]
    F = [chauve_souris(i) for i in range(4)]
    def sheet(ims, t):
        sh = Image.new('RGBA', (t * len(ims), t), (0, 0, 0, 0))
        for i, im in enumerate(ims):
            sh.alpha_composite(im, (t * i, 0))
        return sh
    return {
        'gobelin': (sheet(G, 48), 48, ['marche 1', 'marche 2', 'marche 3', 'marche 4']),
        'gobelin_bouclier': (sheet(B, 48), 48, ['marche 1', 'marche 2', 'marche 3', 'marche 4', 'parade']),
        'golem': (sheet(Go, 64), 64, ['marche 1', 'marche 2', 'marche 3', 'marche 4', 'prépare', 'charge']),
        'chauve_souris': (sheet(F, 48), 48, ['ailes hautes', 'milieu', 'ailes basses', 'milieu']),
    }




# ======================= CHAUVE-SOURIS GÉANTE (remplace le feu follet) =======================
def chauve_souris(ph=0):
    """ph 0..3 : ailes hautes, milieu, basses, milieu. Vue de face (symétrique)."""
    s = Spr(48, 48)
    FU, FUd, FUl = (78, 50, 74), (50, 30, 50), (112, 76, 104)       # fourrure
    MB, MBd, MBl = (92, 40, 84), (60, 24, 58), (150, 70, 132)        # membrane
    BN = (36, 18, 36)                                                # os des ailes
    by = [0, 1, 2, 1][ph]
    cx, cy = 24, 24 + by
    W = [  # poignet, bouts des 3 doigts (aile gauche ; l'aile droite est le miroir)
        ((12, cy - 13), [(4, 1), (2, 12), (9, cy + 1)]),
        ((10, cy - 6), [(1, cy - 11), (1, cy + 2), (9, cy + 7)]),
        ((12, cy - 1), [(2, cy + 9), (7, cy + 15), (14, cy + 11)]),
        ((10, cy - 6), [(1, cy - 11), (1, cy + 2), (9, cy + 7)]),
    ][ph]
    for side in (-1, 1):
        X = lambda x: cx + side * (cx - x)
        S, B = (19, cy - 4), (19, cy + 5)
        wr, F = W
        def creux(p, q, k=.38):  # point de feston tiré vers le poignet
            mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            return (mx + (wr[0] - mx) * k, my + (wr[1] - my) * k)
        pts = [S, wr, F[0], creux(F[0], F[1]), F[1], creux(F[1], F[2]), F[2], creux(F[2], B, .3), B]
        s.poly([(X(x), y) for x, y in pts], MB)
        s.poly([(X(x), y) for x, y in [S, wr, creux(F[2], B, .3), B]], MBd)
        for f in F:
            s.line(X(wr[0]), wr[1], X(f[0]), f[1], BN)
        s.line(X(S[0]), S[1], X(wr[0]), wr[1], FUd, 2)
        s.line(X(wr[0]), wr[1] - 1, X(F[0][0]), F[0][1], MBl)
        s.px(X(wr[0]), wr[1] - 2, BO)  # griffe du pouce
    # corps
    s.ell(cx, cy + 2, 6, 7, FU)
    s.ell(cx - 1, cy + 4, 4, 4, FUd)
    s.ell(cx + 1, cy + 1, 4, 4, FU)
    for x in (cx - 3, cx, cx + 3): s.px(x, cy + 1, FUl)
    # pattes griffues
    s.line(cx - 2, cy + 9, cx - 3, cy + 11, FUd); s.line(cx + 2, cy + 9, cx + 3, cy + 11, FUd)
    s.px(cx - 4, cy + 12, BO); s.px(cx + 4, cy + 12, BO)
    # tête + oreilles
    hy = cy - 7
    s.poly([(cx - 5, hy), (cx - 7, hy - 9), (cx - 2, hy - 3)], FU)
    s.poly([(cx + 5, hy), (cx + 7, hy - 9), (cx + 2, hy - 3)], FU)
    s.px(cx - 5, hy - 4, MBl); s.px(cx + 5, hy - 4, MBl); s.px(cx - 5, hy - 3, MBl); s.px(cx + 5, hy - 3, MBl)
    s.ell(cx, hy + 1, 5, 4, FU)
    s.line(cx - 3, hy - 2, cx + 3, hy - 2, FUl)
    # yeux orange + museau + crocs
    s.rect(cx - 3, hy, cx - 2, hy + 1, EYE); s.px(cx - 3, hy, EYEc)
    s.rect(cx + 2, hy, cx + 3, hy + 1, EYE); s.px(cx + 2, hy, EYEc)
    s.rect(cx - 1, hy + 2, cx + 1, hy + 2, FUd)
    s.line(cx - 2, hy + 4, cx + 2, hy + 4, MO)
    s.px(cx - 2, hy + 5, BO); s.px(cx + 2, hy + 5, BO)
    s.outline()
    return s.image()


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, (sh, t, _) in feuilles().items():
        sh.save(f'{out}/{n}_{t}.png')
