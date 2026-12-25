"""Chapitre 3 des Marées de l'Ombre (S1E03 « Les Cartes qui saignent ») : 3 niveaux, sans boss.
D'après le script dialogué S1E03 (Claude Doc d'okba). Tout l'épisode se joue SANS Résonance (contrôle de
cohérence du script : « Lysa n'a aucune Résonance ; poulie, compas, lanterne » ; Kaïren fait diversion
« à mains nues, sans cloche », et faire sonner la cloche dirait au port entier où ils sont) : saut simple, aucun pouvoir.
  7. Les Toits sous la pluie (avant la séq. 1, matin) : Kaïren rejoint l'atelier de cartographie, trempé.
  8. Les Entrepôts du vieux port (séq. 3, nuit) : esquiver les hommes de main de Fennick, palettes de treuil.
  9. L'Entrepôt en flammes (séq. 4) : le feu de la lanterne gagne le hangar ; fuir jusqu'à la trappe sur le port.
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
Usage : python3 chapitre3.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

SANS = ("Pas de cloche ici : elle dirait à tout le port où tu es. Saute, rien de plus.", None)
C1.TXT.update({
    'toits': ("Brèche-Lune, sous la pluie. Par les toits jusqu'à l'atelier de cartographie : la cloche reste dans la sacoche.",
              "Brèche-Lune, sous la pluie. Par les toits jusqu'à l'atelier de cartographie : la cloche reste dans la sacoche."),
    'gouttiere': ("Les gouttières débordent : attention à ce qui tombe des toits.", None),
    'entrepots': ("Les entrepôts de Fennick, la nuit. Ses hommes de main font la ronde : saute par-dessus, sans bruit et sans cloche.",
                  "Les entrepôts de Fennick, la nuit. Ses hommes de main font la ronde : saute par-dessus (Espace), sans bruit et sans cloche."),
    'treuil': ("Palettes de treuil : elles montent et descendent, attends le bon moment.", None),
    'craque': ("Ces planches craquent… et elles cèdent.", None),
    'flammes': ("La lanterne est tombée dans l'huile : le feu gagne le hangar. Fonce vers la trappe !", None),
})
N.SIG_TXT['poursuite'] = ("Le feu court derrière toi : ne t'arrête pas !", "Le feu court derrière toi : ne t'arrête pas !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c3_toits', nom='Les Toits sous la pluie', monde='pluie', d=3, H=22, graine=711, simple=True,
         ennemis=AUCUN, intro=C1.TXT['toits'],
         plan=['calme', 'marches', ('m_tombe', 'gouttiere'), 'gouffre', 'calme', 'secret_bas', 'marches', 'm_mobile_h', 'calme',
               ('m_fragile', 'planche'), 'gouffre', 'marches', 'calme', 'm_tombe', 'descente', 'gouffre', 'calme', 'secret_bas',
               'marches', 'm_fragile', 'gouffre', 'calme', 'm_tombe', 'calme']),
    dict(cle='c3_entrepots', nom='Les Entrepôts du vieux port', monde='entrepot', d=3, H=22, graine=823, simple=True,
         esquive=6, esquive_type='homme_de_main', esquive_haut=7, esquive_large=9,   # hangar à plafond : de la place pour sauter
         ennemis={'marche': ['homme_de_main'], 'vol': [], 'tir': [], 'charge': []}, intro=C1.TXT['entrepots'],
         plan=['plat', 'marches', ('m_mobile_h', 'treuil'), 'plat', 'gouffre_plats', 'plat', ('m_fragile', 'craque'), 'secret_bas',
               'plat', 'm_mobile_h', 'marches', 'plat', 'gouffre', 'plat', 'm_fragile', 'plat', 'secret_bas', 'gouffre_plats',
               'plat', 'm_mobile_h', 'plat', 'gouffre', 'plat']),
    dict(cle='c3_incendie', nom="L'Entrepôt en flammes", monde='entrepot', d=3, H=20, graine=933, simple=True,
         sig=('poursuite', 'Le feu'), ennemis=AUCUN, intro=C1.TXT['flammes'],
         plan=['calme', 'marches', 'gouffre', 'm_fragile', 'calme', 'signature', 'calme', 'm_tombe', 'gouffre', 'marches', 'm_fragile',
               'calme', 'gouffre', 'marches', 'm_mobile_h', 'calme', 'gouffre', 'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
