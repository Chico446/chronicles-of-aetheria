"""Chapitre 7 des Marées de l'Ombre (S1E07 « L'Île sans ombre ») : 3 niveaux + l'arène du Mangeur de noms.
D'après le script dialogué S1E07 (Claude Doc d'okba, 20/12). Kaïren a de nouveau sa cloche (impulsion courte, onde de choc).
  19. Le Port de Grise-Anse (séq. 1) : maisons blanches, volets qui se ferment, habitants sans ombre.
  20. Les Ruelles sans ombre (séq. 3) : la nuit, les ombres détachées glissent sur les murs vers la colline
      (plates-formes « spectre » qui vont et viennent).
  21. La Colline de la citerne (séq. 3-4) : monter jusqu'à la vieille citerne de pierre ; ensuite, l'arène du boss.
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
Usage : python3 chapitre7.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'grise': ("Grise-Anse. Il fait beau, et pourtant les rues se vident. Regarde leurs pieds : plus d'ombre.",
              "Grise-Anse. Il fait beau, et pourtant les rues se vident. Regarde leurs pieds : plus d'ombre."),
    'volets': ("Des pots de fleurs tombent des fenêtres qu'on ferme en hâte.", None),
    'ruelles': ("La nuit. Dans les miroirs de Lysa, les ombres détachées glissent sur les murs, toutes vers la colline.",
                "La nuit. Dans les miroirs de Lysa, les ombres détachées glissent sur les murs, toutes vers la colline."),
    'colline': ("La colline. Au sommet, la vieille citerne de pierre où les ombres s'engouffrent.",
                "La colline. Au sommet, la vieille citerne de pierre où les ombres s'engouffrent."),
})
N.TXT['spectre'] = ("Des ombres détachées : elles passent et repassent. Saute quand elles sont là.",
                    "Des ombres détachées : elles passent et repassent. Saute quand elles sont là.")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c7_port', nom='Le Port de Grise-Anse', monde='grise_anse', d=3, H=22, graine=1911,
         ennemis=AUCUN, intro=C1.TXT['grise'],
         plan=['calme', 'marches', ('m_tombe', 'volets'), 'gouffre', 'calme', 'secret_bas', 'm_mobile_h', 'marches', 'calme',
               'm_fragile', 'gouffre_plats', 'marches', 'calme', 'm_tombe', 'descente', 'gouffre', 'calme', 'secret_bas',
               'm_mobile_h', 'marches', 'gouffre', 'calme']),
    dict(cle='c7_ruelles', nom='Les Ruelles sans ombre', monde='grise_anse_nuit', d=3, H=22, graine=2022,
         ennemis=AUCUN, intro=C1.TXT['ruelles'],
         plan=['calme', 'marches', 'm_spectre', 'calme', 'gouffre', 'secret_bas', 'm_spectre', 'marches', 'calme',
               'm_fragile', 'm_spectre', 'gouffre_plats', 'calme', 'secret_bas', 'marches', 'm_spectre', 'gouffre', 'calme']),
    dict(cle='c7_colline', nom='La Colline de la citerne', monde='grise_anse_nuit', d=3, H=24, graine=2133,
         ennemis=AUCUN, intro=C1.TXT['colline'],
         plan=['calme', 'marches', 'gouffre', 'marches', 'm_spectre', 'calme', 'marches', 'm_tombe', 'gouffre', 'marches',
               'calme', 'm_fragile', 'marches', 'gouffre', 'marches', 'calme']),
]


def arene_mangeur(dossier):
    """Le sommet de la colline autour de la citerne : sol plat, trois corniches de pierre où flottent des souvenirs."""
    from cartes import Carte, T
    c = Carte('c7_citerne', 'La Citerne', 40, 16, 'grise_anse_nuit', 11)
    g = 12
    c.sol(0, 39, g); c.bloc(0, 1, 0, g - 1); c.bloc(38, 39, 0, g - 1)
    c.checkpoint(4, g)
    c.plat(7, 10, 9); c.plat(29, 32, 9); c.plat(17, 22, 6)
    c.obj('mangeur_noms', 15 * T, g * T, nom='Le Mangeur de noms')
    c.eclats(6, 34, g, pas=4)
    tm = c.tmj(); tm['properties'].append({'name': 'arene', 'type': 'bool', 'value': True})
    c.ecrire(dossier)
    print('c7_citerne ok')


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
    arene_mangeur(out)
