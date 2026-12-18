"""Ennemis des Îles Célestes (niveau 2), pixel art, designs originaux.
Piaf-tempête (48), Nuageon (48), Gargouille céleste (48) + rafale (16), Bélier des cimes (64).
Regardent vers la DROITE ; pieds en bas du cadre - 2 px. Yeux orange = ennemi (code commun du jeu)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)
# piaf-tempête : plumage ardoise, ventre crème, crête et bec jaune d'orage
PL, PLd, PLl = (84, 96, 138), (56, 62, 100), (128, 142, 186)
VE = (236, 222, 196)
JA, JAd = (255, 196, 60), (200, 130, 30)
# nuageon : nuage gris d'orage
NU, NUd, NUl = (150, 156, 184), (100, 104, 136), (206, 210, 232)
ECL, ECLc = (255, 226, 90), (255, 255, 220)
# gargouille : pierre blanche + or
PI, PId, PIl = (200, 194, 180), (140, 134, 124), (236, 232, 220)
OR, ORd = (230, 180, 70), (160, 112, 40)
VENT, VENTc = (170, 230, 255), (240, 252, 255)
# bélier : laine nuage, cornes dorées, sabots sombres
LA, LAd, LAl = (232, 228, 236), (176, 172, 192), (255, 255, 255)
FA, FAd = (110, 84, 76), (74, 54, 50)
CO, COd, COl = (214, 164, 70), (150, 104, 40), (246, 214, 130)
SA = (50, 40, 44)


# ======================= PIAF-TEMPÊTE =======================
def piaf(ph=0, pique=False):
    """Vol : ph 0..3 (battements). Piqué : ailes repliées, corps incliné vers le bas."""
    s = Spr(48, 48)
    cx, cy = 22, 24 + [0, -1, 0, 1][ph]
    if pique:
        # corps en flèche vers le bas-droite
        s.poly([(10, 12), (20, 16), (32, 30), (36, 36), (28, 34), (14, 22)], PL)
        s.poly([(16, 20), (30, 32), (26, 34), (14, 24)], VE)
        s.poly([(10, 12), (4, 6), (8, 14)], PLd); s.poly([(8, 10), (2, 12), (9, 15)], PLd)   # queue
        s.poly([(14, 14), (26, 18), (30, 26), (18, 20)], PLd)                               # aile repliée
        s.line(16, 15, 27, 20, PLl)
        s.poly([(34, 34), (41, 41), (36, 37)], JA); s.px(38, 38, JAd)                        # bec
        s.px(31, 30, EYE); s.px(32, 30, EYEc); s.px(31, 31, EYE)
        s.poly([(26, 26), (30, 22), (33, 25), (30, 27)], JA)                                 # crête
        for k in range(3): s.line(6 - k * 2, 18 + k * 4, 12 - k * 2, 22 + k * 4, VENTc, 1, fx=True)
    else:
        up = [-10, -3, 6, -3][ph]
        # aile arrière
        s.poly([(cx - 2, cy - 2), (cx - 10, cy + up - 4), (cx - 16, cy + up - 2), (cx - 6, cy + 3)], PLd)
        # corps
        s.ell(cx, cy + 2, 9, 7, PL)
        s.ell(cx + 1, cy + 4, 6, 4, VE)
        # queue en éventail
        s.poly([(cx - 8, cy + 2), (cx - 17, cy - 1), (cx - 18, cy + 4), (cx - 16, cy + 8), (cx - 7, cy + 6)], PLd)
        s.line(cx - 16, cy + 1, cx - 9, cy + 3, PL)
        # tête
        s.ell(cx + 8, cy - 4, 6, 5, PL)
        s.poly([(cx + 4, cy - 8), (cx + 6, cy - 15), (cx + 8, cy - 9), (cx + 10, cy - 14), (cx + 11, cy - 8)], JA)   # crête en éclair
        s.px(cx + 8, cy - 12, ECLc)
        s.poly([(cx + 13, cy - 4), (cx + 20, cy - 2), (cx + 13, cy)], JA); s.line(cx + 14, cy - 1, cx + 19, cy - 2, JAd)
        s.px(cx + 9, cy - 5, EYE); s.px(cx + 10, cy - 5, EYEc); s.px(cx + 9, cy - 4, EYE); s.px(cx + 10, cy - 4, EYE)
        s.line(cx + 8, cy - 7, cx + 11, cy - 6, PLd)
        # pattes griffues
        s.line(cx - 1, cy + 9, cx - 2, cy + 12, JAd); s.line(cx + 3, cy + 9, cx + 3, cy + 12, JAd)
        # aile avant
        s.poly([(cx - 3, cy), (cx + 2, cy + up - 6), (cx - 6, cy + up - 12), (cx - 14, cy + up - 8), (cx - 8, cy + 4)], PL)
        s.line(cx - 12, cy + up - 8, cx - 3, cy, PLl)
        for k in range(3): s.px(cx - 12 + k * 3, cy + up - 7 + k * 2, PLd)
    s.outline()
    return s.image()


# ======================= NUAGEON =======================
def nuageon(ph=0, charge=False):
    """Petit nuage d'orage qui patrouille. Chargé : éclairs, yeux rouges (ne pas toucher)."""
    s = Spr(48, 48)
    b = [0, -1, 0, 1][ph]; base = 40 + b
    c0, cd = (NUd, (70, 72, 104)) if charge else (NU, NUd)
    for (x, y, r) in ((15, base - 10, 8), (24, base - 15, 10), (33, base - 10, 8), (24, base - 6, 11)):
        s.ell(x, y, r, r - 1, c0)
    s.rect(9, base - 7, 39, base - 2, c0)
    for (x, y, r) in ((14, base - 13, 3), (23, base - 20, 4), (33, base - 14, 3)):
        s.ell(x, y, r, r - 1, NUl if not charge else NU)
    s.line(10, base - 1, 38, base - 1, cd)
    eye = RED if charge else EYE
    for ex in (25, 31):
        s.rect(ex, base - 12, ex + 1, base - 10, eye); s.px(ex + 1, base - 12, EYEc)
    s.line(24, base - 14, 27, base - 13, cd); s.line(30, base - 13, 33, base - 14, cd)
    s.line(26, base - 7, 30, base - 7, (40, 30, 50))
    if charge:
        s.px(27, base - 6, (240, 240, 240))
    s.outline()
    if charge:   # éclairs autour (couche lumineuse)
        for pts in ([(8, base - 18), (4, base - 12), (8, base - 11), (3, base - 4)],
                    [(40, base - 20), (44, base - 14), (40, base - 13), (45, base - 6)],
                    [(20, base), (18, base + 4), (22, base + 4), (19, base + 7)]):
            for a, c in zip(pts, pts[1:]): s.line(*a, *c, ECL if ph % 2 else ECLc, 1, fx=True)
    else:
        for k in range(3): s.px(14 + k * 9, base + 2 + (ph + k) % 2 * 2, VENTc, fx=True)   # gouttes
    return s.image()


