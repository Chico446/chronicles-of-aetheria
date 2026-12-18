"""10 ambiances possibles pour le niveau 2 : tuiles 32 px + fond + scène d'essai avec Kairo.
Usage : python3 ambiances.py <dossier de sortie>"""
import sys, os, random, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from px import Spr, OUT
from PIL import Image, ImageDraw, ImageFont, ImageFilter

T = 32


def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def dk(c, t=.3): return mix(c, (0, 0, 0), t)
def lt(c, t=.3): return mix(c, (255, 255, 255), t)


# ------------------------------------------------------------------ remplissage
def remplissage(th, seed):
    s = Spr(T, T); r = random.Random(seed * 31 + sum(map(ord, th['id'])))
    c0 = th['sol']; c1, c2, c3 = dk(c0, .25), lt(c0, .15), dk(c0, .5)
    m = th['motif']
    s.rect(0, 0, T - 1, T - 1, c0)
    if m == 'briques':
        for row in range(4):
            y = row * 8; off = 0 if row % 2 else 8
            s.line(0, y, T - 1, y, c3)
            for x in range(off, T + 16, 16):
                s.line(x, y, x, y + 7, c3)
            s.line(0, y + 1, T - 1, y + 1, c2)
        for _ in range(10): s.px(r.randrange(T), r.randrange(T), c1)
        if seed % 4 == 2: s.rect(18, 9, 22, 14, th.get('acc', c1))
    elif m == 'glace':
        s.rect(0, 0, T - 1, T - 1, c0)
        for k in range(3):
            x = r.randrange(-10, 30)
            s.line(x, 31, x + 14, 17, c2); s.line(x + 1, 31, x + 15, 17, lt(c0, .3))
        for _ in range(12): s.px(r.randrange(T), r.randrange(T), c1)
        if seed % 4 == 3: s.ell(r.randrange(8, 24), r.randrange(8, 24), 2, 2, lt(c0, .5))
    elif m == 'basalte':
        for x0 in range(0, T, 8):
            s.line(x0, 0, x0, T - 1, c3)
        for _ in range(6):
            x = r.randrange(0, 4) * 8; y = r.randrange(T); s.line(x + 1, y, x + 7, y, c3)
        for _ in range(14): s.px(r.randrange(T), r.randrange(T), c2)
        if seed % 2 == 1:
            pts = [(r.randrange(4, 28), 0), (r.randrange(4, 28), 11), (r.randrange(4, 28), 21), (r.randrange(4, 28), 31)]
            for a, b in zip(pts, pts[1:]): s.line(*a, *b, th['acc'])
    else:  # pierre / terre / sable : grain + strates
        n = 46 if m == 'sable' else 30
        for _ in range(n):
            x, y = r.randrange(T), r.randrange(T); c = r.choice([c1, c1, c2, c3]); s.px(x, y, c)
            if m != 'sable' and r.random() < .5: s.px(x + 1, y, c)
        if m == 'sable':
            for y in (8 + r.randrange(4), 22 + r.randrange(4)):
                for x in range(T): s.px(x, y + int(math.sin(x / 5 + seed) * 1.5), c2)
        else:
            for _ in range(r.randint(1, 2)):
                x, y, w = r.randrange(3, 24), r.randrange(3, 26), r.randint(3, 5)
                s.rect(x, y, x + w, y + 2, dk(c0, .4) if m == 'terre' else lt(c0, .25)); s.line(x, y + 3, x + w, y + 3, c3)
        if seed % 4 == 1 and 'acc' in th:
            x, y = r.randrange(6, 22), r.randrange(8, 22)
            s.line(x, y, x + 4, y + 2, dk(th['acc'], .3)); s.px(x + 2, y + 1, th['acc'])
    return s


# ------------------------------------------------------------------ dessus
def dessus(th, g, d):
    s = Spr(T, T); r = random.Random(11 + g * 2 + d + len(th['id']))
    a, b, c = th['dessus_c']; st = th['dessus']
    if st == 'herbe':
        for x in range(T):
            h = 4 + (r.random() < .35) + (r.random() < .2) * 2
            s.line(x, 0, x, h, a); s.line(x, 0, x, 2, b); s.px(x, h + 1, dk(a, .4))
        for x in range(0, T, 2): s.px(x + r.randrange(2), 0, c)
    elif st == 'neige':
        for x in range(T):
            h = 5 + int(1.5 + 1.5 * math.sin(x / 3.3 + g)) + (r.random() < .2)
            s.line(x, 0, x, h, a); s.line(x, 0, x, 1, c); s.px(x, h + 1, b)
        for x in (6 + r.randrange(4), 19 + r.randrange(6)):  # glaçons
            l = 3 + r.randrange(4); s.line(x, 7, x, 7 + l, b); s.px(x, 8, c)
    elif st == 'sable':
        for x in range(T):
            h = 3 + int(1 + math.sin(x / 4) * 1.2)
            s.line(x, 0, x, h, a); s.px(x, 0, c); s.px(x, h + 1, b)
    elif st == 'mousse':
        for x in range(T):
            h = 3 + (r.random() < .5) + (r.random() < .25) * 3
            s.line(x, 0, x, h, a); s.px(x, 0, b)
            if r.random() < .12: s.line(x, h, x, h + 4, a); s.px(x, h + 4, c)
        for x in range(2, T, 6): s.px(x + r.randrange(3), 1, c)
    elif st == 'dalle':
        s.rect(0, 0, T - 1, 6, a); s.line(0, 0, T - 1, 0, c); s.line(0, 6, T - 1, 6, b)
        s.line(15, 1, 15, 5, b); s.px(16, 1, c)
    elif st == 'corail':
        for x in range(T):
            s.line(x, 0, x, 3, a); s.px(x, 0, c)
        for k in range(3):
            x = 4 + k * 10 + r.randrange(4); s.ell(x, 1, 3, 2, b); s.px(x - 1, 0, c)
    elif st == 'arete':
        for x in range(T):
            h = 4 + (r.random() < .3); s.line(x, 0, x, h, a); s.line(x, 0, x, 1, c); s.px(x, h + 1, b)
        for x in (5 + r.randrange(4), 20 + r.randrange(5)):
            s.px(x, 1, th['acc']); s.px(x + 1, 1, lt(th['acc'], .3)); s.px(x, 2, dk(th['acc'], .3))
    if g:
        s.a[:, 0] = 0; s.a[0, 0:3] = 0
    if d:
        s.a[:, T - 1] = 0; s.a[0, T - 3:T] = 0
    return s


