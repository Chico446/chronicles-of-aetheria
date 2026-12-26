"""Le Siphon (S1E08 « Le Marchand de souvenirs »), boss du chapitre 8.
REF validée côté vidéo (siphon_ref_v1.png, sur le Mac d'okba) PAS ENCORE VUE côté jeu au 26/12 (Mac hors ligne).
Dessiné d'après sa description : tourbillon d'eau noire d'environ 5 m, sans visage ni corps, lueur bleu glacé au fond ;
script : « une bouche d'eau qui aspire », attiré par les fioles. À recaler sur la REF dès que le Mac est joignable.
Feuille 128 px, pieds rangée 125 : 0-1 repos (il tourne), 2 annonce, 3 attaque (il s'ouvre et aspire),
4 épuisé (affaissé, lueur à nu), 5 vaincu (redevenu de l'eau). Projectile « fiole » 16 px (4 images)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Spr
from PIL import Image

NO, NOd, NOm, NOl = (16, 20, 32), (8, 10, 18), (40, 54, 84), (96, 128, 176)
EC = (200, 226, 250)
GL, GLc, GLo = (90, 170, 235), (200, 240, 255), (50, 110, 170)
RED, REDc = (255, 80, 70), (255, 190, 170)
VER, VERl = (150, 190, 210), (230, 246, 255)
T = 128; F = T - 3


def entonnoir(s, haut, larg_h, larg_b, ph, cx=64, vague=3.0):
    """trombe d'eau noire : large en haut, étroite en bas ; bandes en spirale qui tournent avec ph"""
    y0 = F - haut
    for y in range(y0, F + 1):
        t = (y - y0) / max(1, haut)
        w = larg_h * (1 - t) ** 1.25 + larg_b * t + math.sin(y / 9 + ph * 2) * vague * (1 - t)
        dx = math.sin(t * 5 + ph) * 4 * (1 - t)
        x0, x1 = int(cx + dx - w), int(cx + dx + w)
        for x in range(x0, x1 + 1):
            u = (x - (cx + dx)) / max(1, w)                     # -1 .. 1 à travers la trombe
            band = math.sin(u * 3.2 + y / 5.5 - ph * 3)        # spirale
            c = NO
            if band > 0.82: c = NOl
            elif band > 0.45: c = NOm
            if abs(u) > 0.86: c = NOd
            s.px(x, y, c)
    # bouche ouverte au sommet (on voit l'intérieur du tourbillon) et remous à la base
    s.ell(cx, y0 + 3, int(larg_h) - 2, 5, NOm); s.ell(cx, y0 + 4, int(larg_h) - 8, 3, NOd)
    for k in range(-int(larg_h) + 4, int(larg_h) - 4, 6):
        s.px(cx + k + int(ph * 3) % 6, y0 + (0 if (k // 6) % 2 else 1), EC)
    s.ell(cx, F - 1, int(larg_b) + 14, 2, NOm); s.line(cx - larg_b - 12, F - 1, cx - larg_b - 4, F - 1, EC); s.line(cx + larg_b + 4, F - 1, cx + larg_b + 12, F - 1, EC)


def lueur(s, x, y, r, c=GL, cc=GLc):
    s.ell(x, y, r + 3, r + 2, GLo); s.ell(x, y, r, max(1, r - 2), c); s.ell(x, y - 1, max(1, r // 2), max(1, r // 3), cc)


def gouttes(s, r, n, cx=64, haut=110, larg=52):
    for _ in range(n):
        x = cx + r.randint(-larg - 8, larg + 8); y = F - haut + r.randint(-10, 30)
        s.px(x, y, EC); s.px(x, y + 1, NOl)


def siphon(etat):
    s = Spr(T, T); r = random.Random({'repos0': 1, 'repos1': 2, 'annonce': 3, 'attaque': 4, 'epuise': 5, 'vaincu': 6}[etat])
    if etat == 'vaincu':          # redevenu de l'eau : une flaque qui s'étale, quelques remous
        s.ell(64, F - 2, 46, 4, NOm); s.ell(64, F - 3, 34, 3, NO); s.ell(64, F - 3, 18, 2, NOl)
        s.outline()
        for x, y in ((40, 96), (60, 80), (84, 92), (52, 64), (74, 58)):      # souvenirs libérés
            s.ell(x, y, 2, 2, GLc, fx=True)
        return s.image()
    if etat == 'epuise':          # privé de fioles : il s'effondre sur lui-même
        entonnoir(s, 46, 34, 16, 0.7, vague=2)
        s.outline(); lueur(s, 64, F - 12, 9)
        gouttes(s, r, 10, haut=60, larg=36)
        return s.image()
    ph = {'repos0': 0.0, 'repos1': 1.0, 'annonce': 0.5, 'attaque': 1.6}[etat]
    larg = 56 if etat == 'attaque' else 50
    entonnoir(s, 116, larg, 9, ph)
    s.outline()
    an = etat == 'annonce'
    lueur(s, 64, F - 14, 6 if not an else 7, RED if an else GL, REDc if an else GLc)
    if etat == 'attaque':         # la bouche s'ouvre en haut : l'air est aspiré
        s.ell(64, F - 112, 30, 4, NOd)
        for k in range(6): s.line(14 + k * 3, F - 100 + k * 9, 30 + k * 2, F - 102 + k * 9, EC)
        for k in range(6): s.line(114 - k * 3, F - 100 + k * 9, 98 - k * 2, F - 102 + k * 9, EC)
    gouttes(s, r, 14)
    return s.image()


ETATS = ['repos0', 'repos1', 'annonce', 'attaque', 'epuise', 'vaincu']


def feuille():
    sh = Image.new('RGBA', (T * 6, T))
    for i, e in enumerate(ETATS): sh.alpha_composite(siphon(e), (i * T, 0))
    return sh


def fiole(ph=0):
    """fiole sonore lancée : petit flacon de verre, bouchon de liège, lumière qui tourne dedans"""
    s = Spr(16, 16)
    s.ell(8, 10, 4, 4, VER); s.rect(7, 3, 9, 6, VER); s.rect(7, 1, 9, 2, (168, 104, 62))
    s.ell(8, 10, 2, 2, GL); s.px(8 + (1 if ph % 2 else -1), 9 + (ph // 2), GLc); s.px(6, 8, VERl)
    s.outline()
    im = s.image()
    return im.rotate(-90 * ph, resample=Image.NEAREST)


def ennemis():
    lig = Image.new('RGBA', (64, 16))
    for i in range(4): lig.alpha_composite(fiole(i), (i * 16, 0))
    return {
        'siphon': (feuille(), T, {'repos': [0, 1], 'annonce': [2], 'attaque': [3], 'epuise': [4], 'vaincu': [5]}, F),
        'fiole': (lig, 16, {'vol': [0, 1, 2, 3]}, 8),
    }


if __name__ == '__main__':
    sh = feuille(); ap = Image.new('RGBA', sh.size, (40, 30, 50, 255)); ap.alpha_composite(sh)
    ap.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/siphon.png')