# ======================= GARGOUILLE CÉLESTE =======================
def gargouille(etat='statue'):
    """statue (endormie, grise) / eveil (yeux allumés, ailes ouvertes) / souffle (gueule ouverte)."""
    s = Spr(48, 48)
    vive = etat != 'statue'
    c0, cd, cl = (PI, PId, PIl) if vive else ((170, 166, 156), (120, 116, 110), (200, 196, 186))
    by = 46
    # socle
    s.rect(10, by - 4, 36, by, cd); s.rect(10, by - 4, 36, by - 4, cl); s.rect(12, by - 6, 34, by - 5, c0)
    s.line(16, by - 2, 30, by - 2, OR if vive else cd)
    # ailes
    if vive:
        s.poly([(18, 22), (4, 8), (8, 20), (2, 22), (10, 28), (18, 30)], cd)
        s.line(4, 8, 16, 24, cl); s.line(8, 20, 16, 27, cl)
    else:
        s.poly([(18, 22), (12, 14), (12, 30), (18, 32)], cd)
    # corps accroupi
    s.ell(22, 32, 9, 9, c0); s.ell(20, 35, 6, 5, cd)
    s.rect(14, 37, 30, by - 7, c0)
    s.rect(26, 36, 30, by - 7, cd); s.rect(14, by - 8, 18, by - 7, cd)   # pattes
    for x in (26, 28, 30): s.px(x, by - 7, cl)
    # tête
    hx, hy = 29, 22
    s.ell(hx, hy, 7, 6, c0)
    s.poly([(hx - 5, hy - 4), (hx - 9, hy - 12), (hx - 2, hy - 6)], cd)   # cornes
    s.poly([(hx + 1, hy - 5), (hx + 1, hy - 13), (hx + 5, hy - 5)], c0)
    s.px(hx + 1, hy - 12, OR if vive else cl)
    if etat == 'souffle':
        s.poly([(hx + 4, hy - 1), (hx + 13, hy - 3), (hx + 13, hy + 1), (hx + 6, hy + 1)], c0)
        s.poly([(hx + 4, hy + 2), (hx + 12, hy + 3), (hx + 11, hy + 6), (hx + 4, hy + 5)], cd)
        s.rect(hx + 6, hy + 1, hx + 12, hy + 2, (40, 30, 50))
        s.px(hx + 8, hy, (250, 250, 250)); s.px(hx + 10, hy + 3, (250, 250, 250))
    else:
        s.poly([(hx + 4, hy - 1), (hx + 12, hy + 1), (hx + 11, hy + 4), (hx + 4, hy + 4)], c0)
        s.line(hx + 6, hy + 3, hx + 11, hy + 3, cd)
    if vive:
        s.px(hx + 2, hy - 2, EYE); s.px(hx + 3, hy - 2, EYEc); s.px(hx + 2, hy - 1, EYE); s.px(hx + 3, hy - 1, EYE)
    else:
        s.line(hx + 2, hy - 1, hx + 4, hy - 1, cd)
    # fissures dorées
    s.line(18, 28, 21, 34, OR if vive else cd); s.px(22, 35, OR if vive else cd)
    s.outline()
    if etat == 'souffle':
        for k in range(3): s.line(hx + 14, hy - 3 + k * 3, hx + 18, hy - 4 + k * 3, VENTc, 1, fx=True)
    return s.image()