def bord(th, cote):
    s = Spr(T, T); c0 = th['sol']; x0 = 0 if cote < 0 else T - 3
    for y in range(T):
        for k in range(3): s.px(x0 + k, y, dk(c0, .55) if k == (0 if cote < 0 else 2) else dk(c0, .25))
    return s


def dessous(th):
    s = Spr(T, T); c0 = th['sol']
    s.rect(0, T - 5, T - 1, T - 1, dk(c0, .55)); s.rect(0, T - 6, T - 1, T - 6, dk(c0, .3))
    return s


def pendant(th):
    """Ce qui pend sous un plafond : stalactites, racines, glaçons, algues, toiles…"""
    s = Spr(T, T); st = th['pendant']; c = th['pendant_c']; r = random.Random(5)
    if st in ('stalactites', 'glacons'):
        for x, l in ((3, 9), (11, 5), (17, 13), (26, 7)):
            s.poly([(x - 2, 0), (x + 2, 0), (x, l)], c); s.line(x - 1, 0, x - 1, l // 2, lt(c, .3))
        s.outline()
    elif st in ('racines', 'algues', 'lianes'):
        for i, x in enumerate((4, 13, 22, 28)):
            l = [12, 7, 16, 6][i]
            for y in range(l): s.px(x + int(math.sin(y / 2.5 + i) * 1.5), y, c if i % 2 else lt(c, .2))
    elif st == 'chaines':
        for x in (8, 23):
            for y in range(0, 20, 5): s.rect(x, y, x + 2, y + 3, c); s.px(x + 1, y + 1, None)
    return s


# ------------------------------------------------------------------ plates-formes
def plateforme(th, g, d):
    s = Spr(T, T); st = th['plat']; a, b, c = th['plat_c']
    x0 = 2 if g else 0; x1 = T - 3 if d else T - 1
    if st == 'bois':
        s.rect(x0, 2, x1, 9, a); s.rect(x0, 2, x1, 3, c); s.rect(x0, 8, x1, 9, b)
        for x in range(x0 + 6, x1, 10): s.line(x, 5, x + 3, 5, b)
        s.outline()
    elif st == 'pierre':
        s.rect(x0, 1, x1, 10, a); s.rect(x0, 1, x1, 2, c); s.rect(x0, 9, x1, 10, b)
        s.line(x0 + 11, 3, x0 + 11, 8, b)
        s.outline()
    elif st == 'nuage':
        for cx, rr in ((x0 + 6, 6), (16, 8), (x1 - 6, 6)):
            s.ell(cx, 8, rr, 5, a)
        for cx in (x0 + 6, 16, x1 - 6): s.ell(cx - 1, 5, 3, 2, c)
        s.rect(x0 + 2, 10, x1 - 2, 12, b)
        if not g: s.rect(0, 5, 6, 12, a)
        if not d: s.rect(T - 7, 5, T - 1, 12, a)
        s.outline()
    elif st == 'glace':
        s.poly([(x0, 2), (x1, 2), (x1 - 1, 10), (x0 + 1, 10)], a)
        s.line(x0, 2, x1, 2, c); s.line(x0 + 2, 3, x0 + 8, 3, c); s.rect(x0 + 1, 9, x1 - 1, 10, b)
        s.line(x0 + 10, 4, x0 + 14, 8, c)
        s.outline()
    elif st == 'metal':
        s.rect(x0, 2, x1, 9, a); s.line(x0, 2, x1, 2, c); s.line(x0, 9, x1, 9, b)
        for x in range(x0 + 2, x1, 8):
            s.line(x, 3, x + 5, 8, b); s.px(x, 4, c)
        s.outline()
    elif st == 'champignon':
        s.ell(16 if not (g or d) else (x0 + x1) // 2, 6, 15, 6, a)
        s.rect(x0, 6, x1, 9, a); s.line(x0, 9, x1, 9, b)
        for x in range(x0 + 3, x1, 7): s.ell(x, 4, 1, 1, c)
        s.outline()
    elif st == 'feuille':
        s.ell(16, 6, 15, 4, a); s.line(2, 6, 30, 6, b); s.line(16, 2, 16, 10, b)
        for x in (6, 24): s.px(x, 4, c)
        s.outline()
    return s


# ------------------------------------------------------------------ danger
def danger(th, var):
    s = Spr(T, T); st = th['danger']; a, b, c = th['danger_c']; r = random.Random(40 + var)
    if st == 'pics':
        s.rect(0, T - 5, T - 1, T - 1, dk(th['sol'], .5))
        for i in range(5):
            bx = 3 + i * 6 + r.randrange(2); hh = 11 + r.randrange(9)
            s.poly([(bx - 3, T - 4), (bx, T - 4 - hh), (bx + 3, T - 4)], a)
            s.line(bx - 1, T - 4, bx - 1, T - 4 - hh + 4, b); s.line(bx + 1, T - 4 - hh + 3, bx + 1, T - 6, c)
        s.outline()
    elif st == 'liquide':
        for x in range(T):
            y = T - 13 + int(math.sin((x + var * 7) / 4) * 1.6)
            s.line(x, y, x, T - 1, a); s.px(x, y, c); s.px(x, y + 1, c if x % 5 else b)
        for k in range(4):
            x, y = r.randrange(3, 29), r.randrange(T - 9, T - 2); s.px(x, y, b); s.px(x + 1, y, b)
        if var: s.ell(10, T - 15, 2, 2, c)  # bulle
    elif st == 'pieux':
        s.rect(0, T - 5, T - 1, T - 1, dk(th['sol'], .5))
        for i in range(4):
            bx = 4 + i * 8; hh = 16 + r.randrange(4)
            s.rect(bx - 1, T - 4 - hh + 4, bx + 1, T - 4, a); s.poly([(bx - 2, T - hh), (bx, T - 4 - hh), (bx + 2, T - hh)], c)
            s.line(bx - 1, T - 4 - hh + 5, bx - 1, T - 5, b)
        s.outline()
    return s


# ------------------------------------------------------------------ décorations (posées sur le sol)
def deco(th, nom):
    s = Spr(T, T); r = random.Random(len(nom)); A = th.get('acc', (220, 80, 120))
    if nom == 'cristaux':
        for x, h, a in ((11, 14, -2), (16, 19, 0), (21, 11, 2)):
            s.poly([(x - 3, T - 1), (x - 2 + a, T - h + 2), (x + a, T - h), (x + 2 + a, T - h + 2), (x + 3, T - 1)], A)
            s.line(x - 1, T - 2, x - 1 + a, T - h + 3, lt(A, .4)); s.line(x + 2, T - 2, x + 2 + a // 2, T - h + 5, dk(A, .35))
        s.outline()
    elif nom == 'lanterne':
        s.line(9, T - 1, 9, 12, (64, 42, 28)); s.line(9, 12, 16, 12, (94, 64, 40)); s.line(15, 12, 15, 15, (70, 66, 80))
        s.rect(13, 16, 18, 22, (40, 38, 48)); s.rect(14, 17, 17, 21, (255, 176, 70)); s.px(15, 18, (255, 236, 170)); s.outline()
    elif nom == 'cailloux':
        for x, w in ((5, 4), (14, 3), (22, 5)):
            c = lt(th['sol'], .25); s.rect(x, T - 3, x + w, T - 1, c); s.rect(x, T - 3, x + w - 1, T - 3, lt(c, .2))
        s.outline()
    elif nom == 'champignon':
        for (x, h, rr) in ((12, 8, 5), (20, 5, 3)):
            s.rect(x, T - h, x + 1, T - 1, (220, 214, 200)); s.ell(x + .5, T - h - 1, rr, rr - 1, A)
            s.rect(x - rr, T - h - 1, x + rr + 1, T - h, A); s.px(x - 1, T - h - 3, lt(A, .6))
        s.outline()
    elif nom == 'fleurs':
        for (x, h) in ((8, 8), (14, 6), (23, 9)):
            s.line(x, T - 1, x, T - h, th['dessus_c'][0])
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): s.px(x + dx, T - h - 1 + dy, A)
            s.px(x, T - h - 1, (255, 230, 140))
    elif nom == 'roseaux':
        for x in (6, 9, 12, 20, 24):
            h = 14 + r.randrange(10); s.line(x, T - 1, x + r.choice([-1, 0, 1]), T - h, th['dessus_c'][1])
            if x % 2 == 0: s.rect(x - 1, T - h, x, T - h + 4, (110, 74, 40))
    elif nom == 'os':
        s.ell(12, T - 6, 5, 4, (226, 218, 196)); s.rect(9, T - 6, 11, T - 5, (40, 30, 30)); s.rect(14, T - 6, 16, T - 5, (40, 30, 30))
        s.line(18, T - 2, 27, T - 3, (210, 200, 176)); s.px(27, T - 4, (226, 218, 196)); s.outline()
    elif nom == 'tombe':
        s.rect(9, T - 18, 22, T - 1, (110, 112, 120)); s.ell(15.5, T - 18, 6, 4, (110, 112, 120))
        s.line(15, T - 16, 15, T - 8, (70, 72, 80)); s.line(12, T - 13, 19, T - 13, (70, 72, 80)); s.line(10, T - 20, 10, T - 2, (140, 142, 150)); s.outline()
    elif nom == 'bougie':
        for x, h in ((10, 9), (15, 13), (21, 7)):
            s.rect(x, T - h, x + 2, T - 1, (232, 224, 200)); s.px(x + 1, T - h - 1, (255, 200, 80)); s.px(x + 1, T - h - 2, (255, 240, 170))
        s.outline()
    elif nom == 'brasero':
        s.rect(10, T - 10, 21, T - 7, (60, 56, 64)); s.line(12, T - 6, 10, T - 1, (60, 56, 64)); s.line(19, T - 6, 21, T - 1, (60, 56, 64))
        s.poly([(11, T - 11), (14, T - 19), (16, T - 14), (18, T - 21), (20, T - 11)], (255, 120, 40)); s.poly([(14, T - 11), (16, T - 16), (18, T - 11)], (255, 220, 120)); s.outline()
    elif nom == 'cactus':
        s.rect(14, T - 20, 18, T - 1, (70, 140, 80)); s.rect(9, T - 14, 13, T - 11, (70, 140, 80)); s.rect(9, T - 17, 11, T - 12, (70, 140, 80))
        s.rect(19, T - 11, 22, T - 8, (70, 140, 80)); s.rect(21, T - 15, 23, T - 9, (70, 140, 80)); s.line(15, T - 19, 15, T - 2, (110, 180, 110)); s.outline()
    elif nom == 'colonne':
        s.rect(11, T - 22, 20, T - 1, lt(th['sol'], .35)); s.rect(9, T - 24, 22, T - 22, lt(th['sol'], .5)); s.rect(9, T - 3, 22, T - 1, lt(th['sol'], .2))
        for x in (13, 16, 19): s.line(x, T - 21, x, T - 4, th['sol'])
        s.a[T - 24:T - 20, 18:23] = 0; s.outline()
    elif nom == 'coquillage':
        s.ell(10, T - 4, 5, 4, (240, 180, 170)); [s.line(10, T - 1, 10 + dx, T - 7, (200, 130, 130)) for dx in (-4, -2, 0, 2, 4)]
        s.ell(23, T - 3, 3, 2, (250, 220, 150)); s.outline()
    elif nom == 'corail':
        for x0, c in ((10, A), (21, lt(A, .25))):
            s.line(x0, T - 1, x0, T - 14, c); s.line(x0, T - 8, x0 - 4, T - 14, c); s.line(x0, T - 10, x0 + 4, T - 17, c); s.line(x0 + 1, T - 1, x0 + 1, T - 13, c)
        s.outline()
    elif nom == 'rouage':
        s.ell(16, T - 11, 9, 9, (160, 120, 60))
        for k in range(8):
            ang = k * math.pi / 4; s.rect(int(16 + math.cos(ang) * 10) - 1, int(T - 11 + math.sin(ang) * 10) - 1, int(16 + math.cos(ang) * 10) + 1, int(T - 11 + math.sin(ang) * 10) + 1, (160, 120, 60))
        s.ell(16, T - 11, 3, 3, (90, 66, 36)); s.outline()
    elif nom == 'herbe':
        for x in (4, 7, 9, 18, 21, 26):
            h = 3 + r.randrange(6); s.line(x, T - 1, x + r.choice([-1, 0, 1]), T - h, th['dessus_c'][1])
    elif nom == 'sapin':
        for k in range(4):
            w = 3 + k * 3; y = T - 26 + k * 6; s.poly([(16, y), (16 - w, y + 7), (16 + w, y + 7)], (40, 80, 70))
            s.line(16 - w + 1, y + 6, 16 + w - 1, y + 6, (230, 240, 250))
        s.rect(15, T - 2, 17, T - 1, (70, 50, 40)); s.outline()
    return s


def faux_mur(th):
    s = Spr(T, T)
    pts = [(9, 0), (15, 9), (11, 17), (18, 26), (14, 31)]
    for a, b in zip(pts, pts[1:]): s.line(*a, *b, lt(th['sol'], .45))
    return s


def jeu(th):
    """Les 22 tuiles dans l'ordre du jeu (même autotile que la forêt)."""
    D = th['deco']
    L = [remplissage(th, i) for i in range(4)] + [dessus(th, 0, 0), dessus(th, 1, 0), dessus(th, 0, 1), dessus(th, 1, 1),
         bord(th, -1), bord(th, 1), dessous(th), pendant(th), plateforme(th, 1, 0), plateforme(th, 0, 0), plateforme(th, 0, 1), plateforme(th, 1, 1),
         danger(th, 0), danger(th, 1), deco(th, D[0]), deco(th, D[1]), deco(th, D[2]), faux_mur(th)]
    return [t.image() for t in L]


# ------------------------------------------------------------------ fonds (parallaxe)
def fond(th, w, h):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); a, b = th['ciel']
    for y in range(h): d.line([(0, y), (w, y)], fill=(*mix(a, b, y / h), 255))
    r = random.Random(sum(map(ord, th['id'])))
    p = th['particules']
    if p == 'etoiles':
        for _ in range(90): x, y = r.randrange(w), r.randrange(h // 2); d.point((x, y), fill=(230, 230, 255, r.randrange(120, 255)))
    if th.get('astre'):
        cx, cy, rr, col = th['astre']; gl = Image.new('RGBA', im.size); ImageDraw.Draw(gl).ellipse([cx - rr * 3, cy - rr * 3, cx + rr * 3, cy + rr * 3], fill=(*col, 60))
        im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(20))); d = ImageDraw.Draw(im); d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(*lt(col, .4), 255))
    if th.get('aurore'):
        gl = Image.new('RGBA', im.size); g2 = ImageDraw.Draw(gl)
        for x in range(0, w, 3):
            y = 60 + math.sin(x / 70) * 25; g2.line([(x, y), (x, y + 60 + math.sin(x / 23) * 20)], fill=(90, 255, 180, 70))
        im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(6))); d = ImageDraw.Draw(im)
    for li, (kind, col) in enumerate(th['couches']):
        col = (*col, 255); base = int(h * (0.45 + li * 0.15))
        if kind == 'montagnes':
            pts = [(0, h)] + [(x, base - 60 - abs(math.sin(x / 90 + li)) * 90 - r.randrange(10)) for x in range(0, w + 40, 40)] + [(w, h)]
            d.polygon(pts, fill=col)
            if th.get('neige_sommets'):
                for x, y in pts[1:-1]:
                    if y < base - 110: d.polygon([(x - 12, y + 14), (x, y), (x + 12, y + 14)], fill=(220, 230, 245, 255))
        elif kind == 'collines':
            d.polygon([(0, h)] + [(x, base - math.sin(x / 120 + li * 2) * 30 - 20) for x in range(0, w + 20, 20)] + [(w, h)], fill=col)
        elif kind == 'dunes':
            d.polygon([(0, h)] + [(x, base + 20 - abs(math.sin(x / 150 + li)) * 50) for x in range(0, w + 20, 20)] + [(w, h)], fill=col)
        elif kind == 'arbres_morts':
            for i in range(9):
                x = r.randrange(w); hh = r.randrange(120, 230); d.rectangle([x, h - hh, x + 8 + li * 4, h], fill=col)
                for k in range(3):
                    yy = h - hh + k * 30; dx = r.choice([-1, 1]) * r.randrange(20, 45); d.line([(x + 4, yy + 20), (x + 4 + dx, yy)], fill=col, width=3 + li)
        elif kind == 'sapins':
            for i in range(30):
                x = i * w / 30 + r.randrange(14); hh = 70 + r.randrange(70)
                for k in range(4):
                    yy = base - hh + k * hh / 4.2; ww = 10 + k * 7; d.polygon([(x, yy), (x - ww, yy + hh / 3), (x + ww, yy + hh / 3)], fill=col)
            d.rectangle([0, base, w, h], fill=col)
        elif kind == 'piliers':
            for i in range(7):
                x = r.randrange(w); ww = r.randrange(30, 70); d.rectangle([x, 0, x + ww, h], fill=col)
        elif kind == 'stalactites':
            for x in range(0, w, 26):
                l = r.randrange(30, 120); d.polygon([(x, 0), (x + 26, 0), (x + 13, l)], fill=col)
        elif kind == 'iles':
            for i in range(6):
                x = r.randrange(w); y = r.randrange(80, 230); ww = r.randrange(50, 120)
                d.polygon([(x, y), (x + ww, y), (x + ww * .7, y + ww * .6), (x + ww * .4, y + ww * .8), (x + ww * .2, y + ww * .5)], fill=col)
                d.rectangle([x, y - 4, x + ww, y], fill=(*mix(col[:3], (120, 200, 120), .5), 255))
        elif kind == 'nuages':
            for i in range(12):
                x = r.randrange(w); y = r.randrange(40, h - 40);
                for k in range(4): d.ellipse([x + k * 22, y - 10 - (k % 2) * 8, x + k * 22 + 46, y + 18], fill=col)
        elif kind == 'tours':
            for i in range(6):
                x = r.randrange(w); ww = r.randrange(26, 46); hh = r.randrange(130, 240)
                d.rectangle([x, h - hh, x + ww, h], fill=col); d.polygon([(x - 4, h - hh), (x + ww / 2, h - hh - 50), (x + ww + 4, h - hh)], fill=col)
                d.rectangle([x + ww / 2 - 3, h - hh + 30, x + ww / 2 + 3, h - hh + 42], fill=(255, 210, 120, 200) if li else col)
        elif kind == 'temple':
            for i in range(3):
                x = r.randrange(w - 200); hh = r.randrange(120, 190); ww = hh * 1.6
                for k in range(5): d.rectangle([x + k * ww / 12, h - hh + k * hh / 5, x + ww - k * ww / 12, h], fill=col)
                d.rectangle([x + ww / 2 - 10, h - 40, x + ww / 2 + 10, h], fill=dk(col[:3], .3) + (255,))
        elif kind == 'ruines_eau':
            for i in range(8):
                x = r.randrange(w); hh = r.randrange(80, 200); d.rectangle([x, h - hh, x + 26, h], fill=col); d.rectangle([x - 6, h - hh - 8, x + 32, h - hh], fill=col)
        elif kind == 'champis_geants':
            for i in range(6):
                x = r.randrange(w); hh = r.randrange(120, 220); rr = r.randrange(40, 80)
                d.rectangle([x - 6, h - hh, x + 6, h], fill=col); d.ellipse([x - rr, h - hh - rr // 2, x + rr, h - hh + rr // 3], fill=col)
                for k in range(4): d.ellipse([x - rr + k * rr // 2 + 6, h - hh - 6, x - rr + k * rr // 2 + 12, h - hh], fill=(*th['acc'], 200))
        elif kind == 'engrenages':
            for i in range(6):
                cx, cy, rr = r.randrange(w), r.randrange(h), r.randrange(40, 90)
                d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=col)
                for k in range(12):
                    ang = k * math.pi / 6; px_, py_ = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr; d.rectangle([px_ - 8, py_ - 8, px_ + 8, py_ + 8], fill=col)
                d.ellipse([cx - rr / 3, cy - rr / 3, cx + rr / 3, cy + rr / 3], fill=(*th['ciel'][0], 255))
        elif kind == 'lave_lointaine':
            gl = Image.new('RGBA', im.size); ImageDraw.Draw(gl).rectangle([0, h - 70, w, h], fill=(255, 90, 20, 140)); im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(25))); d = ImageDraw.Draw(im)
    # particules
    gl = Image.new('RGBA', im.size); g2 = ImageDraw.Draw(gl)
    pc = {'lucioles': (180, 255, 120), 'braises': (255, 140, 50), 'flocons': (240, 248, 255), 'bulles': (160, 230, 255),
          'spores': th.get('acc', (120, 255, 230)), 'feux_follets': (140, 255, 200), 'poussiere': (255, 220, 160), 'cristaux': th.get('acc', (220, 60, 110)), 'etoiles': None, 'plumes': (255, 255, 255)}[p]
    if pc:
        for _ in range(70):
            x, y = r.randrange(w), r.randrange(h); s = r.choice([1, 1, 2, 2, 3])
            if p == 'bulles': g2.ellipse([x - s, y - s, x + s, y + s], outline=(*pc, 200))
            else: g2.ellipse([x - s, y - s, x + s, y + s], fill=(*pc, 220))
        im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(1)))
        im.alpha_composite(gl)
    if th.get('brume'):
        gl = Image.new('RGBA', im.size); g2 = ImageDraw.Draw(gl)
        for k in range(8): y = h - 60 - k * 22; x0 = r.randrange(-200, w); g2.ellipse([x0, y, x0 + r.randrange(300, 700), y + 40], fill=(*th['brume'], 70))
        im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(14)))
    return im


