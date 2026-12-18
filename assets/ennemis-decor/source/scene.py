"""Rend une petite scène d'essai avec la même logique d'autotile que le jeu."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tuiles import tuiles, T
from PIL import Image, ImageDraw
TI = tuiles()
def h2(x, y):
    n = ((x * 374761393) + (y * 668265263)) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296
SOMBRE = [0, 70, 120, 155, 175]
def rendre(grid, bg):
    R, C = len(grid), len(grid[0])
    at = lambda x, y: grid[y][x] if 0 <= y < R and 0 <= x < C else (1 if y >= R else 0)
    vis = lambda v: v in (1, 4)
    im = Image.new('RGBA', (C * T, R * T), bg)
    put = lambda i, x, y: im.alpha_composite(TI[i], (x * T, y * T))
    for y in range(R):
        for x in range(C):
            v = grid[y][x]
            if vis(v):
                up, dn, lf, rt = vis(at(x, y-1)), vis(at(x, y+1)), vis(at(x-1, y)), vis(at(x+1, y))
                d = 0
                while d < 4 and vis(at(x, y-d-1)): d += 1
                put(int(h2(x, y) * 4), x, y)
                a0 = SOMBRE[max(d - 1, 0)] if d else 0
                if d:
                    for b in range(8):
                        a = int(a0 + (SOMBRE[d] - a0) * (b + 1) / 8)
                        im.alpha_composite(Image.new('RGBA', (T, 4), (8, 6, 10, a)), (x*T, y*T + b*4))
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
            elif v == 3:
                put(16 + (h2(x, y) > .5), x, y)
    for y in range(1, R):
        for x in range(C):
            if grid[y][x] == 1 and at(x, y-1) == 0:
                r = h2(x*3, y*5)
                if r > .86: put(19, x, y-1)
                elif r > .7: put(20, x, y-1)
                elif r > .35: put(18, x, y-1)
    return im
