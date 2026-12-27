"""Créatures du chapitre 1 des Marées de l'Ombre (Brèche-Lune), regard vers la DROITE.
- Noyé (48 px, pieds rangée 45) : d'après REF_VALIDEES/noye_base/noye_base_ref_v1.png.
- Le Collecteur (128 px, pieds rangée 125) : d'après REF_VALIDEES/collecteur/collecteur_planche_v1.png
  (géant de bois fait d'épaves, navires sur les épaules, figure de proue triste, cage thoracique de
  planches avec un noyau bleu glacé, voile déchirée en cape, bras enroulés de chaînes).
Yeux : bleu pâle pour le Noyé (fidèle à la référence), rouges quand le Collecteur annonce une attaque."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

EYE, EYEc, RED = (255, 156, 52), (255, 236, 170), (255, 72, 64)


# ============================ NOYÉ ============================
# Réf. : REF_VALIDEES/noye_base/noye_base_ref_v1.png — silhouette maigre et voûtée, capuche de toile
# beige sans visage (deux yeux bleu pâle), peau gris-brun, côtes visibles avec une lueur bleue,
# haillons bleu nuit, corde à la taille, menotte et bout de chaîne, ruisselant ; volutes violettes.
CAP, CAPd = (214, 198, 164), (160, 144, 114)          # capuche de toile
PE, PEd = (112, 98, 84), (72, 62, 56)                 # peau gris-brun
HA, HAd = (50, 62, 88), (32, 40, 60)                  # haillons bleu nuit
CO = (164, 132, 88)                                   # corde
OEIL = (210, 244, 255)
GOU = (99, 217, 234)


def noye(ph=0, agrippe=False):
    s = Spr(48, 48); P = 45; b = [0, 1, 0, 1][ph]; pas = [0, 2, 0, -2][ph]
    # jambes maigres et pieds nus
    s.line(22, P - 13, 20 - pas, P, PEd, 2); s.line(26, P - 13, 28 + pas, P, PE, 2)
    s.line(19 - pas, P, 22 - pas, P, PEd); s.line(27 + pas, P, 30 + pas, P, PE)
    # haillons (jupe déchirée) + corde
    s.poly([(18, P - 20 + b), (30, P - 20 + b), (32, P - 9), (29, P - 12), (27, P - 8), (24, P - 11), (21, P - 7), (18, P - 11)], HA)
    s.line(19, P - 12, 21, P - 8, HAd); s.line(26, P - 11, 28, P - 8, HAd)
    s.line(18, P - 20 + b, 30, P - 19 + b, CO)
    # buste voûté, côtes visibles
    s.poly([(19, P - 21 + b), (21, P - 31 + b), (30, P - 32 + b), (31, P - 21 + b)], PE)
    for y in (P - 28, P - 25): s.line(23, y + b, 29, y + b, PEd)
    s.px(26, P - 27 + b, GOU); s.px(27, P - 26 + b, GOU)
    # tête sous la capuche, penchée en avant
    s.poly([(24, P - 31 + b), (25, P - 39 + b), (31, P - 41 + b), (36, P - 36 + b), (35, P - 30 + b), (30, P - 29 + b)], CAP)
    s.poly([(22, P - 31 + b), (25, P - 33 + b), (26, P - 26 + b), (22, P - 24 + b)], CAPd)      # pan de capuche sur l'épaule
    s.poly([(30, P - 37 + b), (35, P - 35 + b), (34, P - 31 + b), (30, P - 31 + b)], PEd)      # visage dans l'ombre
    s.px(32, P - 34 + b, OEIL); s.px(34, P - 34 + b, OEIL)
    # bras longs tendus (agrippe), menotte + chaîne au bras arrière
    a = [0, 1, 0, -1][ph]; y0 = P - 29 + b; yb = y0 - (4 if agrippe else -2)
    s.line(23, y0, 19, P - 18 + a, PEd, 2); s.rect(18, P - 19 + a, 20, P - 18 + a, CO)
    for k in range(3): s.px(18 - k % 2, P - 16 + k * 2 + a, (110, 110, 118))
    s.line(29, y0, 38, yb + a, PE, 2)
    for k in (-1, 0, 1): s.line(38, yb + a, 41, yb + a + k * 2, PE)
    s.outline()
    # gouttes et volutes violettes (lueur, sans contour)
    for gx, gy in ((21, P - 3 + ph % 2), (29, P - 5), (40, yb + 4 + (ph % 2) * 2)): s.px(gx, gy, GOU, fx=True)
    for gx, gy in ((19, P - 34), (17, P - 37), (36, P - 40)): s.px(gx, gy + b, (141, 122, 215), fx=True)
    return s.image()


# ============================ LE COLLECTEUR ============================
BO, BOd, BOl, BOn = (124, 90, 60), (80, 56, 38), (168, 128, 88), (52, 36, 26)   # bois
VIS = (192, 154, 108)                                                          # visage de la figure de proue (bois clair)
CH, CHd = (128, 132, 138), (74, 76, 84)                                        # chaînes
VO, VOd = (226, 216, 190), (168, 158, 134)                                     # voile
VI = (141, 122, 215)                                                           # aura violette
NOY, NOYc = (120, 210, 255), (232, 250, 255)                                   # noyau bleu glacé
F = 125
ETATS = ['repos0', 'repos1', 'annonce', 'attaque', 'epuise', 'vaincu']


def planches(s, x0, y0, x1, y1, c=BO, cd=BOd, pas=4, vertical=True):
    s.rect(x0, y0, x1, y1, c)
    if vertical:
        for x in range(x0 + pas, x1, pas): s.line(x, y0, x, y1, cd)
    else:
        for y in range(y0 + pas, y1, pas): s.line(x0, y, x1, y, cd)


def chaine(s, x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(0, int(n) + 1, 3):
        x = x0 + (x1 - x0) * i / n; y = y0 + (y1 - y0) * i / n
        s.rect(int(x), int(y), int(x) + 1, int(y) + 1, CH if (i // 3) % 2 else CHd)


def navire(s, x, y, w, sens=1, mats=2):
    """Petite épave posée sur une épaule : coque, mâts, lambeaux de voile."""
    s.poly([(x, y), (x + w, y), (x + w - 5, y + 10), (x + 5, y + 10)], BO)
    s.line(x, y, x + w, y, BOl); s.line(x + 4, y + 4, x + w - 4, y + 4, BOd); s.line(x + 5, y + 10, x + w - 5, y + 10, BOn)
    for k in range(3, w - 3, 5): s.px(x + k, y + 2, BOn)
    for m in range(mats):
        mx = x + 6 + m * (w - 12) // max(1, mats - 1) if mats > 1 else x + w // 2
        h = 22 + (m * 7) % 11
        s.line(mx, y, mx + sens * 2, y - h, BOd, 2)
        s.line(mx - 6, y - h + 7, mx + 8, y - h + 5, BOd)
        s.poly([(mx - 5, y - h + 8), (mx + 7, y - h + 6), (mx + 5, y - h + 14), (mx, y - h + 11), (mx - 4, y - h + 15)], VO)
        s.line(mx + 2, y - h, mx + 14 * sens, y - 2, CHd)   # cordage


def collecteur(etat):
    s = Spr(128, 128)
    if etat == 'vaincu':
        for i, (x, y, w) in enumerate(((24, F - 6, 30), (50, F - 12, 34), (74, F - 5, 32), (40, F - 18, 20), (66, F - 20, 18))):
            s.poly([(x, y), (x + w, y - 3 + i % 3), (x + w, y + 3), (x, y + 5)], BO if i % 2 else BOd)
        chaine(s, 20, F, 100, F - 2)
        s.ell(64, F - 26, 8, 7, BOl); s.line(60, F - 27, 63, F - 27, BOn); s.line(66, F - 27, 69, F - 27, BOn)   # figure de proue, yeux clos
        s.poly([(40, F - 8), (52, F - 30), (60, F - 10)], VO)
        s.outline()
        for x, y in ((50, 60), (64, 44), (78, 54), (58, 28), (72, 20), (86, 36)):   # petites âmes qui montent
            s.ell(x, y, 2, 3, (200, 240, 255), fx=True); s.px(x, y - 4, (150, 220, 255), fx=True)
        return s.image()
    br = 1 if etat == 'repos1' else 0
    k = 10 if etat == 'epuise' else 0          # genou à terre : tout le haut descend
    an = etat == 'annonce'; at = etat == 'attaque'
    dy = br + k
    # cape (voile déchirée) derrière
    s.poly([(30, 40 + dy), (66, 40 + dy), (60, 108), (52, 100), (46, 112), (38, 98), (30, 106), (24, 90)], VO)
    s.line(30, 46 + dy, 26, 92, VOd); s.line(44, 50 + dy, 42, 104, VOd)
    # jambes (piliers de planches cerclés de fer + chaînes)
    if etat == 'epuise':
        planches(s, 40, 96, 56, F, BOd, BOn, 3); s.poly([(70, 98), (96, 104), (96, F), (70, F)], BO)
    else:
        planches(s, 42, 90, 56, F, BO, BOd, 3); planches(s, 70, 90, 84, F, BO, BOd, 3)
        s.rect(41, 104, 57, 106, CHd); s.rect(69, 104, 85, 106, CHd)
        chaine(s, 42, 112, 56, 118); chaine(s, 70, 114, 84, 108)
        s.rect(38, F - 3, 58, F, BOd); s.rect(68, F - 3, 90, F, BOd)          # pieds
    # bassin
    planches(s, 40, 84 + dy, 86, 92 + dy, BOd, BOn, 4)
    # bras arrière (pendant, enroulé de chaînes)
    s.line(36, 52 + dy, 28, 80 + dy, BOd, 7); s.line(28, 80 + dy, 26, 102 + dy - k, BOd, 6)
    chaine(s, 24, 66 + dy, 38, 74 + dy); chaine(s, 22, 86 + dy, 32, 92 + dy); chaine(s, 26, 104 + dy, 22, F)
    # cage thoracique de planches
    s.poly([(36, 46 + dy), (92, 46 + dy), (82, 84 + dy), (46, 84 + dy)], BOd)
    ouvert = etat == 'epuise'
    for i, y in enumerate(range(50, 84, 5)):
        yy = y + dy
        if ouvert and 56 <= y <= 74: s.line(40, yy, 52, yy + 2, BO, 2); s.line(76, yy + 2, 88, yy, BO, 2); continue
        m = (y - 50) // 4
        s.line(38 + m, yy, 64, yy + 3, BO, 2); s.line(64, yy + 3, 90 - m, yy, BO, 2)
    s.line(64, 48 + dy, 64, 84 + dy, BOl, 2)                                        # sternum
    # noyau bleu glacé
    r = 9 if ouvert else 5
    s.ell(64, 66 + dy, r + 2, r + 2, (70, 150, 220)); s.ell(64, 66 + dy, r, r, NOY); s.ell(63, 65 + dy, max(2, r // 2), max(2, r // 2), NOYc)
    # épaules : deux épaves
    navire(s, 14, 36 + dy, 40, -1, 2); navire(s, 74, 34 + dy, 42, 1, 2)
    # tête : figure de proue triste (vidéo E01, images I58 / I65 / I69, vues le 27/12) : visage de bois clair
    # vu de face, longue chevelure de bois séparée au milieu qui tombe sur les épaules, sourcils relevés
    # au milieu, regard baissé, traces de larmes, bouche tombante ; posée au centre entre les deux épaves.
    hx, hy = 64, 28 + dy
    s.poly([(hx - 11, hy - 10), (hx - 4, hy - 15), (hx + 4, hy - 15), (hx + 11, hy - 10),
            (hx + 13, hy + 18), (hx + 7, hy + 20), (hx - 7, hy + 20), (hx - 13, hy + 18)], BO)    # chevelure
    for x in (hx - 10, hx - 7, hx + 7, hx + 10): s.line(x, hy - 6, x + (1 if x > hx else -1), hy + 18, BOd)
    s.line(hx, hy - 14, hx, hy - 9, BOd)                                                          # raie au milieu
    s.poly([(hx - 6, hy - 9), (hx + 6, hy - 9), (hx + 7, hy + 4), (hx + 4, hy + 11), (hx - 4, hy + 11), (hx - 7, hy + 4)], VIS)   # visage
    s.line(hx - 6, hy - 9, hx - 1, hy - 12, BO); s.line(hx + 6, hy - 9, hx + 1, hy - 12, BO)        # mèches sur le front
    s.line(hx - 6, hy - 1, hx - 2, hy - 3, BOd); s.line(hx + 6, hy - 1, hx + 2, hy - 3, BOd)       # sourcils tristes
    col = RED if (an or at) else (200, 230, 255)
    if ouvert:
        s.line(hx - 5, hy + 1, hx - 2, hy + 1, BOn); s.line(hx + 2, hy + 1, hx + 5, hy + 1, BOn)
    else:
        s.line(hx - 5, hy + 1, hx - 2, hy + 1, BOn); s.line(hx + 2, hy + 1, hx + 5, hy + 1, BOn)   # paupières lourdes
        s.px(hx - 4, hy + 2, col); s.px(hx - 3, hy + 2, col); s.px(hx + 3, hy + 2, col); s.px(hx + 4, hy + 2, col)
    s.line(hx - 4, hy + 3, hx - 4, hy + 8, BOd); s.line(hx + 4, hy + 3, hx + 5, hy + 8, BOd)       # traces de larmes
    s.line(hx, hy + 2, hx, hy + 5, BO)                                                            # nez
    s.line(hx - 2, hy + 8, hx + 2, hy + 8, BOn); s.px(hx - 3, hy + 9, BOn); s.px(hx + 3, hy + 9, BOn)   # bouche tombante
    s.line(hx + 3, hy - 8, hx + 1, hy - 2, BOn)                                                   # fissure
    s.poly([(hx - 14, hy + 15), (hx - 4, hy + 13), (hx, hy + 17), (hx + 4, hy + 13), (hx + 14, hy + 15), (hx + 10, hy + 20), (hx - 10, hy + 20)], VO)   # voile nouée au cou
    # bras avant
    if at:   # balayage : bras tendu vers l'avant au ras du sol, chaîne qui fouette
        s.line(90, 52 + dy, 106, 80, BO, 7); s.line(106, 80, 120, 104, BO, 6)
        chaine(s, 96, 62, 104, 72); chaine(s, 120, 104, 127, 122); chaine(s, 120, 108, 100, F)
        s.ell(121, 106, 5, 4, BOl)
    elif an:  # bras levé (armé)
        s.line(90, 52 + dy, 104, 34, BO, 7); s.line(104, 34, 112, 12, BO, 6)
        chaine(s, 96, 46, 106, 40); chaine(s, 112, 12, 118, 40); s.ell(112, 10, 5, 4, BOl)
    else:
        s.line(90, 52 + dy, 98, 80 + dy, BO, 7); s.line(98, 80 + dy, 100, 104 + dy - k, BO, 6)
        chaine(s, 92, 64 + dy, 102, 72 + dy); chaine(s, 96, 88 + dy, 104, 94 + dy); chaine(s, 100, 106 + dy, 108, F)
        s.ell(100, 106 + dy - k, 5, 4, BOl)
    s.outline()
    # aura violette (couche lumineuse, quelques pixels autour du corps) + éclat du noyau
    for x, y in ((34, 44), (94, 42), (30, 70), (98, 66), (36, 96), (92, 96), (64, 20)):
        s.px(x, y + dy, VI, fx=True); s.px(x + 1, y + dy + 2, VI, fx=True)
    if ouvert: s.ell(64, 66 + dy, 3, 3, (255, 255, 255), fx=True)
    if an: s.ell(hx - 3, hy + 2, 1, 1, (255, 200, 200), fx=True); s.ell(hx + 4, hy + 2, 1, 1, (255, 200, 200), fx=True)
    return s.image()


def feuille_collecteur():
    sh = Image.new('RGBA', (128 * 6, 128))
    for i, e in enumerate(ETATS): sh.alpha_composite(collecteur(e), (i * 128, 0))
    return sh


def ligne(ims, t):
    sh = Image.new('RGBA', (t * len(ims), t))
    for i, im in enumerate(ims): sh.alpha_composite(im, (i * t, 0))
    return sh


# ============================ HOMME DE MAIN (chapitre 3) ============================
# Gardes de Fennick, le revendeur de documents (script S1E03, séq. 3-4) : des humains, pas des Noyés.
# Aucune REF validée pour eux : silhouette simple, casquette plate, veste de docker, gourdin.
HM_V, HM_Vd = (70, 74, 86), (44, 46, 56)            # veste
HM_P, HM_Pd = (84, 66, 50), (56, 44, 34)            # pantalon
HM_B = (40, 30, 26)                                 # bottes, casquette
HM_S, HM_Sd = (214, 168, 132), (170, 126, 96)       # peau


def homme_de_main(ph=0):
    s = Spr(48, 48); P = 45; b = [0, 1, 0, 1][ph]; pas = [0, 3, 0, -3][ph]
    s.line(22, P - 12, 21 - pas, P - 1, HM_Pd, 3); s.line(26, P - 12, 27 + pas, P - 1, HM_P, 3)
    s.rect(18 - pas, P - 2, 23 - pas, P, HM_B); s.rect(25 + pas, P - 2, 30 + pas, P, HM_B)
    s.poly([(18, P - 27 + b), (31, P - 27 + b), (32, P - 11 + b), (17, P - 11 + b)], HM_V)          # veste
    s.line(24, P - 26 + b, 24, P - 12 + b, HM_Vd); s.rect(17, P - 14 + b, 32, P - 13 + b, HM_B)      # boutonnage, ceinture
    s.rect(21, P - 33 + b, 29, P - 27 + b, HM_S); s.rect(21, P - 29 + b, 29, P - 27 + b, HM_Sd)       # visage, barbe de trois jours
    s.px(27, P - 31 + b, (30, 24, 24)); s.rect(20, P - 36 + b, 30, P - 33 + b, HM_B); s.rect(28, P - 34 + b, 32, P - 33 + b, HM_B)   # œil, casquette plate
    a = [0, 1, 0, -1][ph]
    s.line(19, P - 25 + b, 16, P - 15 + a, HM_Vd, 3); s.line(30, P - 25 + b, 34, P - 17 - a, HM_V, 3)   # bras
    s.line(34, P - 17 - a, 39, P - 28 - a, (110, 80, 52), 3)                                         # gourdin
    s.outline()
    return s.image()


# Veilleur de garde (S1E10, poste de Salvaire) : REF des Veilleurs pas vue côté jeu au 26/12 ; d'après le canon reçu du projet
# vidéo : long manteau bleu marine à liserés dorés, ceinture de cuir brun, insigne en LOSANGE (jamais une étoile), tête nue.
VG_M, VG_Md, VG_Or = (38, 48, 84), (24, 30, 56), (206, 168, 84)
VG_C, VG_S, VG_Ch = (96, 62, 40), (222, 178, 140), (60, 44, 34)
VG_A, VG_Ad, VG_Al = (132, 138, 148), (86, 92, 102), (186, 192, 200)     # acier : casque, épaulières, brassards
VG_N = (28, 28, 34)                                                     # pantalon noir


def veilleur_garde(ph=0):
    """Veilleur de garde (S1E10), d'après REF_VALIDEES/veilleurs/veilleurs_ref_v1.png (vue le 27/12) :
    long manteau bleu marine à liserés dorés, épaulières et brassards d'acier, casque d'acier rond,
    insigne en LOSANGE sur la poitrine, ceinture de cuir à sacoche, pantalon noir, bottes brunes."""
    s = Spr(48, 48); P = 45; b = [0, 1, 0, 1][ph]; pas = [0, 3, 0, -3][ph]
    s.line(22, P - 10, 21 - pas, P - 4, VG_N, 3); s.line(26, P - 10, 27 + pas, P - 4, VG_N, 3)
    s.rect(18 - pas, P - 5, 23 - pas, P, VG_C); s.rect(25 + pas, P - 5, 30 + pas, P, VG_C)                # hautes bottes brunes
    s.poly([(18, P - 28 + b), (31, P - 28 + b), (33, P - 8), (16, P - 8)], VG_M)                           # long manteau
    s.line(16, P - 8, 33, P - 8, VG_Or); s.line(25, P - 27 + b, 25, P - 9, VG_Or)                          # liserés dorés
    s.line(20, P - 12, 22, P - 10, VG_Or); s.line(28, P - 12, 30, P - 10, VG_Or)                          # motif doré du bas
    s.rect(17, P - 17 + b, 32, P - 16 + b, VG_C); s.rect(19, P - 16 + b, 22, P - 13 + b, VG_C)            # ceinture, sacoche
    s.px(25, P - 17 + b, VG_Al)
    for dy, w in ((-2, 0), (-1, 1), (0, 2), (1, 1), (2, 0)):                                              # insigne en LOSANGE (contour doré)
        s.px(29 - w, P - 23 + b + dy, VG_Or); s.px(29 + w, P - 23 + b + dy, VG_Or)
    s.rect(22, P - 34 + b, 29, P - 28 + b, VG_S); s.rect(22, P - 30 + b, 23, P - 28 + b, VG_Ch)           # visage
    s.px(27, P - 32 + b, (30, 24, 24))
    s.rect(20, P - 37 + b, 30, P - 34 + b, VG_A); s.line(19, P - 33 + b, 31, P - 33 + b, VG_Ad)           # casque d'acier à bord
    s.line(21, P - 37 + b, 29, P - 37 + b, VG_Al); s.px(25, P - 35 + b, VG_Or)
    a = [0, 1, 0, -1][ph]
    s.line(19, P - 26 + b, 16, P - 16 + a, VG_Md, 3); s.line(17, P - 20 + a, 16, P - 16 + a, VG_Ad, 3)   # bras, brassards
    s.line(30, P - 26 + b, 34, P - 18 - a, VG_M, 3); s.line(33, P - 21 - a, 34, P - 18 - a, VG_A, 3)
    s.rect(17, P - 29 + b, 21, P - 26 + b, VG_Ad); s.rect(28, P - 29 + b, 32, P - 26 + b, VG_A)          # épaulières
    s.line(28, P - 29 + b, 32, P - 29 + b, VG_Al)
    s.line(36, P - 34 - a, 33, P - 4 - a, (120, 96, 64), 2); s.px(36, P - 35 - a, VG_Or)                     # bâton de garde
    s.outline()
    return s.image()


def ennemis():
    return {
        'homme_de_main': (ligne([homme_de_main(i) for i in range(4)], 48), 48, {'marche': [0, 1, 2, 3]}, 45),
        'noye': (ligne([noye(i) for i in range(4)], 48), 48, {'marche': [0, 1, 2, 3]}, 45),
        'veilleur_garde': (ligne([veilleur_garde(i) for i in range(4)], 48), 48, {'marche': [0, 1, 2, 3]}, 45),
        'collecteur': (feuille_collecteur(), 128, {'repos': [0, 1], 'annonce': [2], 'attaque': [3], 'epuise': [4], 'vaincu': [5]}, 125),
    }


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
    E = ennemis()
    for n, (sh, t, _, _) in E.items():
        ap = Image.new('RGBA', sh.size, (150, 176, 184, 255)); ap.alpha_composite(sh)
        ap.resize((sh.width * 3, sh.height * 3), Image.NEAREST).save(f'{out}/{n}_apercu.png')