# ------------------------------------------------------------------ scène d'essai
SCENE_INT = """
11111111111111111111111111111111111111111111
11111111111111111111111111111111111111111111
11110000000011111111000000000000000000001111
11100000000000111100000000000000000000000111
11000000000000000000000000000000000000000011
10000000000000000000000000000000000000000001
10000000000000000000000000000000000000000001
10000000000000000000000000000222200000000001
10000000000000000000000000000000000000000001
10000000000000000000000222000000000000000001
10000000000000000000000000000000000000011111
11110000000000000000000000000000000000111111
11111000000002220000000000000000000000111111
11111100000000000000000000000000000004111111
11111111111110000000000000000011111111111111
11111111111111333333333333333311111111111111
11111111111111111111111111111111111111111111
"""
SCENE_EXT = """
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000000000000000000
00000000000000000000000000000222200000000000
00000000000000000000000000000000000000000000
00000000000000000000000222000000000000000000
00000000000000000000000000000000000000011111
11110000000000000000000000000000000000111111
11111000000002220000000000000000000000111111
11111100000000000000000000000000000004111111
11111111111110000000000000000011111111111111
11111111111111333333333333333311111111111111
11111111111111111111111111111111111111111111
"""


def h2(x, y):
    n = ((x * 374761393) + (y * 668265263)) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296