def rafale(ph=0):
    """Projectile 16 x 16 : boule de vent qui tourne."""
    s = Spr(16, 16)
    for k in range(10):
        a = k / 10 * 6.283 + ph * 0.8; r = 3 + k * 0.45
        s.px(8 + math.cos(a) * r, 8 + math.sin(a) * r, VENT if k < 6 else VENTc)
    s.ell(8, 8, 2, 2, VENTc); s.px(8, 8, (255, 255, 255))
    return s.image()


# ======================= BÉLIER DES CIMES =======================
def belier(etat='marche', ph=0):
    """etat : marche (ph 0..3), prepare (gratte le sol, yeux rouges), charge (tête baissée)."""
    s = Spr(64, 64)
    by = 62
    bob = [0, -1, 0, -1][ph] if etat == 'marche' else 0
    st = [2, 0, -2, 0][ph] if etat == 'marche' else 0
    lean = 4 if etat == 'charge' else 0
    # pattes
    for lx, sg, c in ((18, -1, FAd), (24, 1, FA), (38, -1, FAd), (44, 1, FA)):
        x = lx + st * sg + (lean if lx > 30 else 0)
        if etat == 'prepare' and lx == 44: s.line(x, 50, x + 3, by - 3, c, 3); s.rect(x + 2, by - 3, x + 5, by - 1, SA); continue
        s.rect(x - 1, 50 + bob, x + 2, by - 2, c); s.rect(x - 2, by - 2, x + 2, by, SA)
    # corps laineux
    for (x, y, r) in ((18, 42, 10), (28, 38, 11), (38, 39, 10), (44, 44, 8), (24, 47, 9), (36, 47, 9)):
        s.ell(x + (lean // 2), y + bob, r, r - 1, LA)
    for (x, y) in ((18, 36), (26, 32), (36, 33), (14, 44), (30, 44), (42, 40)):
        s.ell(x + lean // 2, y + bob, 3, 2, LAl)
    for (x, y) in ((20, 50), (32, 51), (40, 50)):
        s.ell(x + lean // 2, y + bob, 3, 2, LAd)
    s.ell(8, 40 + bob, 3, 3, LA)   # queue
    # tête
    hx, hy = 50 + lean, (36 if etat != 'charge' else 44) + bob
    s.poly([(hx - 5, hy - 5), (hx + 4, hy - 5), (hx + 9, hy + 4), (hx + 6, hy + 8), (hx - 2, hy + 6)], FA)
    s.line(hx + 3, hy + 6, hx + 8, hy + 5, FAd)
    s.px(hx + 7, hy + 3, SA)  # naseau
    eye = RED if etat in ('prepare', 'charge') else EYE
    s.px(hx + 2, hy - 1, eye); s.px(hx + 3, hy - 1, EYEc); s.px(hx + 2, hy, eye)
    s.ell(hx - 3, hy - 6, 5, 3, LA); s.ell(hx - 2, hy - 7, 2, 1, LAl)   # toupet
    # cornes enroulées dorées
    for k in range(14):
        a = -1.4 + k * 0.42; r = 7 - k * 0.32
        x = hx - 3 + math.cos(a) * r - 2; y = hy - 1 + math.sin(a) * r
        s.px(x, y, CO); s.px(x + 1, y, COd if k > 8 else CO); s.px(x, y - 1, COl if k < 6 else CO)
    s.outline()
    if etat == 'charge':
        for k in range(4): s.line(2, 34 + k * 6, 10, 34 + k * 6, VENTc, 1, fx=True)
    if etat == 'prepare':
        for k in range(3): s.px(48 + k * 3, by - 1 - k, (200, 190, 170), fx=True)
    return s.image()


def feuilles():
    """Feuilles d'animation (une ligne par ennemi) : (image, taille, noms des images)."""
    def ligne(ims, t):
        sh = Image.new('RGBA', (t * len(ims), t))
        for i, im in enumerate(ims): sh.alpha_composite(im, (i * t, 0))
        return sh
    F = {}
    F['piaf'] = (ligne([piaf(i) for i in range(4)] + [piaf(pique=True)], 48), 48, ['vol 1', 'vol 2', 'vol 3', 'vol 4', 'piqué'])
    F['nuageon'] = (ligne([nuageon(i) for i in range(4)] + [nuageon(i, True) for i in range(2)], 48), 48, ['flotte 1', '2', '3', '4', 'chargé 1', 'chargé 2'])
    F['gargouille'] = (ligne([gargouille('statue'), gargouille('eveil'), gargouille('souffle')], 48), 48, ['statue', 'éveil', 'souffle'])
    F['rafale'] = (ligne([rafale(i) for i in range(4)], 16), 16, ['rafale 1', '2', '3', '4'])
    F['belier'] = (ligne([belier('marche', i) for i in range(4)] + [belier('prepare'), belier('charge')], 64), 64, ['marche 1', '2', '3', '4', 'prépare', 'charge'])
    return F


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, (sh, t, _) in feuilles().items(): sh.save(f'{out}/{n}_{t}.png')
