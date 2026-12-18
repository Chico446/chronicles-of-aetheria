"""Ennemis de chaque monde : nom -> (feuille, taille, anims {état: [images]}, piedY)."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from PIL import Image


def ligne(ims, t):
    sh = Image.new('RGBA', (t * len(ims), t))
    for i, im in enumerate(ims): sh.alpha_composite(im, (i * t, 0))
    return sh


def ennemis(monde):
    if monde == 'iles':
        import ennemis_ciel as C
        return {
            'piaf': (ligne([C.piaf(i) for i in range(4)] + [C.piaf(pique=True)], 48), 48, {'vol': [0, 1, 2, 3], 'pique': [4]}, 24),
            'nuageon': (ligne([C.nuageon(i) for i in range(4)] + [C.nuageon(i, True) for i in range(2)], 48), 48, {'marche': [0, 1, 2, 3], 'charge': [4, 5]}, 42),
            'gargouille': (ligne([C.gargouille('statue'), C.gargouille('eveil'), C.gargouille('souffle')], 48), 48, {'dort': [0], 'eveil': [1], 'tir': [2]}, 46),
            'rafale': (ligne([C.rafale(i) for i in range(4)], 16), 16, {'vol': [0, 1, 2, 3]}, 8),
            'griffon': (__import__('griffon').feuilles()[0], 96, {'vol': [0, 1, 2, 3], 'vise': [4], 'plongeon': [5], 'souffle': [6], 'plumes': [7], 'pose': [8], 'vaincu': [9]}, 48),
            'plume': (__import__('griffon').feuilles()[1], 16, {'vol': [0, 1, 2, 3]}, 8),
            'belier': (ligne([C.belier('marche', i) for i in range(4)] + [C.belier('prepare'), C.belier('charge')], 64), 64, {'marche': [0, 1, 2, 3], 'prepare': [4], 'charge': [5]}, 62),
        }
    try:
        mod = __import__('ennemis_' + monde)
        return mod.ennemis()
    except ImportError:
        return {}