SOMBRE = [0, 70, 120, 155, 175]
KAIRO = Image.open(os.path.join(HERE, '../../kairo/kairo_sheet_48.png'))
ENN = {n: Image.open(os.path.join(HERE, f'../../ennemis-decor/{n}_48.png')) for n in ('gobelin', 'chauve_souris')}


def scene(th):
    TI = jeu(th)
    grid = [[int(c) for c in l] for l in (SCENE_INT if th['interieur'] else SCENE_EXT).strip().split('\n')]
    R, C = len(grid), len(grid[0])
    at = lambda x, y: grid[y][x] if 0 <= y < R and 0 <= x < C else (1 if (y >= R or th['interieur']) else 0)
    vis = lambda v: v in (1, 4)
    im = fond(th, C * T, R * T)
    glow = Image.new('RGBA', im.size)
    put = lambda i, x, y: im.alpha_composite(TI[i], (x * T, y * T))
    for y in range(R):
        for x in range(C):
            v = grid[y][x]
            if vis(v):
                up, dn, lf, rt = vis(at(x, y - 1)), vis(at(x, y + 1)), vis(at(x - 1, y)), vis(at(x + 1, y))
                d = 0
                while d < 4 and vis(at(x, y - d - 1)): d += 1
                put(int(h2(x, y) * 4), x, y)
                if d:
                    a0 = SOMBRE[d - 1]
                    for b in range(8):
                        a = int(a0 + (SOMBRE[d] - a0) * (b + 1) / 8)
                        im.alpha_composite(Image.new('RGBA', (T, 4), (*dk(th['sol'], .8), a)), (x * T, y * T + b * 4))
                if not lf: put(8, x, y)
                if not rt: put(9, x, y)
                if not dn:
                    put(10, x, y)
                    if y + 1 < R and at(x, y + 1) == 0: put(11, x, y + 1)
                if not up: put([4, 5, 6, 7][(0 if lf else 1) + (0 if rt else 2)], x, y)
                if v == 4: put(21, x, y)
            elif v == 2:
                l, r = at(x - 1, y) != 2, at(x + 1, y) != 2
                put(15 if l and r else 12 if l else 14 if r else 13, x, y)
            elif v == 3:
                put(16 + (h2(x, y) > .5), x, y)
                if th['danger'] == 'liquide' or th.get('danger_lueur'):
                    ImageDraw.Draw(glow).rectangle([x * T, y * T + 10, x * T + T, y * T + T], fill=(*th['danger_c'][2], 90))
    for y in range(1, R):
        for x in range(C):
            if grid[y][x] == 1 and at(x, y - 1) == 0:
                r = h2(x * 3, y * 5)
                if r > .8: put(19, x, y - 1)
                elif r > .62: put(20, x, y - 1)
                elif r > .3: put(18, x, y - 1)
                if r > .62 and th.get('lueur_deco'):
                    ImageDraw.Draw(glow).ellipse([x * T - 6, y * T - 34, x * T + 38, y * T + 4], fill=(*th['lueur_deco'], 80))
    im = Image.alpha_composite(im, glow.filter(ImageFilter.GaussianBlur(10)))
    im.alpha_composite(KAIRO.crop((0, 0, 48, 48)), (4 * T - 4, 13 * T - 48 + 2))
    im.alpha_composite(KAIRO.crop((48 * 5, 0, 48 * 6, 48)) if KAIRO.width >= 48 * 6 else KAIRO.crop((0, 0, 48, 48)), (13 * T, 12 * T - 48 - 30))
    im.alpha_composite(ENN['gobelin'].crop((0, 0, 48, 48)).transpose(Image.FLIP_LEFT_RIGHT), (33 * T, 14 * T - 48 + 2))
    im.alpha_composite(ENN['chauve_souris'].crop((0, 0, 48, 48)), (19 * T, 5 * T))
    if th.get('voile'):
        im.alpha_composite(Image.new('RGBA', im.size, (*th['voile'][:3], th['voile'][3])))
    return im, TI


