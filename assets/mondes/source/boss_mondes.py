"""Boss des niveaux 3 à 11 (pixel art 96 x 96, designs originaux, regard vers la DROITE).
6 images par boss : 0-1 repos (respiration), 2 annonce (yeux rouges), 3 attaque, 4 épuisé (point faible visible), 5 vaincu.
Pieds à la rangée 93. Point faible = lueur dorée/orange bien visible sur l'image 4."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)
COEUR, COEURc = (255, 190, 60), (255, 250, 210)
F = 93
ETATS = ['repos0', 'repos1', 'annonce', 'attaque', 'epuise', 'vaincu']


def oeil(s, x, y, etat, r=2, c=None):
    x, y = int(round(x)), int(round(y))
    if etat == 'vaincu':
        s.line(x - 1, y - 1, x + r, y + r - 1, (40, 30, 40)); s.line(x + r, y - 1, x - 1, y + r - 1, (40, 30, 40)); return
    if etat == 'epuise':
        s.line(x - 1, y + 1, x + r, y + 1, (40, 30, 40)); return
    col = RED if etat == 'annonce' or etat == 'attaque' else (c or EYE)
    s.rect(x, y, x + r - 1, y + r - 1, col); s.px(x + r - 1, y, EYEc)


def coeur(s, x, y, r=4):
    x, y = int(x), int(y)
    s.ell(x, y, r + 2, r + 2, COEUR, fx=True); s.ell(x, y, r, r, COEURc, fx=True)


def respire(etat): return 1 if etat == 'repos1' else 0


# ---------------- 1. REINE CRAPAUDE (marais) ----------------
def reine_crapaude(etat):
    s = Spr(96, 96); b = respire(etat)
    V, Vd, Vl, Vv = (92, 140, 76), (58, 94, 52), (140, 186, 104), (214, 204, 140)
    if etat == 'vaincu':
        s.ell(48, F - 10, 34, 10, V); s.ell(48, F - 8, 24, 5, Vv); oeil(s, 66, F - 16, etat, 3)
        s.poly([(40, F - 20), (44, F - 28), (48, F - 22), (52, F - 28), (56, F - 20)], (200, 170, 60))
        s.outline(); return s.image()
    saut = etat == 'attaque'
    by = F - 22 - b - (8 if saut else 0)
    if saut:
        s.line(26, by + 14, 14, F - 2, Vd, 4); s.line(70, by + 14, 82, F - 2, Vd, 4)
    else:
        s.poly([(14, F), (24, by + 6), (36, F)], Vd); s.poly([(60, F), (72, by + 6), (84, F)], Vd)
    s.ell(48, by, 34, 20, V)
    s.ell(50, by + 8, 24, 10, Vv)
    for x, y in ((24, by - 10), (34, by - 14), (60, by - 12), (30, by + 2), (70, by - 4)): s.ell(x, y, 2, 2, Vd)
    s.ell(66, by - 20, 8, 8, V); s.ell(40, by - 20, 7, 7, Vd)
    oeil(s, 65, by - 23, etat, 4)
    # couronne de roseaux et lotus
    s.poly([(42, by - 26), (46, by - 38), (50, by - 28), (54, by - 40), (58, by - 28), (62, by - 38), (64, by - 24)], (200, 170, 60))
    s.ell(54, by - 40, 3, 2, (240, 140, 180))
    # bouche / langue
    if etat == 'annonce': s.ell(78, by - 2, 5, 3, (200, 80, 110))
    elif saut: s.line(70, by + 2, 82, by + 2, Vd, 2)
    else: s.line(60, by + 2, 80, by - 2, Vd, 2)
    if etat == 'epuise':
        s.ell(80, by + 2, 6, 4, (200, 80, 110)); s.line(84, by + 4, 92, by + 10, (220, 100, 130), 3)    # langue pendante
    s.outline()
    if etat == 'epuise': coeur(s, 50, by + 8, 5)
    return s.image()


# ---------------- 2. VER DE CRISTAL (mines) ----------------
def ver_cristal(etat):
    s = Spr(96, 96); b = respire(etat)
    P, Pd, Pl = (110, 90, 130), (70, 56, 90), (160, 140, 180)
    CR, CRd, CRl = (255, 120, 180), (190, 70, 140), (255, 210, 235)
    if etat == 'vaincu':
        for i in range(6): s.ell(16 + i * 12, F - 6, 8, 6, P)
        oeil(s, 82, F - 9, etat, 3); s.outline(); return s.image()
    # corps en arc qui sort du sol
    haut = {'repos0': 50, 'repos1': 52, 'annonce': 46, 'attaque': 62, 'epuise': 34}[etat]
    pts = [(14 + i * 9, F - 4 - math.sin(i / 6 * math.pi) * haut * 0.6 - (i > 4) * (i - 4) * haut * 0.18) for i in range(8)]
    for i, (x, y) in enumerate(pts):
        r = 9 + min(i, 7 - i) * 1.2
        s.ell(x, y, r, r, P if i % 2 else Pd)
        if i in (2, 3, 4, 5) and etat != 'epuise' or (etat == 'epuise' and i in (2, 5)):
            s.poly([(x - 4, y - r + 2), (x, y - r - 10), (x + 4, y - r + 2)], CR); s.line(x, y - r - 7, x, y - r, CRl)
    hx, hy = pts[-1]
    s.ell(hx + 4, hy - 2, 12, 11, Pl)
    # mâchoires
    o = 6 if etat in ('annonce', 'attaque') else 2
    s.poly([(hx + 10, hy - 8), (hx + 20, hy - 6 - o), (hx + 13, hy - 2)], CRd)
    s.poly([(hx + 10, hy + 4), (hx + 20, hy + 6 + o), (hx + 13, hy)], CRd)
    oeil(s, hx + 6, hy - 7, etat, 3)
    s.rect(4, F - 2, 92, F, (60, 50, 70))   # éboulis
    for x in (8, 30, 70, 88): s.ell(x, F - 3, 4, 3, (80, 70, 90))
    s.outline()
    if etat == 'epuise': coeur(s, int(pts[3][0]), int(pts[3][1]) - 2, 5)
    return s.image()


# ---------------- 3. PHARAON-SCARABÉE (temple) ----------------
def pharaon(etat):
    s = Spr(96, 96); b = respire(etat)
    OR, ORd, ORl = (230, 180, 60), (160, 116, 30), (255, 226, 140)
    TQ, TQd = (60, 180, 170), (30, 110, 110)
    NO = (40, 34, 40)
    if etat == 'vaincu':
        s.rect(16, F - 14, 80, F, ORd); s.rect(18, F - 12, 78, F - 2, OR)
        s.ell(48, F - 8, 10, 4, TQ); s.outline(); return s.image()
    # sarcophage-scarabée debout
    s.ell(48, F - 30 - b, 28, 30, ORd)          # élytres
    s.line(48, F - 60 - b, 48, F - 4, NO)
    for y in range(F - 52, F - 8, 8): s.line(24, y - b, 72, y - b, OR)
    for i, x in enumerate((26, 34, 62, 70)): s.line(x, F - 10, x + (i - 1.5) * 3, F, NO, 2)
    # masque
    ouvert = etat == 'epuise'
    mx, my = 50, F - 58 - b
    s.poly([(mx - 16, my - 10), (mx + 16, my - 10), (mx + 18, my + 14), (mx - 18, my + 14)], TQ)   # némès
    for y in range(my - 8, my + 14, 4): s.line(mx - 17, y, mx + 17, y, TQd)
    if ouvert:
        s.ell(mx, my + 2, 9, 10, (30, 20, 30))
    else:
        s.ell(mx, my + 2, 10, 11, OR); s.rect(mx - 4, my + 12, mx + 4, my + 18, ORd)
        oeil(s, mx + 2, my - 1, etat, 3); s.line(mx - 5, my, mx - 2, my, NO)
    s.poly([(mx - 6, my - 12), (mx, my - 20), (mx + 6, my - 12)], TQ)       # cobra frontal
    # bras / sceptre
    a = -10 if etat == 'attaque' else 0
    s.line(70, F - 40 - b, 84, F - 50 + a - b, ORd, 3)
    s.poly([(82, F - 58 + a), (90, F - 54 + a), (84, F - 48 + a)], TQ)
    s.outline()
    if ouvert: coeur(s, mx, my + 2, 5)
    if etat in ('annonce', 'attaque'): s.ell(86, F - 54 + a, 3, 3, (255, 240, 160), fx=True)
    return s.image()


# ---------------- 4. MÈRE-CHAMPIGNON (lueurs) ----------------
def mere_champignon(etat):
    s = Spr(96, 96); b = respire(etat)
    CH, CHd = (120, 70, 170), (80, 44, 120)
    PI, PId = (230, 220, 200), (170, 160, 140)
    LU, LUc = (120, 255, 220), (220, 255, 245)
    if etat == 'vaincu':
        s.ell(48, F - 6, 36, 8, CH); s.rect(40, F - 6, 56, F, PI); s.outline(); return s.image()
    bas = 10 if etat == 'epuise' else 0
    s.rect(36, F - 40 + bas, 60, F, PI); s.line(36, F - 20, 60, F - 20, PId)
    for x in (30, 66): s.poly([(x - 6, F), (x, F - 10), (x + 6, F)], PId)     # racines
    oeil(s, 52, F - 30 + bas // 2, etat, 4); oeil(s, 42, F - 30 + bas // 2, etat, 3)
    s.line(42, F - 22 + bas // 2, 54, F - 22 + bas // 2, PId)
    gonfle = 4 if etat in ('annonce', 'attaque') else 0
    cy = F - 50 + bas - b
    s.ell(48, cy, 42 + gonfle, 18 + gonfle // 2, CH); s.rect(6 - gonfle, cy, 90 + gonfle, cy + 4, CH)
    s.line(8, cy + 4, 88, cy + 4, CHd)
    spots = ((22, cy - 6), (40, cy - 12), (58, cy - 10), (74, cy - 4), (32, cy), (64, cy + 1))
    for x, y in spots: s.ell(x, y, 3, 2, LU)
    s.outline()
    for x, y in spots: s.px(x, y, LUc, fx=True)
    if etat == 'attaque':
        for k in range(6): s.ell(10 + k * 15, cy - 22 - (k % 2) * 6, 2, 2, LU, fx=True)
    if etat == 'epuise': coeur(s, 48, cy - 10, 6)
    return s.image()


# ---------------- 5. LÉVIATHAN-LANTERNE (cité) ----------------
def leviathan(etat):
    s = Spr(96, 96); b = respire(etat)
    PO, POd, POl = (50, 60, 100), (30, 34, 64), (90, 100, 140)
    if etat == 'vaincu':
        s.ell(46, F - 12, 36, 12, POd); oeil(s, 70, F - 16, etat, 3); s.outline(); return s.image()
    cy = F - 34 - b
    s.poly([(10, cy), (0, cy - 16), (2, cy + 16)], POd)                     # queue
    s.ell(44, cy, 34, 24, PO)
    s.ell(46, cy + 12, 24, 8, POl)
    ouv = {'repos0': 6, 'repos1': 7, 'annonce': 14, 'attaque': 18, 'epuise': 10}[etat]
    s.poly([(58, cy + 2), (90, cy - 4 - ouv // 2), (90, cy + 8 + ouv), (58, cy + 10)], (16, 12, 26))   # gueule
    for x in range(64, 90, 5):
        s.poly([(x, cy - 2 - ouv // 2 + (x - 64) // 6), (x + 2, cy + 4), (x + 4, cy - 2 - ouv // 2 + (x - 64) // 6)], (236, 236, 220))
        s.poly([(x, cy + 8 + ouv - (x - 64) // 8), (x + 2, cy + 2 + ouv // 2), (x + 4, cy + 8 + ouv - (x - 64) // 8)], (236, 236, 220))
    oeil(s, 60, cy - 12, etat, 4)
    for x in (30, 40, 50): s.poly([(x - 4, cy - 22), (x, cy - 32), (x + 4, cy - 22)], POd)
    # tige de l'appât
    s.line(52, cy - 22, 66, cy - 42, POd, 2); s.line(66, cy - 42, 78, cy - 36, POd, 2)
    s.outline()
    if etat == 'epuise':
        coeur(s, 79, cy - 31, 5)
    else:
        s.ell(79, cy - 31, 6, 6, (255, 240, 140), fx=True); s.ell(79, cy - 31, 3, 3, (255, 255, 230), fx=True)
    return s.image()


# ---------------- 6. YÉTI DES GLACES (givre) ----------------
def yeti(etat):
    s = Spr(96, 96); b = respire(etat)
    FO, FOd, FOl = (226, 232, 244), (160, 170, 196), (255, 255, 255)
    PE, PEd = (110, 130, 170), (70, 86, 120)
    GL = (170, 220, 250)
    if etat == 'vaincu':
        s.ell(48, F - 10, 34, 11, FO); s.ell(72, F - 14, 9, 7, PE); oeil(s, 74, F - 16, etat, 3)
        s.outline(); return s.image()
    pench = 8 if etat == 'attaque' else 0
    # jambes
    for x in (34, 58):
        s.rect(x - 7 + pench // 2, F - 16, x + 7 + pench // 2, F, FOd)
    s.ell(46 + pench, F - 40 - b, 26, 26, FO)
    for k in range(10): s.px(28 + k * 4 + pench, F - 50 + (k % 3) * 8 - b, FOd)
    # tête
    s.ell(62 + pench, F - 64 - b, 13, 12, FO)
    s.ell(66 + pench, F - 61 - b, 8, 7, PE)
    oeil(s, 66 + pench, F - 65 - b, etat, 3)
    s.poly([(52 + pench, F - 74 - b), (48 + pench, F - 84 - b), (56 + pench, F - 74 - b)], GL)
    s.poly([(62 + pench, F - 76 - b), (64 + pench, F - 88 - b), (68 + pench, F - 75 - b)], GL)
    s.line(64 + pench, F - 56 - b, 72 + pench, F - 56 - b, PEd)
    # bras : bloc de glace levé à l'annonce
    if etat == 'annonce':
        s.line(56, F - 46, 66, F - 80, FO, 6); s.rect(58, F - 94, 80, F - 80, GL); s.line(60, F - 92, 78, F - 92, FOl)
    elif etat == 'attaque':
        s.line(60 + pench, F - 40, 84, F - 34, FO, 6)
    else:
        s.line(66, F - 44 - b, 74, F - 24, FO, 6); s.line(26, F - 44 - b, 18, F - 24, FO, 6)
    s.outline()
    if etat == 'epuise':
        for k in range(3): s.ell(54 + k * 9, F - 86 + (k % 2) * 3, 2, 2, (255, 255, 160), fx=True)
        coeur(s, 44, F - 40, 6)
    return s.image()


# ---------------- 7. ROI SPECTRAL (nécropole) ----------------
def roi_spectral(etat):
    s = Spr(96, 96); b = respire(etat)
    SP, SPd, SPl = (120, 220, 180), (60, 150, 120), (200, 255, 230)
    AR, ARd = (90, 96, 116), (56, 60, 76)
    OR = (230, 190, 70)
    if etat == 'vaincu':
        s.ell(48, F - 6, 26, 6, SPd); s.poly([(40, F - 8), (44, F - 16), (48, F - 10), (52, F - 16), (56, F - 8)], OR)
        s.outline(); return s.image()
    flotte = -4 + b * 2 if etat != 'epuise' else 6
    y0 = F - 14 + flotte
    # robe spectrale
    s.poly([(30, y0 - 44), (66, y0 - 44), (72, y0), (64, y0 - 4), (58, y0 + 2), (50, y0 - 4), (42, y0 + 2), (34, y0 - 4), (24, y0)], SP if etat != 'epuise' else SPd)
    s.rect(34, y0 - 52, 62, y0 - 36, AR); s.line(34, y0 - 44, 62, y0 - 44, ARd)     # cuirasse
    s.ell(48, y0 - 62, 11, 11, SPl)
    s.rect(42, y0 - 64, 56, y0 - 60, (20, 40, 40)); oeil(s, 50, y0 - 64, etat, 3, SP)
    s.poly([(36, y0 - 70), (40, y0 - 82), (44, y0 - 74), (48, y0 - 86), (52, y0 - 74), (56, y0 - 82), (60, y0 - 70)], OR)   # couronne
    # épée
    a = -14 if etat == 'attaque' else 0
    s.line(64, y0 - 44, 82, y0 - 64 + a, SPl, 3); s.line(60, y0 - 40, 68, y0 - 48, OR, 2)
    if etat == 'annonce':
        for k in range(3): s.ell(20 + k * 4, y0 - 50 - k * 8, 3, 3, SP)
    s.outline((24, 60, 60))
    if etat == 'epuise': coeur(s, 48, y0 - 80, 5)
    else: s.ell(48, y0 - 84, 2, 2, (255, 255, 200), fx=True)
    return s.image()


# ---------------- 8. SEIGNEUR DE MAGMA (volcan) ----------------
def seigneur_magma(etat):
    s = Spr(96, 96); b = respire(etat)
    RO, ROd = (96, 66, 64), (60, 40, 42)
    LA, LAd, LAl = (255, 120, 40), (190, 60, 20), (255, 214, 120)
    if etat == 'vaincu':
        for x in range(14, 84, 12): s.ell(x, F - 6, 8, 7, ROd)
        s.outline(); return s.image()
    froid = etat == 'epuise'
    C = (120, 116, 120) if froid else RO
    for x in (30, 62): s.rect(x - 9, F - 18, x + 9, F, ROd)
    s.ell(46, F - 42 - b, 32, 28, C)
    if not froid:
        for (x0, y0, x1, y1) in ((26, -52, 36, -40), (36, -40, 32, -26), (56, -58, 62, -44), (62, -44, 70, -36), (44, -30, 52, -22)):
            s.line(x0, F + y0 - b, x1, F + y1 - b, LA, 2)
    s.ell(66, F - 72 - b, 14, 12, C)
    oeil(s, 70, F - 75 - b, etat, 4, (255, 230, 80))
    for x, h in ((56, 14), (64, 18), (72, 12)):
        s.poly([(x - 4, F - 80 - b), (x, F - 80 - h - b), (x + 4, F - 80 - b)], (140, 130, 130) if froid else LA)
    lev = etat in ('annonce', 'attaque')
    s.ell(84, F - (70 if lev else 40) - b, 9, 9, C); s.ell(10, F - (70 if lev else 40) - b, 8, 8, C)
    s.outline()
    if froid:
        coeur(s, 46, F - 44, 6)
    else:
        for x, y in ((30, -46), (60, -50), (48, -28)): s.px(x, F + y - b, LAl, fx=True)
        if lev: s.ell(84, F - 70, 4, 4, LAl, fx=True)
    return s.image()


# ---------------- 9. L'HORLOGER (tour) ----------------
def horloger(etat):
    s = Spr(96, 96); b = respire(etat)
    LT, LTd, LTl = (200, 150, 70), (140, 96, 40), (240, 204, 120)
    BO, BOd = (110, 70, 50), (70, 44, 34)
    AC = (160, 170, 186)
    if etat == 'vaincu':
        s.ell(48, F - 8, 30, 8, BO); s.ell(48, F - 10, 10, 6, LT); s.line(40, F - 10, 56, F - 10, BOd)
        s.outline(); return s.image()
    # corps-horloge comtoise
    s.rect(32, F - 58 - b, 64, F - 6, BO); s.rect(28, F - 6, 68, F, BOd)
    s.rect(38, F - 36, 58, F - 10, BOd)
    pend = [(-6), 6][b] if etat not in ('epuise',) else 0
    s.line(48, F - 36, 48 + pend, F - 18, LTd); s.ell(48 + pend, F - 16, 4, 4, LT)        # balancier
    # cadran-tête
    cx, cy = 48, F - 68 - b
    s.ell(cx, cy, 18, 18, LTd); s.ell(cx, cy, 15, 15, (240, 232, 210))
    for k in range(12):
        a = k * math.pi / 6; s.px(cx + math.cos(a) * 12, cy + math.sin(a) * 12, BOd)
    if etat == 'epuise':
        s.line(cx, cy, cx, cy - 11, BOd, 2); s.line(cx, cy, cx, cy - 8, BOd)              # midi
    else:
        ang = {'repos0': 0.6, 'repos1': 0.7, 'annonce': -0.8, 'attaque': 2.2}[etat]
        s.line(cx, cy, cx + math.cos(ang) * 11, cy + math.sin(ang) * 11, BOd, 2)
        s.line(cx, cy, cx + math.cos(ang * 2.3) * 8, cy + math.sin(ang * 2.3) * 8, BOd)
    oeil(s, cx + 3, cy - 6, etat, 3); oeil(s, cx - 6, cy - 6, etat, 3)
    s.poly([(cx - 20, cy - 14), (cx, cy - 28), (cx + 20, cy - 14)], BO)                     # fronton
    s.ell(cx, cy - 22, 3, 3, LT)
    # bras-aiguilles
    if etat == 'attaque':
        s.line(64, F - 50, 94, F - 30, AC, 3); s.poly([(90, F - 34), (95, F - 28), (88, F - 28)], AC)
    else:
        s.line(64, F - 50 - b, 80, F - 64 - b, AC, 3); s.line(32, F - 50 - b, 16, F - 40 - b, AC, 3)
    for x in (24, 72): s.ell(x, F - 2, 5, 5, LT); s.ell(x, F - 2, 2, 2, LTd)
    s.outline()
    if etat == 'epuise': coeur(s, cx, cy, 5)
    if etat == 'annonce': s.ell(cx, cy - 22, 4, 4, (255, 240, 150), fx=True)
    return s.image()


BOSS = {
    'reine_crapaude': ('marais', reine_crapaude),
    'ver_cristal': ('mines', ver_cristal),
    'pharaon': ('temple', pharaon),
    'mere_champignon': ('lueurs', mere_champignon),
    'leviathan': ('cite', leviathan),
    'yeti': ('givre', yeti),
    'roi_spectral': ('necropole', roi_spectral),
    'seigneur_magma': ('volcan', seigneur_magma),
    'horloger': ('horloge', horloger),
}


def feuille(nom):
    f = BOSS[nom][1]
    sh = Image.new('RGBA', (96 * 6, 96))
    for i, e in enumerate(ETATS): sh.alpha_composite(f(e), (i * 96, 0))
    return sh


if __name__ == '__main__':
    out = Image.new('RGBA', (96 * 6, 96 * len(BOSS)), (60, 70, 90, 255))
    for j, n in enumerate(BOSS): out.alpha_composite(feuille(n), (0, j * 96))
    out.resize((out.width * 2, out.height * 2), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/t/boss_planche.png')
