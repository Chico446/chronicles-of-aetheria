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
    if monde in ('breche', 'breche_sec', 'falaise', 'breche_soir', 'pluie', 'entrepot', 'cap', 'phare_inverse', 'pierre_basse', 'tempete', 'depot', 'grise_anse', 'grise_anse_nuit', 'lanternes', 'cale_courtier', 'bassin_hal', 'passage_hal', 'saline', 'archives', 'corne_rouge', 'recifs_noirs', 'pointe_marees', 'observatoire'):
        E = __import__('marees').ennemis()
        if monde == 'grise_anse_nuit': E.update(__import__('mangeur').ennemis())   # boss du chapitre 7 + ses filets
        if monde == 'lanternes': E.update(__import__('siphon').ennemis())          # boss du chapitre 8 + ses fioles
        return E
    return bestiaire(monde)


def _marche(f, n=4, t=48):
    return [f(i) for i in range(n)]


def bestiaire(monde):
    import ennemis_bestiaire as B
    def b(f, pied=45):    # blindé : marche + parade
        return (ligne(_marche(f) + [f(0, True)], 48), 48, {'marche': [0, 1, 2, 3], 'parade': [4]}, pied)
    def s_(f, pied=45):   # marcheur
        return (ligne(_marche(f), 48), 48, {'marche': [0, 1, 2, 3]}, pied)
    def h(f, pied=45):    # sauteur
        return (ligne(_marche(f) + [f(0, True)], 48), 48, {'marche': [0, 1, 2, 3], 'saut': [4]}, pied)
    def n(f, pied=45):    # se charge
        return (ligne(_marche(f) + [f(0, True), f(2, True)], 48), 48, {'marche': [0, 1, 2, 3], 'charge': [4, 5]}, pied)
    def w(f):             # volant
        return (ligne(_marche(f), 48), 48, {'vol': [0, 1, 2, 3]}, 24)
    def p(f):             # piqueur
        return (ligne(_marche(f) + [f(0, True)], 48), 48, {'vol': [0, 1, 2, 3], 'pique': [4]}, 24)
    def t(f, pied=45):    # tourelle
        return (ligne([f('dort'), f('eveil'), f('tir')], 48), 48, {'dort': [0], 'eveil': [1], 'tir': [2]}, pied)
    def g(f):             # chargeur 64
        return (ligne(_marche(f) + [f(0, 'prepare'), f(0, 'charge')], 64), 64, {'marche': [0, 1, 2, 3], 'prepare': [4], 'charge': [5]}, 61)
    def pr(f):
        return (ligne(_marche(f), 16), 16, {'vol': [0, 1, 2, 3]}, 8)
    L = {
        'marais': {'crapaud': h(B.crapaud), 'libellule': w(B.libellule), 'tortue': b(B.tortue)},
        'mines': {'gobelin_mineur': s_(B.gobelin_mineur), 'araignee': h(B.araignee), 'golem_cristal': g(B.golem_cristal)},
        'temple': {'scarabee': b(B.scarabee), 'momie': s_(B.momie), 'serpent': t(B.serpent), 'dard': pr(B.dard)},
        'lueurs': {'champi': h(B.champi), 'phalene': w(B.phalene), 'feu_spore': n(B.feu_spore), 'spore': pr(B.spore)},
        'cite': {'crabe': b(B.crabe), 'lanterne': p(B.lanterne), 'meduse': n(B.meduse), 'bulle': pr(B.bulle)},
        'givre': {'loup': g(B.loup), 'esprit_neige': w(B.esprit_neige), 'lutin': t(B.lutin), 'glacon': pr(B.glacon)},
        'necropole': {'squelette': s_(B.squelette), 'fantome': w(B.fantome), 'chevalier': b(B.chevalier), 'ame': pr(B.ame)},
        'volcan': {'salamandre': s_(B.salamandre), 'braisillon': p(B.braisillon), 'diablotin': t(B.diablotin), 'golem_magma': g(B.golem_magma), 'boule_feu': pr(B.boule_feu)},
        'horloge': {'automate': b(B.automate), 'rouage': w(B.rouage), 'coucou': p(B.coucou), 'canon': t(B.canon), 'boulet': pr(B.boulet)},
    }
    R = L.get(monde, {})
    import boss_mondes as BM
    for nom, (m, f) in BM.BOSS.items():
        if m == monde:
            R[nom] = (BM.feuille(nom), 96, {'repos': [0, 1], 'annonce': [2], 'attaque': [3], 'epuise': [4], 'vaincu': [5]}, 93)
    return R