# ------------------------------------------------------------------ les 10 ambiances
AMB = [
    dict(id='01-mines-cristal', nom='Les Mines de Cristal', ton='Souterrain · sombre bleu-violet, cristaux rose-rouge',
         meca='Nacelles mobiles pendues à des chaînes + cristaux de givre qui s\'effritent.',
         interieur=True, sol=(60, 54, 86), motif='pierre', acc=(226, 62, 108), dessus='arete', dessus_c=((74, 68, 100), (28, 25, 42), (146, 138, 176)),
         pendant='stalactites', pendant_c=(45, 41, 66), plat='bois', plat_c=((94, 64, 40), (64, 42, 28), (128, 90, 56)),
         danger='pics', danger_c=((226, 62, 108), (140, 28, 74), (255, 140, 176)), danger_lueur=True, deco=['cailloux', 'cristaux', 'lanterne'], lueur_deco=(255, 90, 140),
         ciel=((10, 9, 20), (18, 14, 30)), couches=[('piliers', (16, 14, 28))], particules='cristaux'),
    dict(id='02-marais-brumes', nom='Le Marais des Brumes', ton='Extérieur crépuscule · vert-brun, eau empoisonnée, brume',
         meca='Nénuphars qui coulent si on reste dessus + brume qui cache le chemin (lucioles = repères).',
         interieur=False, sol=(66, 58, 40), motif='terre', acc=(180, 230, 90), dessus='mousse', dessus_c=((70, 104, 52), (110, 150, 70), (170, 210, 110)),
         pendant='racines', pendant_c=(60, 80, 44), plat='feuille', plat_c=((70, 150, 80), (40, 96, 54), (150, 220, 140)),
         danger='liquide', danger_c=((70, 110, 40), (110, 160, 50), (170, 230, 80)), deco=['roseaux', 'champignon', 'fleurs'], lueur_deco=(180, 255, 120),
         ciel=((40, 50, 60), (90, 96, 80)), couches=[('arbres_morts', (46, 56, 58)), ('arbres_morts', (30, 38, 38))], particules='lucioles', brume=(200, 220, 200)),
    dict(id='03-iles-celestes', nom='Les Îles Célestes', ton='Ciel du matin · pierre blanche, or, nuages',
         meca='Courants d\'air qui propulsent Kairo vers le haut + nuages qui s\'évaporent après un saut.',
         interieur=False, sol=(196, 186, 166), motif='briques', acc=(230, 180, 70), dessus='herbe', dessus_c=((96, 170, 90), (140, 210, 110), (200, 240, 160)),
         pendant='lianes', pendant_c=(90, 150, 80), plat='nuage', plat_c=((246, 246, 255), (190, 200, 230), (255, 255, 255)),
         danger='pics', danger_c=((120, 200, 255), (60, 120, 200), (230, 250, 255)), danger_lueur=True, deco=['colonne', 'fleurs', 'herbe'],
         ciel=((110, 170, 240), (250, 200, 190)), couches=[('nuages', (240, 236, 250)), ('iles', (150, 150, 170))], particules='plumes', astre=(1100, 90, 26, (255, 240, 200))),
    dict(id='04-coeur-volcan', nom='Le Cœur du Volcan', ton='Souterrain brûlant · basalte noir, lave, braises',
         meca='Geysers de lave à rythme fixe + plates-formes de pierre qui s\'enfoncent dans la lave.',
         interieur=True, sol=(46, 38, 40), motif='basalte', acc=(255, 120, 40), dessus='dalle', dessus_c=((70, 60, 60), (30, 24, 26), (110, 96, 92)),
         pendant='stalactites', pendant_c=(40, 32, 34), plat='metal', plat_c=((80, 74, 80), (40, 36, 42), (140, 130, 130)),
         danger='liquide', danger_c=((240, 90, 20), (255, 200, 60), (255, 150, 40)), deco=['os', 'brasero', 'cailloux'], lueur_deco=(255, 140, 40),
         ciel=((40, 10, 8), (110, 30, 10)), couches=[('stalactites', (30, 14, 14)), ('piliers', (24, 12, 12)), ('lave_lointaine', (0, 0, 0))], particules='braises'),
    dict(id='05-pics-geles', nom='Les Pics Gelés', ton='Montagne de nuit · neige, glace, aurore',
         meca='Sol de glace glissant + glaçons qui tombent du plafond quand Kairo passe dessous.',
         interieur=False, sol=(120, 140, 170), motif='glace', acc=(140, 220, 255), dessus='neige', dessus_c=((236, 242, 252), (160, 190, 220), (255, 255, 255)),
         pendant='glacons', pendant_c=(180, 220, 245), plat='glace', plat_c=((170, 220, 245), (100, 150, 200), (235, 250, 255)),
         danger='pics', danger_c=((190, 230, 255), (110, 160, 210), (250, 255, 255)), deco=['sapin', 'cailloux', 'cristaux'], lueur_deco=(140, 220, 255),
         ciel=((10, 16, 40), (50, 70, 110)), couches=[('montagnes', (50, 64, 96)), ('sapins', (24, 40, 56))], particules='flocons', aurore=True, neige_sommets=True),
    dict(id='06-temple-sables', nom='Le Temple des Sables', ton='Désert au couchant · grès ocre, temple, soleil',
         meca='Sables mouvants qui aspirent lentement + dalles piégées qui lancent des fléchettes.',
         interieur=False, sol=(196, 140, 80), motif='briques', acc=(70, 170, 190), dessus='sable', dessus_c=((236, 196, 130), (180, 130, 76), (250, 228, 170)),
         pendant='racines', pendant_c=(150, 104, 60), plat='pierre', plat_c=((210, 160, 100), (150, 100, 60), (240, 200, 140)),
         danger='pieux', danger_c=((120, 110, 110), (70, 60, 60), (220, 210, 200)), deco=['cactus', 'colonne', 'os'],
         ciel=((250, 150, 70), (250, 220, 150)), couches=[('temple', (200, 120, 80)), ('dunes', (214, 150, 90))], particules='poussiere', astre=(380, 210, 40, (255, 230, 150))),
    dict(id='07-cite-engloutie', nom='La Cité Engloutie', ton='Sous l\'eau · ruines bleu-vert, corail, bulles',
         meca='Courants marins qui poussent Kairo + bulles d\'air géantes sur lesquelles on rebondit.',
         interieur=False, sol=(50, 100, 110), motif='briques', acc=(250, 110, 130), dessus='corail', dessus_c=((80, 140, 130), (240, 110, 140), (180, 240, 220)),
         pendant='algues', pendant_c=(60, 140, 90), plat='pierre', plat_c=((70, 130, 130), (40, 90, 96), (120, 190, 180)),
         danger='pics', danger_c=((120, 60, 150), (70, 30, 100), (210, 150, 255)), deco=['corail', 'coquillage', 'roseaux'], lueur_deco=(120, 230, 255),
         ciel=((10, 50, 80), (20, 110, 130)), couches=[('ruines_eau', (20, 70, 96)), ('ruines_eau', (14, 56, 76))], particules='bulles', voile=(40, 140, 200, 28)),
    dict(id='08-bois-lueurs', nom='Le Bois des Lueurs', ton='Nuit magique · champignons géants lumineux',
         meca='Champignons rebondissants (super-saut) + spores lumineuses qui révèlent des plates-formes invisibles.',
         interieur=False, sol=(56, 40, 70), motif='terre', acc=(90, 240, 220), dessus='mousse', dessus_c=((60, 110, 120), (90, 200, 200), (190, 255, 240)),
         pendant='lianes', pendant_c=(70, 140, 150), plat='champignon', plat_c=((200, 70, 140), (120, 30, 90), (255, 200, 230)),
         danger='pics', danger_c=((120, 50, 140), (70, 20, 90), (240, 120, 255)), deco=['champignon', 'herbe', 'fleurs'], lueur_deco=(90, 240, 220),
         ciel=((14, 10, 34), (40, 24, 70)), couches=[('champis_geants', (44, 30, 74)), ('champis_geants', (28, 18, 50))], particules='spores'),
    dict(id='09-necropole', nom='La Nécropole Hantée', ton='Nuit gothique · pierre grise, tombes, lune verte',
         meca='Plates-formes spectrales qui apparaissent et disparaissent en rythme + fantômes qui traversent les murs.',
         interieur=False, sol=(80, 84, 92), motif='briques', acc=(120, 255, 180), dessus='herbe', dessus_c=((70, 80, 56), (110, 120, 80), (150, 160, 110)),
         pendant='racines', pendant_c=(60, 60, 60), plat='pierre', plat_c=((110, 114, 124), (64, 66, 74), (150, 154, 166)),
         danger='pieux', danger_c=((90, 86, 90), (50, 46, 50), (200, 196, 200)), deco=['tombe', 'bougie', 'os'], lueur_deco=(255, 200, 100),
         ciel=((12, 20, 24), (40, 56, 60)), couches=[('tours', (30, 40, 46)), ('tours', (20, 26, 30))], particules='feux_follets', astre=(1000, 80, 30, (200, 255, 210)), brume=(150, 200, 180)),
    dict(id='10-tour-horloger', nom='La Tour de l\'Horloger', ton='Intérieur mécanique · laiton, bois, engrenages',
         meca='Engrenages géants qui tournent (plates-formes rotatives) + pistons qui écrasent en rythme.',
         interieur=True, sol=(110, 76, 50), motif='briques', acc=(230, 190, 90), dessus='dalle', dessus_c=((170, 130, 60), (90, 64, 30), (240, 210, 120)),
         pendant='chaines', pendant_c=(150, 120, 70), plat='metal', plat_c=((180, 140, 70), (110, 80, 40), (240, 210, 130)),
         danger='pics', danger_c=((170, 170, 180), (100, 100, 110), (240, 240, 250)), deco=['rouage', 'bougie', 'lanterne'], lueur_deco=(255, 200, 110),
         ciel=((40, 26, 20), (70, 46, 30)), couches=[('engrenages', (60, 40, 28)), ('engrenages', (80, 56, 36))], particules='poussiere'),
]

