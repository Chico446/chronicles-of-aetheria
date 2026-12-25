"""Le Mangeur de noms (S1E07 « L'Île sans ombre »), boss du chapitre 7, regard vers la DROITE.
Fiche décrite par le projet vidéo (REF_VALIDEES, image pas encore vue côté jeu) : masse de filets d'environ 3,5 m,
visages pâles pris dans les mailles, lueur bleu glacé. Silhouette choisie par okba le 25/12 : B « la voile dressée »
(planche /mnt/project-files/propositions/mangeur_de_noms_v1.png). Feuille 128 px, pieds rangée 125 :
0-1 repos, 2 annonce, 3 attaque (bras de filets levés), 4 épuisé (affaissé, lueur exposée), 5 vaincu (filet qui coule).
Projectile « filet » 16 px (4 images)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

FI, FId, FIl = (78, 88, 92), (46, 54, 60), (120, 132, 134)
FL, FLc = (200, 150, 70), (240, 200, 120)
VIS, VISd, BOU = (214, 226, 232), (150, 168, 180), (40, 50, 60)
GL, GLc, GLo = (90, 170, 235), (190, 235, 255), (50, 110, 170)
RED = (255, 80, 70)
T = 128; F = T - 3


def maille(s, pas=7, c=FIl):
    for y in range(T):
        for x in range(T):
            if s.get(x, y) and s.get(x - 2, y) and s.get(x + 2, y) and ((x + y) % pas == 0 or (x - y) % pas == 0): s.px(x, y, c)


def visage(s, x, y, r=4, ouvert=True, oeil=None):
    s.ell(x, y, r, r + 1, VIS); s.px(x - 2, y - 1, oeil or VISd); s.px(x + 2, y - 1, oeil or VISd)
    if ouvert: s.ell(x, y + 2, 1, 2 if r > 3 else 1, BOU)
    else: s.line(x - 1, y + 2, x + 1, y + 2, VISd)


def lueur(s, x, y, r, c=GL):
    s.ell(x, y, r + 3, r + 3, GLo); s.ell(x, y, r, r, c); s.ell(x - 1, y - 1, max(1, r // 2), max(1, r // 2), GLc)


def flotteurs(s, pts):
    for x, y in pts: s.ell(x, y, 3, 2, FL); s.px(x - 1, y - 1, FLc)


def mangeur(etat):
    s = Spr(T, T); r = random.Random(7)
    if etat == 'vaincu':     # le filet retombe et coule, les visages s'apaisent
        s.poly([(10, F), (24, F - 14), (50, F - 20), (80, F - 18), (106, F - 12), (120, F)], FId)
        s.poly([(18, F), (30, F - 10), (60, F - 14), (98, F - 8), (112, F)], FI); maille(s)
        for x in (36, 60, 86): visage(s, x, F - 8, 3, False)
        flotteurs(s, ((28, F - 12), (72, F - 16), (100, F - 9)))
        s.outline()
        for x, y in ((40, 70), (62, 52), (84, 64), (52, 34), (76, 26)):    # souvenirs libérés
            s.ell(x, y, 3, 3, (200, 240, 255), fx=True); s.px(x, y - 5, (150, 220, 255), fx=True)
        return s.image()
    br = 2 if etat == 'repos1' else 0
    k = 16 if etat == 'epuise' else 0         # affaissé
    at = etat == 'attaque'; an = etat == 'annonce'
    dy = br + k; cx = 64
    # corps : voile de filets dressée
    s.poly([(cx - 30, F), (cx - 40, F - 60 + dy), (cx - 24, F - 104 + dy), (cx, F - 118 + dy), (cx + 24, F - 104 + dy),
            (cx + 40, F - 60 + dy), (cx + 30, F), (cx + 16, F - 8), (cx, F), (cx - 16, F - 8)], FId)
    s.poly([(cx - 22, F - 6), (cx - 28, F - 58 + dy), (cx - 16, F - 96 + dy), (cx, F - 108 + dy), (cx + 16, F - 96 + dy),
            (cx + 28, F - 58 + dy), (cx + 22, F - 6)], FI)
    # bras de filets
    if at:     # levés, prêts à ramasser / lancer
        s.line(cx - 24, F - 74 + dy, cx - 46, F - 104, FId, 6); s.line(cx - 46, F - 104, cx - 58, F - 112, FId, 4)
        s.line(cx + 24, F - 74 + dy, cx + 50, F - 100, FId, 6); s.line(cx + 50, F - 100, cx + 62, F - 106, FId, 4)
    elif etat == 'epuise':   # pendants, au sol
        s.line(cx - 26, F - 50, cx - 50, F - 10, FId, 5); s.line(cx - 50, F - 10, cx - 58, F, FId, 3)
        s.line(cx + 26, F - 50, cx + 50, F - 10, FId, 5); s.line(cx + 50, F - 10, cx + 58, F, FId, 3)
    else:
        s.line(cx - 24, F - 70 + dy, cx - 46, F - 40, FId, 6); s.line(cx - 46, F - 40, cx - 52, F - 4, FId, 5)
        s.line(cx + 24, F - 70 + dy, cx + 50, F - 44, FId, 6); s.line(cx + 50, F - 44, cx + 56, F - 6, FId, 5)
        for x in (-56, -52, -48): s.line(cx - 52, F - 4, cx + x, F, FIl)
        for x in (52, 56, 60): s.line(cx + 56, F - 6, cx + x, F, FIl)
    maille(s)
    # lueur bleu glacé (le « garde-manger ») : plus grande quand il est épuisé
    lueur(s, cx, F - 62 + dy, 12 if etat == 'epuise' else 8, RED if an else GL)
    # visages pris dans les mailles ; celui du haut sert de tête
    oeil = RED if (an or at) else None
    visage(s, cx, F - 92 + dy, 6, True, oeil)
    for x, y in ((cx - 16, F - 72), (cx + 16, F - 76), (cx - 12, F - 40), (cx + 12, F - 36), (cx, F - 18)):
        visage(s, x, y + (dy if y < F - 50 else 0), 4, r.random() < .6)
    if not at and etat != 'epuise':
        visage(s, cx - 46, F - 40, 3, True); visage(s, cx + 50, F - 44, 3, True)
    flotteurs(s, ((cx - 20, F - 100 + dy), (cx + 20, F - 98 + dy), (cx - 6, F - 52 + dy), (cx + 8, F - 24)))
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
