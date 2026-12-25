"""Le Mangeur de noms (S1E07 « L'Île sans ombre »), boss du chapitre 7, regard vers la DROITE.
Dessiné d'après la REF validée (Projet vidéo/00_SERIE/REF_VALIDEES/mangeur_de_noms/mangeur_de_noms_ref_v1.png, vue le 25/12) :
géant de bois flotté, capuche de toile, masque de bois aux yeux bleu glacé, cage thoracique ouverte sur un cœur bleu,
bras enroulés de cordes, jupe bleue déchirée, ceinture de flotteurs, masques pâles accrochés aux filets. Feuille 128 px, pieds rangée 125 :
0-1 repos, 2 annonce, 3 attaque (bras de filets levés), 4 épuisé (affaissé, lueur exposée), 5 vaincu (filet qui coule).
Projectile « filet » 16 px (4 images)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

# Couleurs relevées sur mangeur_de_noms_ref_v1.png (Projet vidéo/00_SERIE/REF_VALIDEES/mangeur_de_noms/, validée par okba)
BO, BOd, BOl = (112, 92, 72), (70, 56, 44), (150, 128, 100)       # bois flotté (corps, bras)
CA, CAd, CAl = (206, 192, 158), (156, 142, 110), (232, 222, 192)  # capuche de toile
MA, MAd = (138, 112, 84), (96, 76, 58)                              # masque de bois
JU, JUd = (54, 70, 100), (34, 44, 68)                               # jupe de toile bleue déchirée
CO, COd = (176, 138, 88), (120, 92, 58)                             # cordes
FL, FLc = (168, 104, 62), (206, 146, 96)                            # flotteurs en liège
FI, FId, FIl = (78, 88, 92), (46, 54, 60), (120, 132, 134)         # filets (projectile)
VIS, VISd, BOU = (222, 226, 222), (160, 166, 164), (40, 44, 50)    # masques pâles accrochés
GL, GLc, GLo = (90, 170, 235), (200, 240, 255), (50, 110, 170)
VIO = (150, 130, 220)
RED = (255, 80, 70)
T = 128; F = T - 3


def maille(s, x0, y0, x1, y1, pas=5, c=BOd):
    for y in range(y0, y1):
        for x in range(x0, x1):
            if s.get(x, y) and ((x + y) % pas == 0 or (x - y) % pas == 0): s.px(x, y, c)


def lueur(s, x, y, r, c=GL):
    s.ell(x, y, r + 2, r + 2, GLo); s.ell(x, y, r, r, c); s.ell(x, y - 1, max(1, r // 2), max(1, r // 2), GLc)


def flotteurs(s, pts):
    for x, y in pts: s.ell(x, y, 3, 2, FL); s.px(x - 1, y - 1, FLc); s.px(x + 2, y + 1, COd)


def bras(s, pts, w0=8, w1=6, cordes=True):
    """bras de bois flotté (épaule, coude, poignet), enroulé de cordes"""
    for k in range(len(pts) - 1):
        w = w0 if k == 0 else w1
        s.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], BOd, w + 2)
    for k in range(len(pts) - 1):
        w = w0 if k == 0 else w1
        s.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], BO, w)
        s.line(pts[k][0] - 1, pts[k][1], pts[k + 1][0] - 1, pts[k + 1][1], BOl, 1)
    if cordes:
        for k in range(len(pts) - 1):
            (ax, ay), (bx, by) = pts[k], pts[k + 1]
            n = 4
            for t in range(1, n):
                x, y = ax + (bx - ax) * t / n, ay + (by - ay) * t / n
                s.line(x - 4, y - 2, x + 4, y + 2, CO, 2); s.line(x - 4, y, x + 4, y + 4, COd)


def main(s, x, y, sens=1, ouverte=False):
    """main griffue, doigts vers le bas (ou vers l'avant si ouverte)"""
    s.ell(x, y, 5, 4, BO)
    for d in (-4, -1, 2, 5):
        if ouverte: s.line(x + 3 * sens, y + d // 2, x + 11 * sens, y + d * 2 // 2 - 2, BOd, 2)
        else: s.line(x + d, y + 2, x + d * 1.4, y + 10, BOd, 2)


def capuche(s, cx, ty, larg=28, oeil=GLc):
    """capuche de toile déchirée retombant sur les épaules ; masque de bois long, yeux bleu glacé"""
    s.poly([(cx - 2, ty), (cx + 6, ty + 1), (cx + 12, ty + 10), (cx + 16, ty + 20), (cx + larg, ty + 26), (cx + larg - 2, ty + 31),
            (cx + larg - 7, ty + 28), (cx + larg - 10, ty + 34), (cx + 14, ty + 30), (cx + 8, ty + 36), (cx + 2, ty + 31), (cx - 6, ty + 35),
            (cx - 12, ty + 29), (cx - 18, ty + 33), (cx - larg + 4, ty + 29), (cx - larg, ty + 31), (cx - larg + 1, ty + 25),
            (cx - 16, ty + 20), (cx - 12, ty + 8), (cx - 7, ty + 2)], CA)
    s.poly([(cx + 12, ty + 12), (cx + 16, ty + 20), (cx + larg - 1, ty + 27), (cx + larg - 8, ty + 29), (cx + 12, ty + 27)], CAd)
    s.poly([(cx - larg + 2, ty + 27), (cx - 16, ty + 22), (cx - 14, ty + 30)], CAd)
    s.line(cx - 4, ty + 3, cx - 10, ty + 14, CAl); s.px(cx + 3, ty + 1, CAl)
    s.ell(cx, ty + 15, 6, 9, (24, 22, 26))                   # creux de la capuche
    s.ell(cx, ty + 16, 5, 8, MA)                             # masque de bois
    s.line(cx + 4, ty + 11, cx + 4, ty + 23, MAd); s.line(cx - 1, ty + 9, cx - 1, ty + 24, MAd)
    for ex in (cx - 1, cx + 3):                              # fentes des yeux, bleu glacé
        s.rect(ex - 1, ty + 14, ex, ty + 15, oeil); s.px(ex - 1, ty + 13, GL)
    for x in (cx - 14, cx - 4, cx + 9, cx + 20):            # lambeaux
        s.line(x, ty + 30, x + 1, ty + 37, CAd)


def masque_pale(s, x, y):
    s.ell(x, y, 3, 4, VIS); s.px(x - 1, y - 1, BOU); s.px(x + 1, y - 1, BOU); s.ell(x, y + 2, 1, 1, BOU); s.px(x + 2, y + 3, VISd)


def jupe(s, cx, y0, dy=0):
    bas = [(cx + 24, F - 14), (cx + 20, F - 4), (cx + 14, F - 12), (cx + 8, F - 2), (cx + 2, F - 10), (cx - 4, F - 1),
           (cx - 10, F - 11), (cx - 16, F - 3), (cx - 22, F - 12), (cx - 26, F - 6)]
    s.poly([(cx - 18, y0), (cx + 18, y0)] + bas, JU)
    s.poly([(cx + 6, y0 + 2), (cx + 18, y0)] + bas[:4], JUd)
    for x in (cx - 18, cx - 8, cx + 4, cx + 14):          # filets et algues qui pendent jusqu'au sol
        s.line(x, F - 8, x + 2, F, FIl); s.line(x + 3, F - 10, x + 1, F, (70, 96, 60))
    for x, y in ((cx - 10, y0 + 14), (cx + 8, y0 + 22), (cx - 2, y0 + 30)): s.ell(x, y, 1, 1, (150, 160, 170))   # coquillages


def debout(s, etat, dy):
    cx = 62; at = etat == 'attaque'; an = etat == 'annonce'
    ep = F - 90 + dy                                         # ligne des épaules
    jupe(s, cx, F - 50 + dy // 2)
    # bras gauche (arrière-plan) puis torse
    if an: bras(s, [(cx - 22, ep + 4), (cx - 40, ep - 8), (cx - 50, ep - 26)])
    else: bras(s, [(cx - 22, ep + 4), (cx - 36, ep + 36), (cx - 40, F - 18)])
    s.poly([(cx - 26, ep), (cx + 26, ep), (cx + 18, ep + 26), (cx + 14, F - 48 + dy // 2), (cx - 14, F - 48 + dy // 2), (cx - 18, ep + 26)], BO)
    s.poly([(cx + 8, ep), (cx + 26, ep), (cx + 18, ep + 26), (cx + 14, F - 48 + dy // 2), (cx + 6, F - 48)], BOd)
    # cage thoracique ouverte, cœur bleu glacé
    s.ell(cx, ep + 22, 11, 10, (26, 26, 34))
    for k in range(4): s.line(cx - 11, ep + 15 + k * 4, cx + 11, ep + 15 + k * 4, BOl if k % 2 == 0 else BO)
    s.line(cx, ep + 12, cx, ep + 34, BOd, 2)
    lueur(s, cx + 1, ep + 22, 6 if an else 4, RED if an else GL)
    maille(s, cx - 26, ep - 2, cx + 26, ep + 12, 6, CO)
    s.line(cx - 24, ep + 10, cx + 24, ep + 10, COd)
    # ceinture de corde et flotteurs
    yb = F - 50 + dy // 2
    s.line(cx - 18, yb, cx + 18, yb + 1, CO, 3); s.line(cx - 18, yb + 3, cx + 18, yb + 4, COd, 1)
    flotteurs(s, ((cx - 20, yb + 2), (cx + 20, yb + 3), (cx - 6, yb + 4), (cx + 8, yb + 4)))
    # bras droit (premier plan)
    if at:
        bras(s, [(cx + 22, ep + 4), (cx + 44, ep + 2), (cx + 58, ep - 6)]); main(s, cx + 60, ep - 6, 1, True)
    elif an:
        bras(s, [(cx + 22, ep + 4), (cx + 40, ep - 8), (cx + 50, ep - 26)]); main(s, cx + 50, ep - 30, 1, True)
    else:
        bras(s, [(cx + 22, ep + 4), (cx + 38, ep + 36), (cx + 42, F - 18)]); main(s, cx + 42, F - 16)
    if not an: main(s, cx - 40, F - 16)
    else: main(s, cx - 50, ep - 30, -1, True)
    capuche(s, cx, ep - 24, 30, RED if (an or at) else GLc)
    masque_pale(s, cx - 20, ep + 8)
    if etat != 'attaque':                                    # eau qui goutte
        for x in (cx - 38, cx + 44, cx - 4): s.px(x, F - 2, GL); s.px(x, F - 4, GLc)


def rampant(s):
    """épuisé : à quatre pattes comme sur la REF, cœur à nu"""
    cx = 60; y = F - 34
    jupe_pts = [(cx - 34, y - 2), (cx - 10, y - 6), (cx - 12, F - 10), (cx - 22, F - 4), (cx - 30, F - 12), (cx - 42, F - 6)]
    s.poly(jupe_pts, JU)
    bras(s, [(cx + 8, y + 2), (cx + 2, F - 12)], 7, 6, False); main(s, cx + 2, F - 8)
    s.poly([(cx - 34, y - 4), (cx + 22, y - 12), (cx + 28, y + 8), (cx - 30, y + 14)], BO)
    maille(s, cx - 34, y - 14, cx + 28, y + 2)
    s.ell(cx - 2, y + 8, 9, 6, (26, 26, 34)); lueur(s, cx - 2, y + 8, 6)
    bras(s, [(cx + 24, y), (cx + 40, F - 12)], 7, 6, False); main(s, cx + 42, F - 8)
    capuche(s, cx + 34, y - 22, 20)
    for k, (x, yy) in enumerate(((cx - 20, y - 30), (cx + 2, y - 36), (cx + 20, y - 28))):   # fumée violette
        s.line(x, yy + 12, x + 4, yy, VIO, 1, fx=True); s.px(x + 4, yy - 1, (200, 190, 240), fx=True)


def mangeur(etat):
    s = Spr(T, T)
    if etat == 'vaincu':     # effondré, il se défait : souvenirs libérés
        y = F - 10
        s.poly([(14, F), (30, y - 4), (70, y - 8), (100, y - 2), (116, F)], JU)
        bras(s, [(70, y - 4), (96, y - 20), (112, y - 34)], 6, 5, True)
        s.poly([(24, F), (36, y - 10), (74, y - 12), (82, F)], BO)
        lueur(s, 52, y - 4, 3)
        capuche(s, 30, y - 30, 18)
        flotteurs(s, ((90, F - 3), (100, F - 2)))
        s.outline()
        for x, yy in ((40, 70), (62, 52), (84, 64), (52, 34), (76, 26)):
            s.ell(x, yy, 3, 3, (200, 240, 255), fx=True); s.px(x, yy - 5, (150, 220, 255), fx=True)
        return s.image()
    if etat == 'epuise':
        rampant(s); s.outline(); return s.image()
    debout(s, etat, 2 if etat == 'repos1' else 0)
    s.outline()
    return s.image()


ETATS = ['repos0', 'repos1', 'annonce', 'attaque', 'epuise', 'vaincu']


def feuille():
    sh = Image.new('RGBA', (T * 6, T))
    for i, e in enumerate(ETATS): sh.alpha_composite(mangeur(e), (i * T, 0))
    return sh


def filet(ph=0):
    s = Spr(16, 16); a = ph * math.pi / 2
    pts = [(8 + 7 * math.cos(a + i * math.pi / 2), 8 + 7 * math.sin(a + i * math.pi / 2)) for i in range(4)]
    s.poly(pts, FId)
    for i in range(4): s.line(pts[i][0], pts[i][1], pts[(i + 2) % 4][0], pts[(i + 2) % 4][1], FIl)
    s.px(pts[0][0], pts[0][1], FL); s.outline()
    return s.image()


def ennemis():
    lig = Image.new('RGBA', (64, 16))
    for i in range(4): lig.alpha_composite(filet(i), (i * 16, 0))
    return {
        'mangeur_noms': (feuille(), T, {'repos': [0, 1], 'annonce': [2], 'attaque': [3], 'epuise': [4], 'vaincu': [5]}, F),
        'filet': (lig, 16, {'vol': [0, 1, 2, 3]}, 8),
    }


if __name__ == '__main__':
    sh = feuille(); ap = Image.new('RGBA', sh.size, (26, 34, 48, 255)); ap.alpha_composite(sh)
    ap.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mangeur.png')
