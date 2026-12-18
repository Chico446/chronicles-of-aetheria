"""Bestiaire des mondes 3 à 11 (pixel art, designs originaux, regard vers la DROITE).
Cadres 48 px (64 px pour les chargeurs). Pieds à la rangée 45 (46 pour 64 px : 61).
Yeux orange = ennemi (convention du jeu). Chaque fonction renvoie une image PIL.
Usage interne : ennemis_mondes.ennemis(monde)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr

EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)
P = 45  # rangée des pieds (cadre 48)


def oeil(s, x, y, gros=False, c=EYE):
    s.px(x, y, c); s.px(x + 1, y, EYEc)
    if gros: s.px(x, y + 1, c); s.px(x + 1, y + 1, c)


def pattes(s, xs, y0, ph, c, long=4):
    """Petites pattes qui alternent (marche)."""
    for i, x in enumerate(xs):
        d = [0, 1, 0, -1][(ph + i * 2) % 4]
        s.line(x, y0, x + d, y0 + long, c)


def fin(s):
    s.outline(); return s.image()


# ============================ MARAIS DES BRUMES ============================
VM, VMd, VMl, VMv = (96, 138, 82), (62, 94, 58), (150, 186, 110), (210, 200, 140)


def crapaud(ph=0, saut=False):
    s = Spr(48, 48)
    by = P - 6 - (6 if saut else [0, 1, 0, 1][ph])
    if saut:
        s.line(14, by + 6, 8, by + 12, VMd, 2); s.line(30, by + 6, 36, by + 12, VMd, 2)
    else:
        s.poly([(10, P), (14, by + 4), (20, P)], VMd); s.poly([(26, P), (32, by + 4), (36, P)], VMd)
    s.ell(23, by, 13, 8, VM)
    s.ell(24, by + 3, 9, 4, VMv)
    for x, y in ((14, by - 3), (20, by - 5), (28, by - 2)): s.px(x, y, VMd); s.px(x + 1, y, VMd)
    s.ell(29, by - 7, 4, 4, VM); s.ell(19, by - 7, 3, 3, VMd)
    oeil(s, 29, by - 8, True)
    s.line(26, by + 1, 35, by - 1, VMd)
    s.px(16, by - 9, VMl, fx=True); s.px(34, by - 11, (220, 240, 255), fx=True)
    return fin(s)


def libellule(ph=0):
    s = Spr(48, 48); cy = 24 + [0, -1, 0, 1][ph]
    AI = (170, 220, 230)
    up = [-6, -2, 3, -2][ph]
    for dx in (-2, 4):
        s.poly([(21 + dx, cy - 1), (14 + dx, cy + up - 7), (10 + dx, cy + up - 5), (19 + dx, cy + 1)], AI, fx=True)
    s.line(6, cy + 1, 22, cy, (60, 140, 150), 2)
    for x in range(8, 22, 3): s.px(x, cy, (40, 100, 110))
    s.ell(25, cy, 4, 3, (70, 170, 160)); s.ell(31, cy - 1, 3, 3, (70, 170, 160))
    oeil(s, 32, cy - 2, True)
    s.line(27, cy + 3, 26, cy + 6, (40, 80, 90))
    s.outline()
    for dx in (0, 6):
        s.poly([(22 + dx, cy - 1), (17 + dx, cy + up - 9), (13 + dx, cy + up - 8), (21 + dx, cy)], (200, 240, 245), fx=True)
    return s.image()


def tortue(ph=0, parade=False):
    s = Spr(48, 48)
    CA, CAd, CAl = (110, 96, 60), (76, 64, 40), (150, 136, 84)
    if parade:
        s.ell(23, P - 9, 14, 10, CA); s.rect(9, P - 9, 37, P, CA)
        for x in (15, 23, 31): s.ell(x, P - 11, 3, 3, CAd)
        s.line(10, P - 2, 36, P - 2, CAd)
        s.px(24, P - 4, EYE); s.px(25, P - 4, EYEc)
        s.ell(20, P - 17, 4, 2, (120, 170, 90))
        return fin(s)
    pattes(s, [14, 20, 27, 32], P - 5, ph, VMd, 5)
    s.ell(34, P - 7, 5, 4, VM); oeil(s, 35, P - 9, True)
    s.ell(22, P - 9, 13, 8, CA); s.rect(10, P - 8, 34, P - 4, CA)
    for x in (16, 23, 29): s.ell(x, P - 11, 3, 2, CAd)
    s.line(12, P - 4, 33, P - 4, CAl)
    s.ell(19, P - 17, 4, 2, (120, 170, 90)); s.px(22, P - 19, (190, 90, 120))
    return fin(s)


# ============================ MINES DE CRISTAL ============================
CR, CRd, CRl = (255, 120, 180), (190, 70, 140), (255, 200, 230)


def gobelin_mineur(ph=0):
    s = Spr(48, 48)
    PEAU, PEd = (130, 150, 80), (90, 108, 56)
    b = [0, 1, 0, 1][ph]
    pattes(s, [20, 26], P - 8, ph, (70, 56, 46), 8)
    s.rect(18, P - 18 + b, 28, P - 8, (120, 90, 60))                  # bleu de travail
    s.line(18, P - 12 + b, 28, P - 12 + b, (80, 60, 40))
    s.ell(24, P - 23 + b, 7, 6, PEAU)
    s.poly([(17, P - 25 + b), (11, P - 28 + b), (17, P - 22 + b)], PEd)   # oreille
    s.ell(24, P - 28 + b, 7, 3, (230, 190, 60)); s.rect(17, P - 28 + b, 31, P - 27 + b, (230, 190, 60))  # casque
    s.ell(30, P - 29 + b, 2, 2, (255, 250, 200), fx=True)               # lampe frontale
    oeil(s, 26, P - 23 + b, True)
    s.line(25, P - 19 + b, 29, P - 19 + b, PEd)
    a = [0, 2, 0, -2][ph]
    s.line(30, P - 16 + b, 36, P - 26 + a, (110, 80, 50), 2)          # pioche
    s.poly([(32, P - 28 + a), (40, P - 25 + a), (36, P - 27 + a)], (170, 170, 190))
    s.poly([(36, P - 27 + a), (31, P - 23 + a), (34, P - 27 + a)], (170, 170, 190))
    return fin(s)


def araignee(ph=0, saut=False):
    s = Spr(48, 48)
    by = P - 8 - (5 if saut else 0)
    for i, x in enumerate((12, 17, 29, 34)):
        d = [0, 1, 0, -1][(ph + i) % 4] if not saut else 2
        g = -1 if x < 23 else 1
        s.line(23 + g * 4, by, x, by - 5, (60, 40, 70)); s.line(x, by - 5, x + g * 3 + d, by + 8 if not saut else by + 4, (60, 40, 70))
    s.ell(19, by - 1, 8, 6, (80, 56, 96))
    for x, y in ((15, by - 6), (19, by - 7), (23, by - 5)): s.poly([(x - 2, y + 2), (x, y - 4), (x + 2, y + 2)], CR)
    s.ell(29, by + 1, 5, 4, (100, 70, 120))
    oeil(s, 30, by, True); s.px(33, by + 1, EYE)
    s.px(18, by - 10, CRl, fx=True)
    return fin(s)


def golem_cristal(ph=0, etat='marche'):
    s = Spr(64, 64); F = 61
    PI, PId, PIl = (96, 90, 120), (64, 60, 86), (140, 134, 166)
    b = [0, 1, 0, 1][ph] if etat == 'marche' else 0
    pench = {'marche': 0, 'prepare': -3, 'charge': 2}[etat]
    for i, x in enumerate((24, 38)):
        d = [0, 3, 0, -3][(ph + i * 2) % 4] if etat == 'marche' else (-3 if i == 0 and etat == 'charge' else 0)
        s.rect(x - 4 + d, F - 10, x + 4 + d, F, PId)
    s.poly([(16 + pench, F - 10), (14 + pench, F - 36 + b), (48 + pench, F - 38 + b), (50 + pench, F - 10)], PI)
    s.line(18 + pench, F - 22 + b, 46 + pench, F - 24 + b, PId)
    s.ell(42 + pench, F - 40 + b, 8, 7, PI)
    oeil(s, 45 + pench, F - 42 + b, True, RED if etat == 'prepare' else EYE)
    for x, y, h in ((18, F - 36, 12), (25, F - 40, 15), (32, F - 37, 11)):
        s.poly([(x - 3 + pench, y + b), (x + pench, y - h + b), (x + 3 + pench, y + b)], CR)
        s.line(x + pench, y - h + 2 + b, x + pench, y - 1 + b, CRl)
    ax = 48 if etat == 'charge' else 45
    s.rect(ax + pench - 2, F - 30 + b, ax + pench + 6, F - 18 + b, PIl)
    s.poly([(ax + 6 + pench, F - 30 + b), (ax + 11 + pench, F - 24 + b), (ax + 6 + pench, F - 18 + b)], CR)
    return fin(s)


# ============================ TEMPLE DES SABLES ============================
SB, SBd, SBl = (214, 180, 112), (160, 124, 70), (240, 216, 160)
ORo, ORd = (240, 190, 60), (170, 120, 30)
TQ = (60, 190, 180)


def scarabee(ph=0, parade=False):
    s = Spr(48, 48)
    if not parade: pattes(s, [15, 21, 27], P - 6, ph, (60, 40, 30), 5)
    h = 3 if parade else 0
    s.ell(22, P - 10 + h, 13, 9 - h, ORo)
    s.line(22, P - 19 + h, 22, P - 3, ORd)
    s.ell(17, P - 14 + h, 3, 2, (255, 230, 140))
    s.ell(14, P - 9 + h, 2, 2, TQ); s.ell(30, P - 9 + h, 2, 2, TQ)
    if not parade:
        s.ell(36, P - 8, 4, 4, (70, 50, 30)); oeil(s, 37, P - 10, True)
        s.poly([(38, P - 13), (44, P - 18), (41, P - 12)], ORd)
    else:
        s.rect(9, P - 2, 35, P, ORd); s.px(36, P - 3, EYE)
    return fin(s)


def momie(ph=0):
    s = Spr(48, 48); b = [0, 1, 0, 1][ph]
    BA, BAd = (220, 206, 170), (160, 146, 116)
    pattes(s, [21, 26], P - 9, ph, BAd, 9)
    s.rect(19, P - 24 + b, 29, P - 9, BA)
    s.ell(25, P - 28 + b, 6, 6, BA)
    for y in range(P - 32, P - 9, 3): s.line(19, y + b, 30, y + 1 + b, BAd)
    s.rect(24, P - 30 + b, 31, P - 27 + b, (40, 30, 30)); oeil(s, 27, P - 29 + b, True)
    a = [0, 1, 0, -1][ph]
    s.line(28, P - 20 + b, 38, P - 21 + a, BA, 3)                          # bras tendu
    s.line(30, P - 6, 16, P - 2, BAd)                                       # bandelette qui traîne
    s.px(23, P - 34 + b, TQ)
    return fin(s)


def serpent(etat='dort'):
    s = Spr(48, 48)
    PI, PId = (190, 160, 100), (130, 104, 60)
    s.rect(14, P - 6, 34, P, PId); s.rect(16, P - 8, 32, P - 6, PI)
    vif = etat != 'dort'
    C, Cd = ((80, 170, 90), (50, 110, 60)) if vif else (PI, PId)
    s.ell(24, P - 14, 7, 6, C); s.ell(22, P - 22, 5, 5, C)
    s.ell(23, P - 30, 8, 6, C)                                              # capuchon
    s.ell(28, P - 31, 5, 4, C)
    s.line(18, P - 30, 28, P - 30, Cd)
    if vif: oeil(s, 29, P - 33, True, RED if etat == 'tir' else EYE)
    else: s.line(28, P - 32, 31, P - 32, Cd)
    if etat == 'tir':
        s.rect(32, P - 30, 35, P - 29, (200, 60, 60)); s.line(35, P - 30, 37, P - 32, (200, 60, 60))
    s.ell(23, P - 16, 2, 2, ORo)
    return fin(s)


# ============================ BOIS DES LUEURS ============================
LU, LUc = (120, 255, 220), (220, 255, 245)


def champi(ph=0, saut=False):
    s = Spr(48, 48)
    by = P - (6 if saut else 0)
    st = (230, 220, 200)
    if saut: s.line(19, by - 4, 17, by + 1, st, 2); s.line(27, by - 4, 29, by + 1, st, 2)
    else: pattes(s, [20, 26], by - 4, ph, (170, 160, 140), 4)
    s.rect(18, by - 11, 28, by - 4, st)
    s.ell(23, by - 17, 14, 7, (120, 70, 170)); s.rect(9, by - 15, 37, by - 13, (120, 70, 170))
    for x, y in ((15, by - 19), (23, by - 22), (31, by - 18)): s.ell(x, y, 2, 1, LU)
    oeil(s, 25, by - 9, True)
    s.outline()
    for x, y in ((15, by - 19), (23, by - 22), (31, by - 18)): s.px(x, y, LUc, fx=True)
    return s.image()


def phalene(ph=0):
    s = Spr(48, 48); cy = 24 + [0, -1, 0, 1][ph]
    up = [-8, -3, 4, -3][ph]
    AI, AId = (190, 170, 230), (120, 100, 170)
    s.poly([(22, cy), (10, cy + up - 6), (6, cy + up + 2), (16, cy + 6)], AId)
    s.ell(23, cy + 1, 4, 6, (110, 90, 80))
    for y in range(cy - 2, cy + 6, 2): s.px(22, y, (80, 60, 60))
    s.ell(25, cy - 5, 3, 3, (110, 90, 80)); oeil(s, 26, cy - 6, True)
    s.line(26, cy - 8, 30, cy - 13, (80, 60, 60)); s.line(24, cy - 8, 23, cy - 13, (80, 60, 60))
    s.poly([(24, cy), (36, cy + up - 6), (40, cy + up + 2), (30, cy + 6)], AI)
    s.ell(34, cy + up - 1, 2, 2, LU)
    s.outline(); s.px(34, cy + up - 1, LUc, fx=True)
    return s.image()


def feu_spore(ph=0, charge=False):
    s = Spr(48, 48); b = [0, -1, 0, 1][ph]
    C = (230, 120, 60) if charge else (90, 200, 160)
    s.ell(24, P - 10 + b, 9, 9, C)
    for k in range(8):
        a = k * math.pi / 4 + ph * 0.3
        s.line(24 + math.cos(a) * 9, P - 10 + b + math.sin(a) * 9, 24 + math.cos(a) * 13, P - 10 + b + math.sin(a) * 13, C)
    oeil(s, 26, P - 12 + b, True, RED if charge else EYE)
    s.px(21, P - 14 + b, LUc)
    s.outline()
    for k in range(4):
        a = k * math.pi / 2 + ph
        s.px(24 + math.cos(a) * 17, P - 10 + b + math.sin(a) * 17, (255, 200, 120) if charge else LUc, fx=True)
    return s.image()


# ============================ CITÉ ENGLOUTIE ============================
CO, COd, COl = (220, 100, 80), (150, 60, 50), (255, 160, 130)


def crabe(ph=0, parade=False):
    s = Spr(48, 48)
    pattes(s, [13, 17, 29, 33], P - 6, ph, COd, 5)
    s.ell(23, P - 9, 12, 6, CO); s.line(13, P - 7, 33, P - 7, COd)
    s.ell(19, P - 12, 3, 2, COl)
    s.line(21, P - 14, 21, P - 18, COd); s.line(26, P - 14, 26, P - 18, COd)
    oeil(s, 20, P - 19); oeil(s, 26, P - 19)
    if parade:
        s.ell(31, P - 14, 6, 8, CO); s.ell(15, P - 14, 6, 8, CO)
        s.line(31, P - 20, 31, P - 8, COd); s.line(15, P - 20, 15, P - 8, COd)
    else:
        o = [0, 1, 0, -1][ph]
        s.ell(38, P - 14 + o, 5, 4, CO); s.poly([(40, P - 17 + o), (45, P - 20 + o), (42, P - 14 + o)], COd)
        s.ell(9, P - 13, 4, 3, CO)
    return fin(s)


def lanterne(ph=0, pique=False):
    s = Spr(48, 48); cy = 24 + ([0, -1, 0, 1][ph] if not pique else 0)
    PO, POd = (60, 70, 110), (36, 40, 70)
    q = [0, 2, 0, -2][ph]
    s.poly([(12, cy), (5, cy - 6 + q), (6, cy + 6 + q)], POd)
    s.ell(22, cy, 11, 8, PO)
    s.ell(23, cy + 3, 7, 3, (90, 100, 140))
    s.poly([(26, cy + 3), (34, cy + 1), (34, cy + 6), (26, cy + 6)], (20, 16, 30))     # gueule
    for x in (28, 31): s.px(x, cy + 3, (240, 240, 230)); s.px(x, cy + 5, (240, 240, 230))
    oeil(s, 28, cy - 3, True, RED if pique else EYE)
    s.line(24, cy - 7, 30, cy - 15, POd); s.line(30, cy - 15, 34, cy - 12, POd)
    s.poly([(18, cy - 7), (21, cy - 12), (24, cy - 7)], POd)
    s.outline()
    s.ell(35, cy - 11, 2, 2, (255, 240, 140), fx=True); s.px(35, cy - 11, (255, 255, 230), fx=True)
    return s.image()


def meduse(ph=0, charge=False):
    s = Spr(48, 48); b = [0, -1, 0, 1][ph]
    C, Cd = ((250, 200, 120), (220, 140, 70)) if charge else ((200, 150, 230), (150, 100, 190))
    y0 = P - 20 + b
    for i, x in enumerate((17, 21, 26, 30)):
        w = [1, -1, 1, -1][(ph + i) % 4]
        s.line(x, y0 + 6, x + w, y0 + 12, Cd); s.line(x + w, y0 + 12, x, y0 + 18, Cd)
    s.ell(24, y0, 10, 8, C); s.rect(14, y0, 34, y0 + 6, C)
    s.line(14, y0 + 6, 34, y0 + 6, Cd)
    s.ell(20, y0 - 3, 3, 2, (245, 230, 255))
    oeil(s, 25, y0 + 1, True, RED if charge else EYE)
    s.outline()
    if charge:
        for k in range(3): s.line(12 + k * 10, y0 - 10 - (k % 2) * 2, 15 + k * 10, y0 - 6, (255, 250, 160), 1, fx=True)
    return s.image()


# ============================ PICS GELÉS ============================
GL, GLd, GLl = (190, 220, 245), (120, 150, 190), (240, 250, 255)


def loup(ph=0, etat='marche'):
    s = Spr(64, 64); F = 61
    FO, FOd, FOl = (200, 210, 225), (130, 140, 165), (245, 248, 255)
    b = [0, 1, 0, 1][ph] if etat == 'marche' else 0
    bas = 4 if etat == 'prepare' else 0
    for i, x in enumerate((18, 24, 38, 44)):
        if etat == 'charge': d = [-5, -5, 5, 5][i]
        else: d = [0, 3, 0, -3][(ph + i * 2) % 4] if etat == 'marche' else 0
        s.line(x, F - 14 + bas, x + d, F, FOd, 3)
    s.ell(31, F - 20 + b + bas, 17, 8, FO)
    s.poly([(14, F - 22 + b + bas), (4, F - 30 + b), (8, F - 22 + b + bas)], FO)        # queue
    s.ell(49, F - 26 + b + bas, 7, 6, FO)
    s.poly([(53, F - 26 + b + bas), (60, F - 23 + b + bas), (53, F - 20 + b + bas)], FO)  # museau
    s.poly([(44, F - 30 + b + bas), (46, F - 37 + b + bas), (49, F - 31 + b + bas)], FOd)
    oeil(s, 51, F - 28 + b + bas, True, RED if etat == 'prepare' else EYE)
    for x in (24, 30, 36): s.poly([(x - 3, F - 26 + b + bas), (x, F - 33 + b + bas), (x + 3, F - 26 + b + bas)], GL)
    s.line(20, F - 16 + b + bas, 40, F - 15 + b + bas, FOl)
    if etat == 'charge': s.line(54, F - 20, 60, F - 19, (255, 255, 255))
    return fin(s)


def esprit_neige(ph=0):
    s = Spr(48, 48); cy = 24 + [0, -1, 0, 1][ph]
    s.ell(24, cy, 8, 8, GLl)
    for k in range(3):
        s.ell(16 - k * 4, cy + 3 + [0, 1, 0, -1][(ph + k) % 4], 4 - k, 3 - k // 2, GL)
    s.ell(25, cy + 2, 4, 2, GL)
    oeil(s, 26, cy - 2, True)
    s.px(23, cy - 2, (30, 40, 70)); s.px(23, cy - 1, (30, 40, 70))
    s.outline()
    for k in range(4):
        a = k * math.pi / 2 + ph * .4
        s.px(24 + math.cos(a) * 12, cy + math.sin(a) * 12, (255, 255, 255), fx=True)
    return s.image()


def lutin(etat='dort'):
    s = Spr(48, 48)
    PE, PEd = (150, 200, 230), (90, 130, 180)
    s.ell(24, P - 5, 10, 5, GLd); s.rect(14, P - 5, 34, P, GLd)                         # bloc de glace
    s.line(16, P - 7, 30, P - 7, GLl)
    if etat == 'dort':
        s.ell(24, P - 12, 6, 5, PE); s.poly([(18, P - 15), (24, P - 26), (30, P - 15)], (60, 90, 160))
        s.line(26, P - 13, 29, P - 13, PEd)
        return fin(s)
    h = 4 if etat == 'tir' else 0
    s.rect(20, P - 18, 28, P - 9, (60, 90, 160))
    s.ell(24, P - 21, 6, 5, PE)
    s.poly([(18, P - 24), (24 - h, P - 36), (30, P - 24)], (60, 90, 160)); s.px(24 - h, P - 37, GLl)
    oeil(s, 26, P - 22, True, RED if etat == 'tir' else EYE)
    if etat == 'tir':
        s.line(28, P - 16, 35, P - 20, PE, 2); s.poly([(35, P - 23), (40, P - 20), (35, P - 18)], GLl)
    else:
        s.line(28, P - 15, 32, P - 12, PE, 2)
    return fin(s)


# ============================ NÉCROPOLE HANTÉE ============================
OS, OSd = (226, 222, 200), (150, 146, 130)
SPE, SPEd, SPEl = (130, 230, 190), (70, 160, 130), (200, 255, 235)


def squelette(ph=0):
    s = Spr(48, 48); b = [0, 1, 0, 1][ph]
    for i, x in enumerate((21, 27)):
        d = [0, 2, 0, -2][(ph + i * 2) % 4]
        s.line(x, P - 10, x + d, P, OS)
    s.rect(20, P - 12, 28, P - 10, OSd)
    s.line(24, P - 22 + b, 24, P - 12, OS)
    for y in (P - 20, P - 17, P - 14): s.line(20, y + b, 28, y + b, OS)
    s.ell(25, P - 26 + b, 6, 5, OS); s.rect(23, P - 22 + b, 29, P - 21 + b, OS)
    s.rect(25, P - 28 + b, 27, P - 26 + b, (30, 20, 30)); s.px(26, P - 27 + b, EYE)
    a = [0, 1, 0, -1][ph]
    s.line(27, P - 19 + b, 34, P - 15 + a, OS)
    s.line(33, P - 15 + a, 41, P - 24 + a, (150, 150, 170), 2)                          # épée rouillée
    s.line(31, P - 13 + a, 35, P - 17 + a, (120, 90, 60))
    return fin(s)


def fantome(ph=0):
    s = Spr(48, 48); cy = 23 + [0, -1, 0, 1][ph]
    s.ell(24, cy - 2, 9, 9, SPE); s.rect(15, cy - 2, 33, cy + 7, SPE)
    for i, x in enumerate(range(15, 33, 4)):
        s.poly([(x, cy + 7), (x + 2, cy + 11 + [0, 2][(ph + i) % 2]), (x + 4, cy + 7)], SPE)
    s.ell(20, cy - 6, 3, 2, SPEl)
    s.ell(27, cy - 3, 2, 3, (20, 40, 40)); s.ell(21, cy - 3, 2, 3, (20, 40, 40))
    s.px(27, cy - 3, EYE); s.px(21, cy - 3, EYE)
    s.ell(24, cy + 3, 2, 2, (20, 40, 40))
    s.outline((30, 60, 60))
    return s.image()


def chevalier(ph=0, parade=False):
    s = Spr(48, 48); b = [0, 1, 0, 1][ph] if not parade else 0
    AR, ARd, ARl = (110, 120, 140), (70, 76, 96), (170, 180, 200)
    pattes(s, [21, 27], P - 10, ph if not parade else 0, ARd, 10)
    s.rect(18, P - 26 + b, 30, P - 10, AR)
    s.line(18, P - 18 + b, 30, P - 18 + b, ARd)
    s.ell(25, P - 30 + b, 6, 6, AR); s.rect(22, P - 31 + b, 31, P - 29 + b, (20, 30, 30))
    s.px(28, P - 30 + b, SPE); s.px(29, P - 30 + b, SPEl)
    s.poly([(22, P - 36 + b), (20, P - 42 + b), (26, P - 36 + b)], (150, 40, 60))          # plumet
    if parade:
        s.rect(29, P - 30, 35, P - 6, ARl); s.line(32, P - 28, 32, P - 8, SPEd); s.line(30, P - 18, 34, P - 18, SPEd)
    else:
        s.rect(13, P - 24 + b, 18, P - 12 + b, ARl); s.px(15, P - 18 + b, SPEd)
        s.line(31, P - 20 + b, 40, P - 30 + b, SPEl, 2)
    s.outline()
    s.px(28, P - 30 + b, SPEl, fx=True)
    return s.image()


# ============================ CŒUR DU VOLCAN ============================
LA, LAd, LAl = (255, 120, 40), (190, 60, 20), (255, 210, 110)
RO, ROd = (104, 74, 72), (66, 46, 48)


def salamandre(ph=0):
    s = Spr(48, 48)
    pattes(s, [15, 21, 29, 33], P - 5, ph, ROd, 5)
    q = [0, 1, 0, -1][ph]
    s.poly([(12, P - 7), (3, P - 6 + q), (2, P - 4 + q), (12, P - 3)], RO)
    s.ell(23, P - 7, 12, 4, RO)
    s.ell(36, P - 8, 6, 4, RO)
    oeil(s, 38, P - 10, True)
    for x in (16, 21, 26, 31): s.ell(x, P - 10, 1, 1, LA)
    s.outline()
    for x in (16, 21, 26, 31): s.px(x, P - 12 - (ph + x) % 2, LAl, fx=True)
    return s.image()


def braisillon(ph=0, pique=False):
    s = Spr(48, 48); cy = 24 + ([0, -1, 0, 1][ph] if not pique else 0)
    f = [0, 1, 2, 1][ph]
    s.poly([(16, cy + 6), (12, cy - 4 - f), (18, cy), (22, cy - 10 - f), (26, cy - 2), (30, cy - 8 + f), (32, cy + 6)], LA)
    s.ell(24, cy + 4, 8, 7, LAd)
    s.ell(24, cy + 5, 5, 4, LAl)
    oeil(s, 26, cy + 2, True, RED if pique else (255, 255, 200))
    s.outline((80, 20, 10))
    s.px(20, cy - 8, LAl, fx=True)
    return s.image()


def diablotin(etat='dort'):
    s = Spr(48, 48)
    PE, PEd = (190, 60, 60), (120, 30, 40)
    s.rect(14, P - 4, 34, P, RO); s.line(16, P - 5, 32, P - 5, LA)                       # rocher fumant
    if etat == 'dort':
        s.ell(24, P - 10, 7, 5, PE); s.poly([(19, P - 14), (17, P - 19), (21, P - 14)], (240, 220, 200))
        s.poly([(27, P - 14), (29, P - 19), (30, P - 14)], (240, 220, 200)); s.line(25, P - 11, 28, P - 11, PEd)
        return fin(s)
    s.ell(24, P - 12, 6, 7, PE)
    s.ell(25, P - 22, 6, 5, PE)
    s.poly([(20, P - 25), (17, P - 31), (22, P - 26)], (240, 220, 200)); s.poly([(28, P - 26), (31, P - 31), (30, P - 24)], (240, 220, 200))
    oeil(s, 27, P - 23, True, (255, 230, 80))
    s.line(23, P - 19, 29, P - 19, PEd)
    s.poly([(14, P - 12), (8, P - 16), (10, P - 8)], PEd)                              # aile
    s.line(18, P - 8, 10, P - 4, PEd); s.poly([(10, P - 6), (7, P - 2), (12, P - 3)], PEd)   # queue
    if etat == 'tir':
        s.line(29, P - 14, 35, P - 20, PE, 2); s.outline()
        s.ell(37, P - 23, 3, 3, LA, fx=True); s.px(37, P - 23, LAl, fx=True)
        return s.image()
    s.line(29, P - 12, 33, P - 9, PE, 2)
    return fin(s)


def golem_magma(ph=0, etat='marche'):
    s = Spr(64, 64); F = 61
    b = [0, 1, 0, 1][ph] if etat == 'marche' else 0
    pench = {'marche': 0, 'prepare': -3, 'charge': 2}[etat]
    for i, x in enumerate((24, 38)):
        d = [0, 3, 0, -3][(ph + i * 2) % 4] if etat == 'marche' else 0
        s.rect(x - 5 + d, F - 10, x + 5 + d, F, ROd)
    s.ell(32 + pench, F - 26 + b, 18, 16, RO)
    for (x0, y0, x1, y1) in ((20, F - 32, 28, F - 24), (28, F - 24, 26, F - 14), (36, F - 34, 42, F - 22), (42, F - 22, 48, F - 18)):
        s.line(x0 + pench, y0 + b, x1 + pench, y1 + b, LA)
    s.ell(44 + pench, F - 40 + b, 8, 6, RO)
    oeil(s, 47 + pench, F - 42 + b, True, RED if etat == 'prepare' else (255, 230, 80))
    s.poly([(40 + pench, F - 45 + b), (42 + pench, F - 52 + b), (45 + pench, F - 45 + b)], LA)
    ax = 50 if etat == 'charge' else 46
    s.ell(ax + pench, F - 22 + b, 6, 6, RO); s.px(ax + pench + 2, F - 22 + b, LA)
    s.outline()
    for (x, y) in ((24, F - 28), (40, F - 28), (27, F - 18)): s.px(x + pench, y + b, LAl, fx=True)
    return s.image()


# ============================ TOUR DE L'HORLOGER ============================
LT, LTd, LTl = (200, 150, 70), (140, 96, 40), (240, 200, 120)
CU, CUd = (180, 100, 60), (120, 64, 40)
AC = (150, 160, 175)


def automate(ph=0, parade=False):
    s = Spr(48, 48); b = [0, 1, 0, 1][ph] if not parade else 0
    for i, x in enumerate((21, 27)):
        d = [0, 2, 0, -2][(ph + i * 2) % 4] if not parade else 0
        s.line(x, P - 10, x + d, P, CUd, 2)
    s.rect(17, P - 26 + b, 31, P - 10, LT)
    s.ell(24, P - 18 + b, 4, 4, LTd); s.line(24, P - 18 + b, 26, P - 20 + b, LTl)        # cadran
    s.rect(20, P - 34 + b, 30, P - 27 + b, CU)
    s.rect(25, P - 32 + b, 29, P - 30 + b, (30, 20, 20)); s.px(27, P - 31 + b, EYE); s.px(28, P - 31 + b, EYEc)
    s.line(25, P - 37 + b, 25, P - 34 + b, AC); s.ell(25, P - 38 + b, 1, 1, LTl)          # clé de remontage
    s.line(12, P - 24 + b, 17, P - 22 + b, AC, 2); s.line(10, P - 27 + b, 14, P - 21 + b, LTl)
    if parade:
        s.rect(30, P - 30, 36, P - 8, LTd); s.ell(33, P - 19, 2, 2, LTl)
    else:
        s.line(31, P - 22 + b, 37, P - 18 + b, AC, 2); s.rect(36, P - 20 + b, 39, P - 16 + b, CU)
    return fin(s)


def roue(s, cx, cy, r, dents, a0, c, cd):
    pts = []
    for k in range(dents * 2):
        a = a0 + k * math.pi / dents
        rr = r if k % 2 == 0 else r - 3
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    s.poly(pts, c); s.ell(cx, cy, r - 5, r - 5, cd); s.ell(cx, cy, 2, 2, c)


def rouage(ph=0):
    s = Spr(48, 48); cy = 24 + [0, -1, 0, 1][ph]
    roue(s, 24, cy, 11, 8, ph * math.pi / 16, LT, LTd)
    s.rect(21, cy - 2, 27, cy + 2, (40, 30, 30)); s.px(25, cy - 1, EYE); s.px(26, cy - 1, EYEc)
    s.poly([(14, cy - 8), (6, cy - 14 + [0, 3, 6, 3][ph]), (12, cy - 4)], AC)                 # hélice/ailes
    s.poly([(34, cy - 8), (42, cy - 14 + [0, 3, 6, 3][ph]), (36, cy - 4)], AC)
    return fin(s)


def coucou(ph=0, pique=False):
    s = Spr(48, 48); cy = 24 + ([0, -1, 0, 1][ph] if not pique else 0)
    BO, BOd = (150, 100, 60), (100, 64, 40)
    up = [-7, -2, 4, -2][ph] if not pique else -1
    s.poly([(18, cy), (10, cy + up - 6), (8, cy + up), (16, cy + 4)], BOd)
    s.ell(22, cy + 1, 8, 6, BO)
    for y in range(cy - 3, cy + 6, 3): s.line(15, y, 29, y, BOd)                          # planches de bois
    s.ell(29, cy - 4, 5, 5, BO)
    s.poly([(33, cy - 4), (41 if pique else 39, cy - 2), (33, cy)], LT)
    oeil(s, 30, cy - 6, True, RED if pique else EYE)
    s.line(14, cy + 2, 7, cy + 4, AC); s.line(7, cy + 4, 4, cy + 1, AC)                   # ressort-queue
    s.poly([(20, cy), (26, cy + up - 7), (30, cy + up - 4), (24, cy + 3)], LTd)
    s.line(22, cy + 7, 22, cy + 10, AC)
    return fin(s)


def canon(etat='dort'):
    s = Spr(48, 48)
    s.rect(13, P - 6, 33, P, CUd); s.ell(17, P - 3, 4, 4, LTd); s.ell(29, P - 3, 4, 4, LTd)
    s.ell(17, P - 3, 1, 1, LTl); s.ell(29, P - 3, 1, 1, LTl)
    lev = 0 if etat == 'dort' else 3
    s.poly([(14, P - 8), (16, P - 16 - lev), (36, P - 20 - lev), (37, P - 13 - lev), (24, P - 8)], AC)
    s.ell(36, P - 17 - lev, 2, 4, (60, 60, 70))
    s.rect(18, P - 22 - lev, 22, P - 16 - lev, CU)                                        # cheminée
    if etat != 'dort':
        s.rect(23, P - 16 - lev, 27, P - 13 - lev, (30, 20, 20)); s.px(26, P - 15 - lev, EYE if etat != 'tir' else RED)
    s.outline()
    if etat != 'dort':
        for k in range(3): s.ell(19 - k * 2, P - 26 - lev - k * 4, 2 + k, 2 + k, (230, 230, 230), fx=True)
    if etat == 'tir': s.ell(40, P - 18 - lev, 3, 3, (255, 220, 140), fx=True)
    return s.image()


# ============================ PROJECTILES (16 px) ============================
def dard(ph=0):
    s = Spr(16, 16)
    s.line(3, 8, 11, 8, (80, 170, 90), 2); s.poly([(11, 6), (15, 8), (11, 10)], (200, 220, 120))
    s.px(2 + ph % 2, 8, (200, 60, 60))
    return fin(s)


def glacon(ph=0):
    s = Spr(16, 16)
    s.poly([(2, 7), (13, 5 + ph % 2), (15, 8), (13, 11 - ph % 2), (2, 9)], GL)
    s.line(4, 8, 13, 8, GLl)
    return fin(s)


def boule_feu(ph=0):
    s = Spr(16, 16)
    s.ell(9, 8, 4, 4, LA); s.poly([(6, 6), (1, 8 - ph % 2 * 2), (6, 10)], LAd)
    s.ell(10, 8, 2, 2, LAl)
    s.outline((80, 20, 10))
    return s.image()


def boulet(ph=0):
    s = Spr(16, 16)
    s.ell(8, 8, 5, 5, (60, 60, 70)); s.px(6, 6, (150, 150, 170))
    s.outline()
    s.px(1 + ph % 2, 8, (230, 230, 230), fx=True)
    return s.image()


def spore(ph=0):
    s = Spr(16, 16)
    s.ell(8, 8, 4, 4, (90, 200, 160)); s.px(7, 7, (220, 255, 245))
    s.outline(); s.px(2 + ph % 3, 3 + ph % 2, (120, 255, 220), fx=True)
    return s.image()


def bulle(ph=0):
    s = Spr(16, 16)
    r = 4 + ph % 2
    s.ell(8, 8, r, r, (150, 210, 240)); s.ell(8, 8, r - 2, r - 2, (60, 110, 160)); s.px(6, 6, (255, 255, 255))
    return fin(s)


def ame(ph=0):
    s = Spr(16, 16)
    s.ell(10, 8, 4, 4, (140, 240, 200)); s.poly([(7, 6), (1, 8 + (ph % 2) * 2 - 1), (7, 10)], (90, 180, 150))
    s.px(11, 7, (255, 255, 255))
    s.outline((24, 60, 60)); return s.image()
