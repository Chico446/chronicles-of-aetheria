"""Geôlier de Cristal - boss final de la forêt d'Aetheria (design original).
Cadres 96x96 (2x Kairo), regarde vers la DROITE, pieds en y=94.
Code couleur : ennemi = tons chauds, yeux orange ; cristaux rouge-rose (même rose que les ronces du décor)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr, paste, OUT
from PIL import Image

IR, IRd, IRl, IRk = (80, 70, 86), (52, 44, 60), (132, 120, 140), (32, 27, 40)   # fer bleui
RU = (120, 66, 44)                                                              # rouille
CRY, CRYd, CRYl, CRYw = (226, 62, 108), (140, 28, 74), (255, 140, 176), (255, 220, 232)  # cristal
HEA, HEAc = (255, 120, 60), (255, 236, 170)                                     # cœur (orange)
EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)
BR0, BR1, BR2 = (46, 22, 52), (26, 14, 30), (255, 77, 109)                     # ronces (= tuiles)
CL, CLd = (86, 34, 46), (58, 22, 34)                                            # cape lie-de-vin
GO, GOd = (214, 168, 74), (150, 108, 46)                                        # trousseau de clés
BO = (232, 220, 186)


def cristal(s, x, y, h, w, ang, lum=0, fx=False):
    """Prisme de cristal : base (x, y), hauteur h, demi-largeur w, angle (0 = vertical, + = vers la droite)."""
    dx, dy = math.sin(ang), -math.cos(ang)
    px_, py_ = -dy, dx
    tip = (x + dx * h, y + dy * h)
    a = (x + px_ * w, y + py_ * w); b = (x - px_ * w, y - py_ * w)
    a2 = (a[0] + dx * h * .7, a[1] + dy * h * .7); b2 = (b[0] + dx * h * .7, b[1] + dy * h * .7)
    s.poly([a, a2, tip, b2, b], CRY if not lum else CRYl, fx)
    s.poly([(x, y), (x + dx * h * .7, y + dy * h * .7), tip, b2, b], CRYd if not lum else CRY, fx)
    s.line(a[0] * .4 + x * .6, a[1] * .4 + y * .6, tip[0] * .8 + x * .2 + px_ * w * .3, tip[1] * .8 + y * .2 + py_ * w * .3, CRYl if not lum else CRYw, 1, fx)


def ronce(s, pts, epines=True, seed=0):
    for p, q in zip(pts, pts[1:]):
        s.line(p[0], p[1], q[0], q[1], BR0, 2)
    for i, (p, q) in enumerate(zip(pts, pts[1:])):
        mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
        s.px(mx, my - 1, BR1)
        if epines and (i + seed) % 2 == 0:
            s.px(mx + 1, my - 2, BR2); s.px(mx - 2, my + 1, BR2)


def geolier(etat='marche', ph=0):
    """etat : marche (ph 0..3), prepare, charge, choc (étourdi, cœur visible), ronces (frappe le sol), defaite."""
    s = Spr(96, 96)
    by = 94
    bob = {'marche': [0, -1, 0, -1][ph % 4], 'prepare': 3, 'charge': 2, 'choc': 4, 'ronces': 8, 'defaite': 14}[etat]
    L = {'marche': 0, 'prepare': -4, 'charge': 8, 'choc': -6, 'ronces': 5, 'defaite': -2}[etat]   # penché
    st = [3, 0, -3, 0][ph % 4] if etat == 'marche' else {'charge': 6, 'prepare': 4}.get(etat, 0)
    eye = RED if etat in ('prepare', 'charge') else ((120, 70, 40) if etat in ('choc', 'defaite') else EYE)
    lum = etat in ('prepare', 'charge')

    # ---- cape déchirée (arrière-plan) ----
    cy0 = 36 + bob
    flot = [0, 1, 2, 1][ph % 4] + (6 if etat == 'charge' else 0)
    cape = [(30 + L, cy0), (22 + L - flot, cy0 + 20), (16 - flot, 80 + bob // 2), (22 - flot, 84), (26 - flot, 78 + bob // 2),
            (30 - flot // 2, 86), (36, 80), (40 + L // 2, cy0 + 10)]
    if etat == 'defaite':
        cape = [(28, 74), (12, 86), (14, 92), (40, 92), (44, 80)]
    s.poly(cape, CL)
    s.poly([(p[0] + 3, p[1]) for p in cape[1:4]] + [(30 + L, cy0 + 8)], CLd)

    if etat == 'defaite':
        return defaite(s)

    # ---- jambes (arrière sombre, avant) ----
    for lx, sg, c, cd in ((38, -1, IRd, IRk), (56, 1, IR, IRd)):
        x = lx + st * sg + (L // 3 if sg > 0 else 0)
        top = 72 + bob
        s.poly([(x - 6, top), (x + 6, top), (x + 5, by - 4), (x - 5, by - 4)], c)
        s.rect(x - 8, by - 4, x + 8, by, cd)            # soleret massif
        s.rect(x - 8, by - 4, x + 7, by - 4, c)
        s.line(x - 4, top + 6, x + 4, top + 6, cd)        # genouillère
        s.px(x + 2, top + 5, IRl if sg > 0 else IR)
        ronce(s, [(x - 6, top + 10), (x + 6, top + 14), (x - 5, top + 18)], seed=sg)

    # ---- bras arrière (dans l'ombre) ----
    if etat == 'ronces':
        ax, ay = 26 + L, by - 2
    elif etat == 'charge':
        ax, ay = 16, 66 + bob
    elif etat == 'choc':
        ax, ay = 22, 82
    else:
        ax, ay = 26 + L - st, 80 + bob
    sx, sy = 34 + L, 42 + bob
    s.line(sx, sy, (sx + ax) // 2 - 2, (sy + ay) // 2, IRd, 7)
    s.line((sx + ax) // 2 - 2, (sy + ay) // 2, ax, ay - 4, IRd, 6)
    s.ell(ax, ay - 3, 6, 5, IRk)

    # ---- torse : tonneau de fer bossu ----
    T = [(26 + L, 46), (32 + L, 34), (46 + L, 28), (62 + L, 30), (72 + L, 42), (70 + L // 2, 66), (62, 76), (34, 76), (26 + L // 2, 62)]
    s.poly([(x, y + bob) for x, y in T], IR)
    s.poly([(x, y + bob) for x, y in [(26 + L, 46), (32 + L, 34), (40 + L, 31), (36 + L, 50), (38, 76), (34, 76), (26 + L // 2, 62)]], IRd)
    s.line(46 + L, 29 + bob, 62 + L, 31 + bob, IRl)
    s.line(63 + L, 32 + bob, 71 + L, 42 + bob, IRl)
    for yy in (50, 60):                                   # cerclages + rivets
        s.line(30 + L, yy + bob, 70 + L // 2, yy + bob - 2, IRk)
        for xx in range(36, 68, 6):
            s.px(xx + L * .7, yy + bob - 1, IRl)
    s.px(58 + L, 62 + bob, RU); s.px(59 + L, 63 + bob, RU); s.px(40 + L, 54 + bob, RU)
    # ceinture + trousseau de clés
    s.rect(32, 70 + bob, 66, 73 + bob, IRk)
    s.rect(46, 70 + bob, 49, 73 + bob, GOd)
    kx, ky = 42, 74 + bob
    s.ell(kx, ky + 2, 3, 3, GO); s.ell(kx, ky + 2, 1, 1, None)
    s.a[ky + 1:ky + 4, kx - 1:kx + 2] = 0
    s.line(kx - 2, ky + 5, kx - 3, ky + 10, GO); s.px(kx - 4, ky + 10, GO); s.px(kx - 4, ky + 8, GO)
    s.line(kx + 2, ky + 5, kx + 3, ky + 9, GOd); s.px(kx + 4, ky + 9, GOd)

    # ---- cage du cœur (poitrine) ----
    cx, cyy = 46 + L, 50 + bob
    if etat == 'choc':
        s.rect(cx - 7, cyy - 8, cx + 7, cyy + 8, IRk)
        s.ell(cx, cyy, 5, 6, (80, 20, 40))
    else:
        s.rect(cx - 7, cyy - 8, cx + 7, cyy + 8, IRd)
        s.rect(cx - 6, cyy - 7, cx + 6, cyy + 7, IR)
        s.line(cx - 6, cyy - 7, cx + 6, cyy - 7, IRl)
        for xx in (cx - 3, cx, cx + 3):
            s.line(xx, cyy - 6, xx, cyy + 6, IRk)
        s.rect(cx - 2, cyy + 1, cx + 2, cyy + 4, GOd)          # cadenas
        s.px(cx, cyy + 2, IRk); s.px(cx, cyy + 3, IRk)
        s.line(cx - 1, cyy, cx - 1, cyy - 1, GO); s.line(cx + 1, cyy, cx + 1, cyy - 1, GO); s.px(cx, cyy - 2, GO)

    # ---- tête : heaume-masque enfoncé entre les épaules ----
    hx, hy = 63 + L + (4 if etat == "charge" else 0), 27 + bob + (6 if etat == 'charge' else 0) + (2 if etat == 'choc' else 0)
    s.ell(hx, hy, 9, 8, IR)
    s.ell(hx - 2, hy + 2, 7, 6, IRd)
    s.ell(hx + 1, hy - 1, 7, 6, IR)
    s.line(hx - 3, hy - 7, hx + 5, hy - 6, IRl)
    s.rect(hx - 2, hy - 1, hx + 9, hy + 2, IRk)               # fente
    s.rect(hx + 1, hy, hx + 8, hy + 1, eye)
    if etat not in ('choc',):
        s.px(hx + 3, hy, EYEc if eye == EYE else (255, 200, 190)); s.px(hx + 7, hy, EYEc if eye == EYE else (255, 200, 190))
    s.line(hx + 6, hy + 4, hx + 9, hy + 4, IRk)                # mâchoire
    for xx in range(hx + 2, hx + 9, 2):
        s.px(xx, hy + 5, IRl)

    # ---- couronne de cristaux (tête + bosse du dos) ----
    s.outline()
    C = Spr(96, 96)
    if etat == 'charge':
        cristal(C, hx + 4, hy - 6, 12, 3, 1.25, lum); cristal(C, hx, hy - 7, 10, 2, 0.9, lum)
    else:
        cristal(C, hx + 1, hy - 6, 11, 3, 0.25, lum); cristal(C, hx - 5, hy - 5, 8, 2, -0.35, lum); cristal(C, hx + 6, hy - 4, 6, 2, 0.8, lum)
    bx, byy = 38 + L, 34 + bob
    crack = etat == 'choc'
    for (ox, oy, h, w, a) in ((0, 0, 18, 4, -0.3), (-7, 5, 13, 3, -0.8), (7, -2, 12, 3, 0.15), (-12, 12, 9, 3, -1.2)):
        cristal(C, bx + ox, byy + oy, h - (4 if crack else 0), w, a, lum)
    C.outline()
    paste(s, C)

    # ---- bras avant (pièce séparée) : gantelet + menotte + chaîne brisée ----
    A = Spr(96, 96)
    sx, sy = 68 + L, 42 + bob
    if etat == 'ronces':
        ex, ey, fx_, fy_ = 74 + L, 64 + bob, 76 + L, by - 3
    elif etat == 'charge':
        ex, ey, fx_, fy_ = 58 + L, 60 + bob, 48 + L, 70 + bob
    elif etat == 'prepare':
        ex, ey, fx_, fy_ = 74, 46 + bob, 82, 32 + bob
    elif etat == 'choc':
        ex, ey, fx_, fy_ = 74, 66, 80, 86
    else:
        sw = [2, 0, -2, 0][ph % 4]
        ex, ey, fx_, fy_ = 70 + L + sw, 62 + bob, 72 + sw * 2, 82 + bob
    A.line(sx, sy, ex, ey, IRd, 7)
    A.line(sx + 1, sy, ex + 1, ey, IR, 5)
    A.line(ex, ey, fx_, fy_, IR, 10)
    A.line(ex - 3, ey + 1, fx_ - 3, fy_, IRd, 3)
    A.line(ex + 3, ey, fx_ + 3, fy_ - 2, IRl, 1)
    A.ell(sx, sy - 1, 9, 7, IR); A.ell(sx - 1, sy + 1, 8, 5, IRd); A.ell(sx + 1, sy - 2, 7, 4, IR); A.line(sx - 5, sy - 6, sx + 6, sy - 6, IRl)   # épaulière
    for k in (-4, 0, 4): A.px(sx + k, sy + 4, IRl)
    A.ell(fx_, fy_, 8, 7, IR); A.ell(fx_ - 1, fy_ + 1, 7, 6, IRd); A.ell(fx_ + 1, fy_ - 1, 6, 5, IR)   # poing
    A.line(fx_ - 3, fy_ - 5, fx_ + 3, fy_ - 6, IRl)
    for k in (-3, 0, 3):
        A.px(fx_ + 5, fy_ + k, IRl)
    # menotte au poignet
    mx, my = (ex + 2 * fx_) / 3, (ey + 2 * fy_) / 3
    A.ell(mx, my, 6, 4, IRk); A.ell(mx, my - 1, 5, 2, RU); A.line(mx - 4, my - 2, mx + 3, my - 2, (160, 96, 60))
    # chaîne brisée qui pend
    if etat != 'ronces':
        sway = [0, 2, 0, -2][ph % 4] if etat == 'marche' else (-6 if etat == 'charge' else 0)
        for i in range(4):
            lx, ly = mx - 3 - i * 1 - sway * i / 4, my + 4 + i * 4
            A.ell(lx, ly, 2, 2, IRl if i % 2 else IRd); A.px(lx, ly, None)
    ronce(A, [(sx - 4, sy + 6), (ex - 3, ey - 4), (ex + 4, ey + 3)], seed=1)
    if etat == 'ronces':  # ronces qui jaillissent autour du poing
        for dx_, h in ((-10, 12), (8, 16), (16, 9)):
            ronce(A, [(fx_ + dx_, by), (fx_ + dx_ + 2, by - h // 2), (fx_ + dx_ - 1, by - h)], seed=dx_)
            A.px(fx_ + dx_ - 1, by - h - 1, BR2)
    A.outline()
    paste(s, A)

    # ---- effets (sans contour) ----
    if etat == 'choc':  # cœur de cristal exposé + étoiles
        for r, c in ((7, (255, 90, 60)), (5, HEA), (3, (255, 190, 110))):
            s.ell(cx, cyy, r - 1, r, c, fx=True)
        s.px(cx - 1, cyy - 2, HEAc, fx=True); s.px(cx - 2, cyy - 1, HEAc, fx=True)
        # portes de la cage ouvertes
        s.rect(cx - 12, cyy - 8, cx - 9, cyy + 8, IR); s.line(cx - 12, cyy - 8, cx - 12, cyy + 8, IRk)
        s.rect(cx + 9, cyy - 8, cx + 12, cyy + 8, IR); s.line(cx + 12, cyy - 8, cx + 12, cyy + 8, IRk)
        s.rect(cx - 8, cyy - 8, cx - 8, cyy + 8, IRk); s.rect(cx + 8, cyy - 8, cx + 8, cyy + 8, IRk)
        for (ex_, ey_) in ((hx - 8, hy - 14), (hx + 2, hy - 18), (hx + 11, hy - 13)):
            s.px(ex_, ey_, (255, 230, 120), fx=True)
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                s.px(ex_ + d[0], ey_ + d[1], (255, 200, 80), fx=True)
    if etat == 'prepare':  # vapeur aux pieds + lueur des yeux
        for i in range(5):
            s.px(30 + i * 7, by - 2 - (i % 2) * 2, (200, 190, 200), fx=True, a=160)
    if etat == 'charge':  # traits de vitesse
        for yy in (40, 52, 64, 76):
            s.line(4, yy + bob, 14 + (yy % 3) * 3, yy + bob, (255, 200, 210), 1, fx=True)
    return s.image()


def defaite(s):
    """Effondré à genoux, cristaux brisés, cœur éteint."""
    by = 94
    # torse effondré
    T = [(24, 64), (30, 54), (46, 50), (64, 54), (74, 66), (70, 88), (28, 90)]
    s.poly(T, IR)
    s.poly([(24, 64), (30, 54), (38, 52), (36, 90), (28, 90)], IRd)
    s.line(46, 51, 64, 55, IRl)
    s.line(30, 74, 72, 72, IRk)
    # cage ouverte, cœur fissuré éteint
    cx, cy = 55, 68
    s.rect(cx - 6, cy - 7, cx + 6, cy + 7, IRk)
    s.ell(cx, cy, 4, 5, (110, 60, 60)); s.line(cx - 2, cy - 4, cx + 1, cy + 4, IRk)
    # tête tombée en avant
    hx, hy = 74, 70
    s.ell(hx, hy, 9, 8, IR); s.ell(hx - 2, hy + 2, 7, 6, IRd)
    s.rect(hx - 1, hy + 1, hx + 9, hy + 3, IRk); s.rect(hx + 2, hy + 2, hx + 8, hy + 2, (90, 60, 50))
    # bras au sol
    s.line(64, 60, 84, 84, IR, 7); s.ell(86, 88, 7, 5, IR); s.ell(85, 89, 6, 4, IRd)
    s.line(30, 64, 16, 86, IRd, 6); s.ell(14, 88, 6, 5, IRk)
    s.outline()
    C = Spr(96, 96)
    for (x, y, h, w, a) in ((36, 52, 7, 3, -0.4), (44, 50, 5, 3, 0.2), (72, 63, 5, 2, 0.6)):
        cristal(C, x, y, h, w, a)
    for (x, y) in ((50, 92), (58, 93), (20, 93), (90, 93)):   # éclats au sol
        C.poly([(x, y), (x + 2, y - 3), (x + 4, y)], CRY)
    C.outline()
    paste(s, C)
    ronce(s, [(26, 92), (40, 84), (56, 90), (70, 82)], seed=2)
    return s.image()


def ronce_sol(ph=0):
    """Ronce qui jaillit du sol (32x64) : 0 = sol qui craque (avertissement), 1 = pousse, 2 = pleine, 3 = flétrit.
    Plus claire que les ronces du décor pour rester lisible sur le fond sombre."""
    s = Spr(32, 64)
    by = 63
    TG, TGl, TGd = (104, 44, 98), (168, 80, 150), (58, 22, 56)     # tige
    if ph == 3:
        TG, TGl, TGd = (78, 52, 70), (110, 80, 100), (46, 30, 44)
    if ph == 0:   # fissure lumineuse dans le sol
        s.rect(5, 61, 27, 63, BR1)
        for x, y in ((6, 61), (9, 60), (12, 61), (15, 59), (18, 61), (21, 60), (24, 61), (26, 60)):
            s.px(x, y, BR2, fx=True); s.px(x, y + 1, CRYl, fx=True)
        s.px(15, 58, CRYw, fx=True); s.px(9, 59, BR2, fx=True); s.px(21, 59, BR2, fx=True)
        return s.image()
    H = {1: 26, 2: 58, 3: 44}[ph]
    for k, (ox, h) in enumerate(((-7, H * .55), (0, H), (7, H * .7))):
        x0 = 16 + ox
        pts = [(x0 + (2 if i % 2 else -2) * (1.4 if k == 1 else 1), by - h * i / 5) for i in range(6)]
        for p, q in zip(pts, pts[1:]):
            s.line(p[0], p[1], q[0], q[1], TG, 3 if k == 1 else 2)
        for p, q in zip(pts, pts[1:]):
            s.line(p[0] - 1, p[1], q[0] - 1, q[1], TGl, 1)
        tip = pts[-1]
        s.poly([(tip[0] - 2, tip[1] + 2), (tip[0], tip[1] - 6), (tip[0] + 2, tip[1] + 2)], TG)
        s.px(tip[0] - 1, tip[1] - 2, TGl)
        for i, p in enumerate(pts[1:-1]):
            d = 1 if i % 2 else -1
            s.poly([(p[0], p[1] - 1), (p[0] + d * 5, p[1] - 4), (p[0], p[1] + 1)], TGd)
            if ph != 3:
                s.px(p[0] + d * 5, p[1] - 4, BR2)
    s.rect(5, 60, 27, 63, BR1)
    s.outline()
    if ph != 3:
        for x, y in ((12, 40), (19, 24), (16, 50), (21, 44), (11, 52), (17, 12)):
            if y > by - H:
                s.px(x, y, BR2)
    return s.image()


def feuilles():
    G = [geolier('marche', i) for i in range(4)] + [geolier(e) for e in ('prepare', 'charge', 'choc', 'ronces', 'defaite')]
    R = [ronce_sol(i) for i in range(4)]
    def sheet(ims, w, h):
        sh = Image.new('RGBA', (w * len(ims), h), (0, 0, 0, 0))
        for i, im in enumerate(ims):
            sh.alpha_composite(im, (w * i, 0))
        return sh
    return {
        'geolier': (sheet(G, 96, 96), (96, 96), ['marche 1', 'marche 2', 'marche 3', 'marche 4', 'prépare la charge', 'charge', 'choc : cœur visible', 'appelle les ronces', 'vaincu']),
        'ronce_sol': (sheet(R, 32, 64), (32, 64), ['sol qui craque', 'pousse', 'pleine', 'flétrit']),
    }


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, (sh, t, _) in feuilles().items():
        sh.save(f'{out}/{n}_{t[0]}x{t[1]}.png')
