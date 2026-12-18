"""Scène d'essai des Mines de Cristal (même autotile que le jeu) + planche de présentation."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tuiles_mine import tuiles, NOMS, T, feuille
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, random
TI = tuiles()
def h2(x, y):
    n = ((x * 374761393) + (y * 668265263)) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296
SOMBRE = [0, 70, 120, 155, 175]
G = """
11111111111111111111111111111111111111111111
11111111111111111111111111111111111111111111
11110000000011111111000000000000000000001111
11100000000000111100000000000000000000000111
11000000000000000000000000000000000000000011
10000000000000000000000000000000000000000001
10000000000000000000000000000000000000000001
10000000000000000000000000000222200000000001
10000000000000000000000000000000000000000001
10000000000000000000000555000000000000000001
10000000000000000000000000000000000000011111
11110000000000000000000000000000000000111111
11111000000000000000000000000000000000111111
11111100000000000000000000000000000004111111
11111111111110000000000000000011111111111111
11111111111111333333333333333311111111111111
11111111111111111111111111111111111111111111
"""
grid = [[int(c) for c in l] for l in G.strip().split('\n')]
R, C = len(grid), len(grid[0])
at = lambda x, y: grid[y][x] if 0 <= y < R and 0 <= x < C else 1
vis = lambda v: v in (1, 4)
def fond(w, h):
    im = Image.new('RGBA', (w, h), (10, 9, 20, 255)); d = ImageDraw.Draw(im)
    for y in range(h):  # dégradé
        t = y / h; d.line([(0, y), (w, y)], fill=(int(9 + 6 * t), int(8 + 4 * t), int(18 + 8 * t), 255))
    r = random.Random(3)
    for i in range(7):  # piliers lointains
        x = r.randrange(0, w); ww = r.randrange(30, 70)
        d.rectangle([x, 0, x + ww, h], fill=(16, 14, 28, 255))
    for i in range(40):  # cristaux lointains lumineux
        x, y = r.randrange(w), r.randrange(h); s = r.randrange(2, 5)
        d.polygon([(x, y - s * 2), (x + s, y), (x, y + s), (x - s, y)], fill=(120, 40, 80, 255))
    # rails et étais en arrière-plan
    for x in range(40, w, 180):
        d.rectangle([x, 60, x + 6, h], fill=(30, 24, 30, 255)); d.rectangle([x - 20, 60, x + 26, 66], fill=(30, 24, 30, 255))
    return im
im = fond(C * T, R * T)
glow = Image.new('RGBA', im.size, (0, 0, 0, 0))
put = lambda i, x, y: im.alpha_composite(TI[i], (x * T, y * T))
for y in range(R):
    for x in range(C):
        v = grid[y][x]
        if vis(v):
            up, dn, lf, rt = vis(at(x, y-1)), vis(at(x, y+1)), vis(at(x-1, y)), vis(at(x+1, y))
            d = 0
            while d < 4 and vis(at(x, y-d-1)): d += 1
            put(int(h2(x, y) * 4), x, y)
            if d:
                a0 = SOMBRE[d - 1]
                for b in range(8):
                    a = int(a0 + (SOMBRE[d] - a0) * (b + 1) / 8)
                    im.alpha_composite(Image.new('RGBA', (T, 4), (8, 6, 14, a)), (x*T, y*T + b*4))
            if not lf: put(8, x, y)
            if not rt: put(9, x, y)
            if not dn:
                put(10, x, y)
                if y + 1 < R and at(x, y+1) == 0: put(11, x, y+1)
            if not up: put([4, 5, 6, 7][(0 if lf else 1) + (0 if rt else 2)], x, y)
            if v == 4: put(21, x, y)
        elif v == 2:
            l, r = at(x-1, y) != 2, at(x+1, y) != 2
            put(15 if l and r else 12 if l else 14 if r else 13, x, y)
        elif v == 3: put(16 + (h2(x, y) > .5), x, y)
        elif v == 5: put(23 if x == 24 else 22, x, y)
for y in range(1, R):
    for x in range(C):
        if grid[y][x] == 1 and at(x, y-1) == 0:
            r = h2(x*3, y*5)
            if r > .8: put(19, x, y-1); ImageDraw.Draw(glow).ellipse([x*T-10, y*T-36, x*T+42, y*T+8], fill=(255, 80, 130, 70))
            elif r > .62: put(20, x, y-1); ImageDraw.Draw(glow).ellipse([x*T, y*T-30, x*T+32, y*T], fill=(255, 180, 80, 80))
            elif r > .3: put(18, x, y-1)
# nacelles mobiles (chaîne jusqu'au plafond)
for nx, ny in ((8, 10), (30, 11)):
    put(24, nx, ny); put(25, nx + 1, ny)
    for cy in range(2, ny): im.alpha_composite(TI[26], (nx * T + 16, cy * T))
glow = glow.filter(ImageFilter.GaussianBlur(10))
im = Image.alpha_composite(im, glow)
K = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../kairo/kairo_sheet_48.png'))
im.alpha_composite(K.crop((0, 0, 48, 48)), (4 * T, 13 * T - 48 + 2 + 0))
im.alpha_composite(K.crop((0, 0, 48, 48)), (8 * T + 8, 10 * T - 48 + 4))
E = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../ennemis-decor/chauve_souris_48.png'))
im.alpha_composite(E.crop((0, 0, 48, 48)), (19 * T, 5 * T))
im.save('/tmp/scene_mine.png')

# ---------- planche ----------
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = lambda n, b=False: ImageFont.truetype(FB if b else F, n)
BG = (30, 36, 52); CY = (79, 190, 255); TX = (230, 232, 240); GR = (160, 166, 185)
W = 2700
pl = Image.new('RGBA', (W, 4000), BG); dr = ImageDraw.Draw(pl)
dr.text((40, 30), 'Niveau 2 : les Mines de Cristal — tuiles pixel art (planche v1)', font=f(40, True), fill=CY)
dr.text((42, 86), 'Même méthode que la forêt (32 × 32 px, autotile en couches). Roche bleu-violet, cristaux rose-rouge du Geôlier = danger, givre bleu pâle = cristal fragile.', font=f(22), fill=GR)
y = 150; tsh = feuille(); Z2 = 3
for i, nm in enumerate(NOMS):
    c, r = i % 10, i // 10
    fr = tsh.crop(((i % 8) * T, (i // 8) * T, (i % 8) * T + T, (i // 8) * T + T)).resize((T * Z2, T * Z2), Image.NEAREST)
    px_, py_ = 40 + c * (T * Z2 + 40), y + r * (T * Z2 + 54)
    dr.rectangle([px_, py_, px_ + T * Z2, py_ + T * Z2], fill=(16, 14, 28)); pl.alpha_composite(fr, (px_, py_))
    dr.text((px_, py_ + T * Z2 + 6), nm, font=f(17), fill=CY if i >= 22 else GR)
y += 3 * (T * Z2 + 54) + 10
dr.text((40, y), 'Nouveau (en bleu) : givre = s\'effrite 0,5 s après que Kairo s\'y pose, repousse 3 s plus tard · nacelle = plate-forme mobile pendue à une chaîne.', font=f(22), fill=TX); y += 60
dr.text((40, y), 'Mise en situation (×2, Kairo à l\'échelle du jeu, fond provisoire)', font=f(30, True), fill=TX); y += 50
sc = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
pl.alpha_composite(sc, (40, y)); y += sc.height + 40
pl = pl.crop((0, 0, W, y)); pl.convert('RGB').save(sys.argv[1]); print(pl.size)