NOMS = ['remplissage A', 'B', 'C', 'D', 'dessus', 'dessus g', 'dessus d', 'dessus seul', 'bord g', 'bord d', 'dessous', 'pendant',
        'plate-forme g', 'plate-forme', 'plate-forme d', 'plate-forme seule', 'danger A', 'danger B', 'déco 1', 'déco 2', 'déco 3', 'faux mur']

F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
fnt = lambda n, b=False: ImageFont.truetype(FB if b else F, n)


def planche(th, i):
    sc, TI = scene(th)
    Z = 2; W = sc.width * Z + 80
    pl = Image.new('RGB', (W, 2000), (30, 36, 52)); d = ImageDraw.Draw(pl)
    d.text((40, 26), f'Ambiance {i} / 10 — {th["nom"]}', font=fnt(42, True), fill=(79, 190, 255))
    d.text((42, 84), th['ton'], font=fnt(24), fill=(200, 206, 220))
    d.text((42, 120), 'Mécanique proposée : ' + th['meca'], font=fnt(24, True), fill=(255, 210, 120))
    y = 170
    pl.paste(sc.resize((sc.width * Z, sc.height * Z), Image.NEAREST), (40, y)); y += sc.height * Z + 24
    d.text((40, y), 'Tuiles 32 × 32 (×2) — même logique d\'autotile que la forêt', font=fnt(22), fill=(160, 166, 185)); y += 36
    for k, t in enumerate(TI):
        x = 40 + k * (T * 2 + 14)
        d.rectangle([x, y, x + T * 2, y + T * 2], fill=(16, 18, 28)); pl.paste(t.resize((T * 2, T * 2), Image.NEAREST), (x, y), t.resize((T * 2, T * 2), Image.NEAREST))
    y += T * 2 + 30
    return pl.crop((0, 0, W, y)), sc


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    vign = []
    for i, th in enumerate(AMB, 1):
        pl, sc = planche(th, i)
        pl.save(f'{out}/ambiance_{th["id"]}.png', optimize=True)
        vign.append((th, sc)); print(th['id'], pl.size)
    # vue d'ensemble 2 colonnes
    vw, vh = 700, int(700 * vign[0][1].height / vign[0][1].width)
    ov = Image.new('RGB', (40 + 2 * (vw + 40), 120 + 5 * (vh + 70)), (30, 36, 52)); d = ImageDraw.Draw(ov)
    d.text((40, 30), 'Niveau 2 — 10 ambiances possibles (vue d\'ensemble)', font=fnt(40, True), fill=(79, 190, 255))
    for k, (th, sc) in enumerate(vign):
        x = 40 + (k % 2) * (vw + 40); y = 110 + (k // 2) * (vh + 70)
        d.text((x, y), f'{k + 1}. {th["nom"]}', font=fnt(26, True), fill=(230, 232, 240))
        ov.paste(sc.resize((vw, vh), Image.NEAREST).convert('RGB'), (x, y + 38))
    ov.save(f'{out}/00_vue_ensemble.png', optimize=True)
