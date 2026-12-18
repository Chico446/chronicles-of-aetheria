"""Outils pixel art communs (ennemis + tuiles) - Chronicles of Aetheria."""
import numpy as np
from PIL import Image, ImageDraw

OUT = (26, 18, 32)  # contour, identique à Kairo


class Spr:
    """Image RGBA en tableau ; couleurs = tuples RGB (ou None)."""

    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), dtype=np.uint8)
        s.fx = np.zeros((h, w, 4), dtype=np.uint8)  # couche sans contour (lueurs)

    def px(s, x, y, c, fx=False, a=255):
        x, y = int(round(x)), int(round(y))
        t = s.fx if fx else s.a
        if 0 <= x < s.w and 0 <= y < s.h and c is not None:
            t[y, x] = (*c, a)

    def get(s, x, y):
        if 0 <= x < s.w and 0 <= y < s.h:
            return s.a[y, x, 3] > 0
        return False

    def rect(s, x0, y0, x1, y1, c, fx=False):
        for y in range(min(y0, y1), max(y0, y1) + 1):
            for x in range(min(x0, x1), max(x0, x1) + 1):
                s.px(x, y, c, fx)

    def _mask(s, draw):
        m = Image.new('1', (s.w, s.h), 0)
        draw(ImageDraw.Draw(m))
        ys, xs = np.nonzero(np.array(m))
        return xs, ys

    def poly(s, pts, c, fx=False):
        xs, ys = s._mask(lambda d: d.polygon(pts, fill=1, outline=1))
        for x, y in zip(xs, ys):
            s.px(x, y, c, fx)

    def ell(s, cx, cy, rx, ry, c, fx=False):
        xs, ys = s._mask(lambda d: d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=1, outline=1))
        for x, y in zip(xs, ys):
            s.px(x, y, c, fx)

    def line(s, x0, y0, x1, y1, c, w=1, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(int(n) + 1):
            x = round(x0 + (x1 - x0) * i / n)
            y = round(y0 + (y1 - y0) * i / n)
            for dx in range(w):
                for dy in range(w):
                    s.px(x + dx - w // 2, y + dy - w // 2, c, fx)

    def shade(s, fn, c):
        """Recolore les pixels opaques pour lesquels fn(x, y, rgb) est vrai."""
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y, x, 3] and fn(x, y, tuple(s.a[y, x, :3])):
                    s.a[y, x, :3] = c

    def outline(s, col=OUT):
        a = s.a
        op = a[:, :, 3] > 0
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if op[y, x]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < s.w and 0 <= Y < s.h and op[Y, X] and tuple(a[Y, X, :3]) != col:
                        add.append((x, y))
                        break
        for x, y in add:
            a[y, x] = (*col, 255)

    def image(s):
        im = Image.fromarray(s.a.copy(), 'RGBA')
        fx = Image.fromarray(s.fx.copy(), 'RGBA')
        im.alpha_composite(fx)
        return im


def paste(dst, src):
    """Colle src (déjà contourée) sur dst."""
    m = src.a[:, :, 3] > 0
    dst.a[m] = src.a[m]
