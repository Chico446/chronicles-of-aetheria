"""Portraits de dialogue de la saison 1 en pixel art (36 x 36, affichés x2 dans la bulle de scène).
Source : visages neutres (colonne de droite) des planches REF_VALIDEES du projet vidéo (lecture seule).
Usage : python3 portraits.py <dossier REF_VALIDEES> <sortie src/art/portraits.js>"""
import sys, os, io, base64, json
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from collections import deque

N = 36
# visage neutre en haut à droite de chaque planche 1344 x 756 : (x0, y0, x1, y1), carré
VISAGES = {
    'orla':   ('orla/orla_ref_v1.png',     (1098, 28, 1292, 222)),
    'tilo':   ('tilo/tilo_ref_v1.png',     (1100, 40, 1290, 230)),
    'dargan': ('dargan/dargan_ref_v1.png', (1072, 30, 1270, 228)),   # jamais casqué (canon 22/12)
    'elya':   ('elya/elya_ref_v1.png',     (1058, 26, 1250, 218)),
    # REF principales (portrait en pied sur décor de port) : visage recadré, ciel retiré par couleur
    'kairen': ('kairen/kairen_ref_principale_v1.jpeg', (296, 84, 474, 262)),
    'nima':   ('nima/nima_ref_principale_v1.jpeg',     (296, 214, 494, 412)),   # cheveux bleu argent = couleur du ciel : découpe en ovale
    # ajoutés le 27/12 (Mac joignable) : personnages de la saison 1 qui parlent dans les chapitres 2 à 12
    'lysa':     ('lysa/lysa_ref_v1.png',                 (1085, 20, 1275, 210)),
    'brann':    ('brann/brann_ref_v1.png',               (1070, 15, 1280, 225)),
    'avarn':    ('avarn/avarn_ref_v1.png',               (1080, 20, 1270, 210)),
    'courtier': ('courtier/courtier_ref_v1.png',         (1065, 20, 1260, 215)),
    'ilse':     ('ilse/ilse_ref_v1.png',                 (1060, 20, 1250, 210)),
    'heral':    ('heral/heral_ref_v1.png',               (1075, 20, 1265, 210)),
    'tobb':     ('tobb/tobb_ref_v1.png',                 (1070, 15, 1280, 225)),
    'aube':     ('aube/aube_ref_v1.png',                 (1080, 20, 1270, 210)),
    'kessel':   ('kessel/kessel_ref_v1.jpg',             (812, 10, 937, 135)),
    'gardien':  ('gardien_phare/gardien_phare_ref_v1.jpg', (790, 20, 960, 190)),
    'fennick':  ('fennick/fennick_ref_v1.jpg',           (818, 8, 948, 138)),
    'hanne':    ('hanne/hanne_ref_v1.jpg',               (818, 15, 950, 147)),
    'mila':     ('mila_doran_ysa/mila_doran_ysa_ref_v1.png', (255, 45, 385, 175)),
    'doran':    ('mila_doran_ysa/mila_doran_ysa_ref_v1.png', (580, 25, 740, 185)),
    'ysa':      ('mila_doran_ysa/mila_doran_ysa_ref_v1.png', (935, 25, 1085, 175)),
    'berceuse': ('berceuse/berceuse_ref_v1.png',         (1090, 15, 1285, 210)),
    'veilleur': ('veilleurs/veilleurs_ref_v1.png',       (1085, 20, 1265, 200)),   # le jeune Veilleur
}
FOND = (11, 30, 41)          # fond des cadres (bleu nuit des bulles de scène)
BORD = (99, 217, 234)        # liseré cyan de la cloche
CONTOUR = (16, 12, 20)

def ciel(c):
    """Ciel du matin des REF principales : bleu pâle ou crème lumineux, peu saturé."""
    r, g, b = c[:3]; lum = (r + g + b) / 3
    return (lum > 165 and b >= r - 8 and max(r, g, b) - min(r, g, b) < 70) or (lum > 205 and max(r, g, b) - min(r, g, b) < 60)

def detourer(im, cle=''):
    """Rend transparent le fond (gris clair des planches, ou ciel des REF principales), par remplissage depuis les bords."""
    im = im.convert('RGBA'); w, h = im.size; px = im.load()
    def fond(c): return (c[0] > 200 and c[1] > 200 and c[2] > 200 and max(c[:3]) - min(c[:3]) < 18) or (cle in BORDS_CIEL and ciel(c))
    vu = set(); q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while q:
        x, y = q.popleft()
        if (x, y) in vu or not (0 <= x < w and 0 <= y < h) or not fond(px[x, y]): continue
        vu.add((x, y)); px[x, y] = (0, 0, 0, 0)
        q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    return im

BORDS_CIEL = {'kairen'}
OVALE = {'nima'}
SATURATION = {'orla': 0.85, 'dargan': 1.0, 'nima': 1.8}   # cheveux gris : pas de saturation, sinon ils jaunissent

def pixeliser(im, cle):
    im = detourer(im, cle)
    if cle in OVALE:
        im = ImageEnhance.Brightness(im).enhance(0.86)   # cheveux bleu argent : un peu assombris pour garder le détail   # garde un ovale autour de la tête et le bas (épaules), le reste devient fond
        w, h = im.size; px = im.load()
        for y in range(h):
            for x in range(w):
                if ((x - w * .5) / (w * .47)) ** 2 + ((y - h * .5) / (h * .52)) ** 2 > 1 and y < h * .8: px[x, y] = (0, 0, 0, 0)
    a = im.split()[3].resize((N, N), Image.BOX).point(lambda v: 255 if v > 110 else 0)
    rgb = Image.new('RGB', im.size, FOND); rgb.paste(im, mask=im.split()[3])
    rgb = ImageEnhance.Color(ImageEnhance.Contrast(rgb).enhance(1.2)).enhance(SATURATION.get(cle, 1.15))
    rgb = rgb.resize((N, N), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 80, 2))
    q = rgb.quantize(12, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = Image.new('RGBA', (N, N), FOND + (255,)); out.paste(q, mask=a)
    # contour sombre d'un pixel autour du personnage
    pa, po = a.load(), out.load()
    for y in range(N):
        for x in range(N):
            if pa[x, y]: continue
            if any(0 <= x + dx < N and 0 <= y + dy < N and pa[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                po[x, y] = CONTOUR + (255,)
    # cadre : liseré cyan sombre
    d = ImageDraw.Draw(out); d.rectangle((0, 0, N - 1, N - 1), outline=(40, 96, 110, 255))
    return out

def main(ref, sortie):
    imgs = {}
    planche = Image.new('RGBA', (N * len(VISAGES), N))
    for i, (cle, (f, box)) in enumerate(VISAGES.items()):
        p = pixeliser(Image.open(os.path.join(ref, f)).crop(box), cle)
        b = io.BytesIO(); p.save(b, 'PNG'); imgs[cle] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
        planche.paste(p, (i * N, 0))
    here = os.path.dirname(os.path.abspath(__file__))
    planche.resize((planche.width * 6, N * 6), Image.NEAREST).save(os.path.join(here, '..', 'portraits_x6.png'))
    with open(sortie, 'w') as o:
        o.write('/* Généré par assets/portraits/source/portraits.py (pixel art d\'après REF_VALIDEES). Ne pas modifier à la main. */\n')
        o.write('COA.PORTRAITS = ' + json.dumps(imgs) + ';\n')
    print('ok', list(imgs))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
