"""Boss des Îles Célestes : le Griffon d'Orage (design original), cadres 96 x 96.
Avant : tête et ailes d'aigle d'orage (ardoise, ventre crème, crête jaune en éclair, bec doré) ;
arrière : corps et queue de fauve (fauve sable). Yeux orange (rouges quand il vise).
Images : vol 1-4, vise, plongeon, souffle, plumes, pose (épuisé, bec planté), vaincu. + plume 16 x 16.
Regarde vers la DROITE."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

PL, PLd, PLl = (84, 96, 138), (52, 58, 96), (132, 146, 190)    # plumes ardoise
VE, VEd = (236, 222, 196), (196, 178, 150)                       # poitrail crème
FA, FAd, FAl = (196, 150, 92), (142, 100, 58), (226, 188, 126)   # corps de fauve
JA, JAd, JAl = (255, 200, 60), (196, 128, 28), (255, 236, 150)   # bec, crête, serres
EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)
ECL = (255, 240, 140)


def aile(s, ax, ay, ang, long, c0=PL, c1=PLd, c2=PLl, plis=0.0):
    """Aile en éventail : ang = angle (radians, 0 = vers la droite, négatif = vers le haut)."""
    pts = [(ax, ay)]
    n = 5
    for i in range(n + 1):
        a = ang - 0.55 + i * 0.22 * (1 - plis * 0.6)
        l = long * (1 - abs(i - 1.5) * 0.08)
        pts.append((ax + math.cos(a) * l, ay + math.sin(a) * l))
    s.poly(pts, c0)
    for i in range(n + 1):    # rémiges
        a = ang - 0.55 + i * 0.22 * (1 - plis * 0.6); l = long * (1 - abs(i - 1.5) * 0.08)
        s.line(ax + math.cos(a) * l * 0.45, ay + math.sin(a) * l * 0.45, ax + math.cos(a) * l, ay + math.sin(a) * l, c1)
    s.line(ax, ay, ax + math.cos(ang - 0.55) * long * 0.9, ay + math.sin(ang - 0.55) * long * 0.9, c2)
    # pointe électrique
    a = ang - 0.55; s.px(ax + math.cos(a) * long, ay + math.sin(a) * long, ECL)


def corps(s, cx, cy, lean=0, bouche=False, oeil=EYE, crete=1.0):
    # queue de fauve
    s.line(cx - 22, cy + 4, cx - 34, cy - 6, FAd, 3); s.ell(cx - 36, cy - 8, 4, 3, PLd)
    # arrière-train de fauve
    s.ell(cx - 12, cy + 6, 14, 11, FA); s.ell(cx - 14, cy + 9, 10, 7, FAd)
    s.line(cx - 20, cy + 1, cx - 8, cy - 2, FAl)
    # poitrail d'aigle
    s.ell(cx + 6, cy, 13, 13, PL); s.ell(cx + 9, cy + 3, 9, 10, VE); s.ell(cx + 10, cy + 7, 6, 6, VEd)
    for k in range(3): s.line(cx + 5, cy - 2 + k * 4, cx + 12, cy - 1 + k * 4, VEd)
    # tête
    hx, hy = cx + 18 + lean, cy - 14 + abs(lean) // 2
    s.ell(hx, hy, 9, 8, PL); s.ell(hx + 2, hy + 3, 6, 4, VE)
    # crête en éclair
    c = [(hx - 8, hy - 4), (hx - 14, hy - 14 * crete), (hx - 6, hy - 9), (hx - 7, hy - 19 * crete), (hx + 1, hy - 8), (hx + 2, hy - 15 * crete), (hx + 5, hy - 7)]
    s.poly(c, JA); s.line(hx - 6, hy - 9, hx - 7, hy - 17 * crete, JAl)
    # bec crochu
    if bouche:
        s.poly([(hx + 7, hy - 3), (hx + 18, hy - 1), (hx + 15, hy + 2), (hx + 7, hy + 1)], JA)
        s.poly([(hx + 7, hy + 3), (hx + 14, hy + 5), (hx + 7, hy + 6)], JAd); s.rect(hx + 8, hy + 1, hx + 13, hy + 3, (60, 20, 30))
    else:
        s.poly([(hx + 7, hy - 3), (hx + 17, hy), (hx + 15, hy + 5), (hx + 7, hy + 3)], JA); s.line(hx + 9, hy + 2, hx + 15, hy + 4, JAd)
    # œil
    s.rect(hx + 3, hy - 3, hx + 5, hy - 2, oeil); s.px(hx + 5, hy - 3, EYEc); s.line(hx + 1, hy - 5, hx + 6, hy - 4, PLd)


def pattes(s, cx, cy, ph=0, repli=False):
    if repli:
        s.line(cx + 4, cy + 12, cx + 10, cy + 18, JAd, 2); s.line(cx - 16, cy + 14, cx - 22, cy + 18, FAd, 3)
        return
    d = [0, 2, 0, -2][ph]
    s.line(cx + 6, cy + 11, cx + 8 + d, cy + 22, JAd, 2); s.line(cx + 8 + d, cy + 22, cx + 12 + d, cy + 24, JA); s.line(cx + 8 + d, cy + 22, cx + 5 + d, cy + 25, JA)
    s.line(cx - 14, cy + 14, cx - 16 - d, cy + 24, FAd, 3); s.rect(cx - 19 - d, cy + 24, cx - 14 - d, cy + 25, FAd)


def griffon(etat='vol', ph=0):
    s = Spr(96, 96)
    cx, cy = 46, 52
    if etat in ('vol', 'vise', 'plumes'):
        bob = [0, -2, 0, 2][ph] if etat == 'vol' else 0
        up = [-2.2, -1.8, -1.25, -1.8][ph] if etat == 'vol' else (-2.1 if etat == 'vise' else -1.6)
        aile(s, cx - 8, cy - 6 + bob, up - 0.35, 38, PLd, (36, 40, 70), PL)
        corps(s, cx, cy + bob, oeil=RED if etat == 'vise' else EYE, bouche=etat == 'plumes')
        pattes(s, cx, cy + bob, ph, repli=etat != 'vol')
        aile(s, cx - 4, cy - 4 + bob, up, 40)
    elif etat == 'plongeon':
        # corps incliné vers le bas-droite, ailes repliées en arrière
        s2 = Spr(96, 96)
        aile(s2, cx - 4, cy - 6, -2.6, 38, PLd, (36, 40, 70), PL, plis=0.8)
        corps(s2, cx, cy, lean=2, oeil=RED)
        pattes(s2, cx, cy, repli=True)
        aile(s2, cx, cy - 4, -2.4, 42, plis=0.8)
        im = s2.image().rotate(-35, resample=Image.NEAREST, center=(48, 52))
        s.a[:] = __import__('numpy').array(im)
        for k in range(4): s.line(6 + k * 5, 20 + k * 9, 20 + k * 5, 10 + k * 9, (230, 244, 255), 1, fx=True)
    elif etat == 'souffle':
        aile(s, cx - 2, cy - 6, -0.3, 40, PLd, (36, 40, 70), PL)
        corps(s, cx, cy, bouche=True)
        pattes(s, cx, cy, 0)
        aile(s, cx + 2, cy - 4, 0.25, 46)
        for k in range(4): s.line(78, 30 + k * 9, 92, 28 + k * 9, (230, 244, 255), 1, fx=True)
    elif etat == 'pose':
        # épuisé : posé au sol, bec planté, ailes tombantes, crête éteinte
        cy2 = 66
        aile(s, cx - 8, cy2 - 2, 2.9, 30, PLd, (36, 40, 70), PL, plis=0.5)
        s.ell(cx - 12, cy2 + 14, 14, 10, FA); s.ell(cx - 14, cy2 + 17, 10, 6, FAd)
        s.line(cx - 22, cy2 + 16, cx - 36, cy2 + 22, FAd, 3)
        s.ell(cx + 6, cy2 + 10, 13, 11, PL); s.ell(cx + 9, cy2 + 13, 8, 8, VE)
        hx, hy = cx + 22, cy2 + 16
        s.ell(hx, hy, 8, 7, PL); s.poly([(hx + 5, hy + 1), (hx + 12, hy + 8), (hx + 6, hy + 9)], JA)
        s.poly([(hx - 7, hy - 3), (hx - 13, hy - 9), (hx - 4, hy - 6), (hx - 3, hy - 11), (hx + 2, hy - 5)], JAd)
        s.line(hx + 1, hy - 2, hx + 4, hy - 2, (40, 40, 60))   # œil mi-clos
        s.rect(cx - 2, cy2 + 22, cx + 30, cy2 + 26, (0, 0, 0)); s.a[cy2 + 22:cy2 + 27, :] = 0
        s.line(cx + 2, cy2 + 21, cx + 6, cy2 + 26, JAd, 2); s.line(cx - 16, cy2 + 22, cx - 18, cy2 + 26, FAd, 3)
        aile(s, cx - 4, cy2 + 2, 2.7, 32, plis=0.5)
        # cœur d'orage exposé : la plume-cœur jaune sur le poitrail
        s.poly([(cx + 8, cy2 + 6), (cx + 12, cy2 + 10), (cx + 8, cy2 + 16), (cx + 4, cy2 + 10)], JA); s.px(cx + 8, cy2 + 10, (255, 255, 255))
    elif etat == 'vaincu':
        cy2 = 70
        s.ell(cx - 10, cy2 + 14, 15, 8, FAd); s.ell(cx + 8, cy2 + 13, 14, 9, PLd)
        aile(s, cx - 8, cy2 + 8, 0.2, 36, (60, 66, 96), (36, 40, 70), PLd, plis=0.3)
        s.ell(cx + 24, cy2 + 18, 8, 6, PLd); s.poly([(cx + 28, cy2 + 19), (cx + 36, cy2 + 22), (cx + 29, cy2 + 23)], JAd)
        s.line(cx + 24, cy2 + 16, cx + 27, cy2 + 16, (30, 30, 40))
    s.outline()
    return s.image()


def plume(ph=0):
    s = Spr(16, 16)
    a = ph * math.pi / 2
    pts = [(8 + math.cos(a) * 7, 8 + math.sin(a) * 7), (8 + math.cos(a + 2.6) * 3, 8 + math.sin(a + 2.6) * 3),
           (8 + math.cos(a + math.pi) * 6, 8 + math.sin(a + math.pi) * 6), (8 + math.cos(a - 2.6) * 3, 8 + math.sin(a - 2.6) * 3)]
    s.poly(pts, (236, 240, 255)); s.line(*pts[0], *pts[2], PLd); s.px(*pts[0], ECL)
    s.outline()
    return s.image()


ETATS = ['vol'] * 4 + ['vise', 'plongeon', 'souffle', 'plumes', 'pose', 'vaincu']


def feuilles():
    G = [griffon('vol', i) for i in range(4)] + [griffon(e) for e in ETATS[4:]]
    sh = Image.new('RGBA', (96 * len(G), 96))
    for i, im in enumerate(G): sh.alpha_composite(im, (i * 96, 0))
    pl = Image.new('RGBA', (64, 16))
    for i in range(4): pl.alpha_composite(plume(i), (i * 16, 0))
    return sh, pl


if __name__ == '__main__':
    sh, pl = feuilles(); out = sys.argv[1]
    sh.save(os.path.join(out, 'griffon_96.png')); pl.save(os.path.join(out, 'plume_16.png'))
    big = Image.new('RGBA', (sh.width * 3, 96 * 3 + 0), (150, 190, 235, 255))
    big.alpha_composite(sh.resize((sh.width * 3, 288), Image.NEAREST))
    big.save('/tmp/griffon_preview.png')
