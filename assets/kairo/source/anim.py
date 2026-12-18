"""Kairo - images d'animation 48x48 pour le jeu (sans effets : le jeu dessine l'arc du coup et l'aura)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kairo import Spr, HEAD, HEAD_TOUCHE, tail, sash_tails, sword, scabbard, torso, sash, arm, leg
from PIL import Image


def kairo(u=(0, 0), lean=0, legB=((21, 33), (20, 38), (20, 46)), legF=((27, 33), (28, 38), (28, 46)),
          armB=((16, 19), (15, 24), (15, 29)), armF=((31, 19), (33, 24), (31, 28)),
          tailv=(-4, 3), sashv=((11, 38), (13, 40)), sheath=True, blade=None, armF_front=True, head=None):
    """Kairo regard à droite. u = décalage du haut du corps. Coordonnées des membres absolues
    (épaules décalées automatiquement de u)."""
    s = Spr(); ux, uy = u; cx = 24 + ux
    def sh(p): return (p[0] + ux, p[1] + uy)
    if sheath:
        scabbard(s, 35 + ux + lean, 11 + uy, 12 + ux, 37 + uy)
    else:
        s.line(30 + ux + lean, 15 + uy, 9 + ux, 35 + uy, 'b', 2); s.line(31 + ux + lean, 15 + uy, 9 + ux, 34 + uy, 'B', 1)
    tail(s, 14 + ux, 12 + uy, *tailv)
    sash_tails(s, 18 + ux, 30 + uy, [(sashv[0][0] + ux, sashv[0][1] + uy), (sashv[1][0] + ux, sashv[1][1] + uy)])
    (bs, be, bh) = armB
    arm(s, *sh(bs), *be, *bh)
    leg(s, *legB[0], *legB[1], *legB[2])
    leg(s, *legF[0], *legF[1], *legF[2], toe=2)
    hy = min(legB[0][1], legF[0][1])
    s.rect(18 + ux, hy - 2, 30 + ux, hy + 1, 'P'); s.rect(18 + ux, hy, 19 + ux, hy + 1, 'p')
    torso(s, cx, 19 + uy, lean)
    sash(s, cx, 29 + uy, lean)
    if blade and not armF_front:
        sword(s, *blade)
    (fs, fe, fh) = armF
    arm(s, *sh(fs), *fe, *fh)
    if blade and armF_front:
        sword(s, *blade)
    s.stamp(head or HEAD, 16 + ux + lean // 2, 5 + uy)
    s.outline()
    return s.image()


def frames():
    F = []
    # 0-1 repos (respiration)
    F.append(kairo())
    F.append(kairo(u=(0, 1), armB=((16, 19), (15, 25), (15, 30)), armF=((31, 19), (33, 25), (31, 29)),
                   legB=((21, 34), (20, 39), (20, 46)), legF=((27, 34), (28, 39), (28, 46)), sashv=((11, 39), (13, 41))))
    # 2-5 course : contact, passage, contact (jambes inversées), passage
    run = [
        dict(u=(1, 0), legB=((21, 33), (17, 38), (13, 44)), legF=((27, 33), (31, 38), (32, 45)),
             armB=((17, 20), (21, 24), (24, 26)), armF=((32, 20), (29, 25), (26, 29)), tailv=(-6, 1), sashv=((6, 32), (8, 36))),
        dict(u=(1, -1), legB=((21, 32), (20, 37), (17, 41)), legF=((27, 32), (29, 37), (27, 44)),
             armB=((17, 19), (18, 24), (20, 27)), armF=((32, 19), (32, 24), (30, 28)), tailv=(-6, -1), sashv=((7, 30), (9, 34))),
        dict(u=(1, 0), legB=((21, 33), (25, 37), (26, 44)), legF=((27, 33), (24, 38), (19, 45)),
             armB=((17, 20), (13, 24), (11, 28)), armF=((32, 20), (35, 25), (38, 22)), tailv=(-6, 1), sashv=((6, 32), (8, 36))),
        dict(u=(1, -1), legB=((21, 32), (22, 37), (21, 44)), legF=((27, 32), (30, 36), (28, 41)),
             armB=((17, 19), (15, 24), (14, 28)), armF=((32, 19), (34, 24), (35, 22)), tailv=(-6, -1), sashv=((7, 30), (9, 34))),
    ]
    for r in run:
        F.append(kairo(lean=1, **r))
    # 6 saut (montée)
    F.append(kairo(u=(0, -2), legB=((21, 31), (18, 35), (20, 40)), legF=((27, 31), (31, 34), (29, 39)),
                   armB=((16, 17), (12, 19), (9, 16)), armF=((31, 17), (35, 13), (37, 8)), tailv=(-3, 4), sashv=((13, 37), (16, 39))))
    # 7 chute
    F.append(kairo(u=(0, -1), legB=((21, 32), (19, 37), (18, 43)), legF=((27, 32), (30, 37), (30, 43)),
                   armB=((16, 18), (12, 16), (10, 12)), armF=((31, 18), (35, 16), (38, 13)), tailv=(-2, -5), sashv=((14, 23), (17, 22))))
    # 8-10 attaque : armé, coup, fin de geste
    atk = dict(lean=2, sheath=False, legB=((20, 33), (15, 38), (12, 46)), legF=((26, 33), (31, 37), (32, 46)),
               tailv=(-6, 0), sashv=((6, 33), (8, 37)))
    F.append(kairo(u=(-1, 0), armB=((16, 20), (13, 24), (11, 27)), armF=((30, 20), (27, 15), (24, 11)),
                   blade=(23, 9, 8, 3), armF_front=False, **{k: v for k, v in atk.items() if k != 'lean'}, lean=0))
    F.append(kairo(u=(0, 1), armB=((17, 21), (13, 25), (9, 24)), armF=((31, 22), (35, 24), (38, 25)),
                   blade=(39, 25, 47, 22), **atk))
    F.append(kairo(u=(0, 2), armB=((17, 22), (13, 26), (10, 27)), armF=((31, 23), (35, 28), (37, 32)),
                   blade=(38, 33, 45, 41), **atk))
    # 11 dash
    F.append(kairo(u=(2, 2), lean=2, legB=((21, 35), (16, 39), (11, 42)), legF=((27, 35), (31, 39), (33, 45)),
                   armB=((18, 22), (14, 25), (10, 26)), armF=((33, 22), (30, 27), (26, 29)), tailv=(-8, 0), sashv=((3, 33), (5, 36))))
    # 12 touché : projeté en arrière, buste rejeté, yeux plissés, bras écartés
    F.append(kairo(u=(-3, 1), lean=-2, head=HEAD_TOUCHE,
                   legB=((19, 34), (16, 39), (14, 45)), legF=((25, 34), (29, 37), (31, 42)),
                   armB=((13, 20), (9, 17), (6, 13)), armF=((28, 20), (32, 16), (35, 12)),
                   tailv=(4, -3), sashv=((26, 35), (29, 33))))
    return F


NOMS = ['repos 1', 'repos 2', 'course 1', 'course 2', 'course 3', 'course 4', 'saut', 'chute',
        'attaque 1', 'attaque 2', 'attaque 3', 'dash', 'touché']

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'out'
    F = frames()
    sheet = Image.new('RGBA', (48 * len(F), 48), (0, 0, 0, 0))
    for i, im in enumerate(F):
        sheet.alpha_composite(im, (48 * i, 0))
    sheet.save(f'{out}/kairo_sheet_48.png')
    prev = Image.new('RGBA', sheet.size, (16, 28, 24, 255)); prev.alpha_composite(sheet)
    prev.resize((sheet.width * 5, sheet.height * 5), Image.NEAREST).save(f'{out}/kairo_sheet_apercu.png')
    print(len(F), 'images')
