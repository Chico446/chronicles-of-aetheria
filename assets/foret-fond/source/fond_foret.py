"""Fond de la forêt (niveau 1 et arène du Geôlier) en pixel art : 3 couches 1600 x 360 qui se répètent en largeur.
Remplace le fond dessiné par code (src/art/decor.js). Sortie : assets/foret-fond/*.png et src/art/foret-fond.js.
Lancer : python3 assets/foret-fond/source/fond_foret.py"""
import os, math, random, base64, io
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..'); JS = os.path.join(HERE, '../../../src/art/foret-fond.js')
BW, BH = 1600, 360


def h(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


class Toile:
    """Image qui se répète en largeur : tout ce qu'on dessine déborde de l'autre côté."""
    def __init__(s): s.im = Image.new('RGBA', (BW, BH)); s.d = ImageDraw.Draw(s.im)
    def px(s, x, y, c):
        if 0 <= y < BH: s.im.putpixel((int(x) % BW, int(y)), c)
    def rect(s, x0, y0, x1, y1, c):
        for o in (-BW, 0, BW): s.d.rectangle([x0 + o, y0, x1 + o, y1], fill=c)
    def poly(s, pts, c):
        for o in (-BW, 0, BW): s.d.polygon([(x + o, y) for x, y in pts], fill=c)
    def col(s, x, y0, y1, c):
        for y in range(max(0, int(y0)), min(BH, int(y1) + 1)): s.px(x, y, c)


def bruit(x, s, amp):
    v = 0
    for i, k in enumerate([1, 2, 3, 5, 8]): v += math.sin(x / BW * math.pi * 2 * k + s * (i + 1) * 1.7) / (i + 1)
    return v * amp


def crete(t, base, amp, s, corps, bord, lueur=None, dither=None):
    """Colline : corps plein, bord éclairé par la lune (1 px), tramage sous le bord."""
    for x in range(BW):
        y = int(base + bruit(x, s, amp))
        t.col(x, y, BH - 1, corps)
        t.px(x, y, bord)
        if lueur and x % 2 == 0: t.px(x, y + 1, lueur)
        if dither:
            for k in range(3, 9):
                if (x + k) % 2 == 0 and k % 2 == 1: t.px(x, y + k, dither)


def collines():
    t = Toile(); r = random.Random(11)
    # montagnes lointaines (pâles), puis collines
    crete(t, 150, 40, 3.1, h('#132f3e'), h('#2e6274'), h('#214a5a'), h('#183846'))
    # quelques sapins minuscules sur la crête lointaine
    for i in range(60):
        x = r.randrange(BW); y = int(150 + bruit(x, 3.1, 40)); hh = r.randrange(5, 11)
        for k in range(hh): t.rect(x - k // 3, y - hh + k, x + k // 3, y - hh + k, h('#132f3e'))
    crete(t, 196, 30, 1.0, h('#0f2a37'), h('#25586a'), None, h('#14333f'))
    # brume basse tramée
    for y in range(250, 300):
        dens = (y - 250) / 50
        for x in range(BW):
            if (x * 7 + y * 13) % 17 < dens * 4 and (x + y) % 2 == 0: t.px(x, y, (120, 200, 220, 40))
    return t.im


def sapin(t, x, base, hh, corps, bord, ombre):
    """Sapin en pixel art : étages en dents de scie, bord droit éclairé par la lune."""
    etages = max(3, hh // 22)
    for e in range(etages):
        y0 = base - hh + e * hh / (etages + 0.6); haut = hh / (etages - 0.3); larg = 5 + e * 5.5
        for k in range(int(haut)):
            w = int(larg * (k / haut) ** 0.85) + 1
            y = int(y0 + k)
            dent = 1 if (k % 4 == 3) else 0
            t.rect(x - w + dent, y, x + w - dent, y, corps)
            t.px(x + w - dent, y, bord)
            if k % 3 == 0: t.px(x - w + dent + 1, y, ombre)
    t.rect(x - 1, base - 6, x + 1, base + 4, h('#071820'))


def sapins():
    t = Toile(); r = random.Random(23)
    corps, bord, ombre = h('#0b2130'), h('#1b4658'), h('#081a26')
    t.rect(0, 300, BW - 1, BH - 1, corps)
    for i in range(70):
        x = int(i * BW / 70 + r.randrange(14)); hh = 80 + r.randrange(90)
        sapin(t, x, 302, hh, corps, bord, ombre)
    # sol : herbe en pixels sur le bord
    for x in range(BW):
        if r.random() < 0.35: t.px(x, 299, bord)
    return t.im


def troncs():
    t = Toile(); r = random.Random(37)
    tronc, ecorce, mousse, cime, cime2 = h('#061219'), h('#0c2a28'), h('#16402f'), h('#08171f'), h('#0b1f28')
    for i in range(9):
        x0 = int(i * BW / 9 + r.randrange(90)); w = 18 + r.randrange(20)
        for y in range(BH):  # tronc qui s'élargit vers le bas, bord droit éclairé par la lune
            ww = w // 2 + int(y / BH * 5)
            t.rect(x0 - ww, y, x0 + ww, y, tronc); t.px(x0 + ww, y, h('#0f2a33'))
            if y % 3 == 0: t.px(x0 + ww - 2, y, h('#0b2029'))
        # racines en marches
        for k in range(1, 7):
            t.rect(x0 - w // 2 - k * 4, BH - 1 - (7 - k) * 4, x0 + w // 2 + k * 4, BH - 1, tronc)
        # écorce : traits verticaux irréguliers
        for v in range(4):
            vx = x0 - w // 2 + 3 + r.randrange(max(1, w - 6)); y = r.randrange(40); l = 40 + r.randrange(140)
            for yy in range(y, min(BH - 30, y + l)):
                if r.random() < 0.85: t.px(vx + (1 if (yy // 23) % 2 else 0), yy, ecorce)
        # nœud
        ny = 120 + r.randrange(120); t.rect(x0 - 3, ny, x0 + 2, ny + 4, ecorce); t.rect(x0 - 1, ny + 1, x0, ny + 3, tronc)
        # mousse sur le côté gauche
        for yy in range(150, BH - 20):
            if r.random() < 0.18: t.px(x0 - w // 2, yy, mousse); t.px(x0 - w // 2 + 1, yy + 1, mousse)
        # cime : masse de feuillage en pixels
        for k in range(420):
            a = r.random() * math.pi; d = r.random() ** 0.6
            cx = x0 + math.cos(a) * w * 3.4 * d; cy = 4 + math.sin(a) * 46 * d - 6
            s2 = r.randrange(4, 11); t.rect(cx - s2, cy - s2 // 2, cx + s2, cy + s2 // 2, cime if r.random() < 0.7 else cime2)
        # lianes qui pendent
        for v in range(3):
            lx = x0 + r.randrange(-w * 2, w * 2); l = 30 + r.randrange(90)
            for yy in range(10, 10 + l):
                t.px(lx + int(math.sin(yy / 9) * 1.5), yy, mousse if yy % 7 else h('#2a6a48'))
    return t.im


def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    L = {'collines': collines(), 'sapins': sapins(), 'troncs': troncs()}
    for k, im in L.items(): im.save(os.path.join(OUT, 'foret_' + k + '.png'))
    apercu = Image.new('RGBA', (BW, BH), h('#071a26'))
    for k in ('collines', 'sapins', 'troncs'): apercu.alpha_composite(L[k])
    apercu.save(os.path.join(OUT, 'apercu_foret.png'))
    with open(JS, 'w') as f:
        f.write('/* Fond de la forêt en pixel art (généré par assets/foret-fond/source/fond_foret.py) */\n')
        f.write('COA.FOND_FORET = {\n' + ',\n'.join(f"  {k}: '{b64(im)}'" for k, im in L.items()) + '\n};\n')
    print('ok', os.path.getsize(JS))
