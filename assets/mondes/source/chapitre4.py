"""Chapitre 4 des Marées de l'Ombre (S1E04 « Le Phare inversé ») : 3 niveaux, sans boss ni ennemi (l'épisode n'a pas de combat).
D'après le script dialogué S1E04 (Claude Doc d'okba, 20/12). « Kaïren n'utilise qu'un filet de Résonance » :
pas de cloche au cap ni pendant la fuite ; dans le phare inversé, seulement l'Onde (« le phare d'en bas parle avec le son »)
pour faire chanter les coquillages-échos du chapitre 2.
  10. Le Cap sans oiseaux (séq. 1-2) : monter les marches cassées jusqu'aux ruines du phare.
  11. Le Phare inversé (séq. 4) : le Seuil à l'envers, plafond d'eau, coquillages-échos.
  12. La Marée qui remonte (séq. 5-6) : l'eau du plafond coule ; courir jusqu'à la porte avant qu'elle n'existe plus.
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
Usage : python3 chapitre4.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'cap': ("Le cap Hérisson. Plus un bruit, plus un oiseau. Monte les marches cassées jusqu'aux ruines du phare.",
            "Le cap Hérisson. Plus un bruit, plus un oiseau. Monte les marches cassées jusqu'aux ruines du phare."),
    'rochers': ("Des pierres de la tour se détachent : ne traîne pas dessous.", None),
    'seuil': ("Le phare, à l'envers. Le plafond est de l'eau, le sol un ciel d'encre. Ici, le son ouvre le chemin.",
              "Le phare, à l'envers. Le plafond est de l'eau, le sol un ciel d'encre. Ici, le son ouvre le chemin."),
    'echo4': ("Le phare d'en bas parle avec le son : une petite Onde, et les coquillages chantent sous tes pieds.",
              "Le phare d'en bas parle avec le son : une petite Onde (C), et les coquillages chantent sous tes pieds."),
    'remonte': ("La marée remonte. Partez, ou restez pour toujours. Cours jusqu'à la porte !", None),
})
N.SIG_TXT['poursuite'] = ("L'eau du plafond se déverse derrière toi : ne t'arrête pas !", "L'eau du plafond se déverse derrière toi : ne t'arrête pas !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c4_cap', nom='Le Cap sans oiseaux', monde='cap', d=2, H=24, graine=1011, simple=True,
         ennemis=AUCUN, intro=C1.TXT['cap'],
         plan=['calme', 'marches', 'gouffre', 'marches', ('m_tombe', 'rochers'), 'calme', 'secret_bas', 'marches', 'calme',
               'm_fragile', 'gouffre', 'marches', 'calme', 'm_tombe', 'descente', 'gouffre_plats', 'calme', 'secret_bas',
               'marches', 'gouffre', 'm_fragile', 'calme', 'marches', 'calme']),
    dict(cle='c4_phare', nom='Le Phare inversé', monde='phare_inverse', d=2, H=22, graine=1122, simple=True,
         ennemis=AUCUN, intro=C1.TXT['seuil'],
         plan=['calme', 'marches', ('m_echo', 'echo4'), 'calme', 'gouffre', 'm_echo', 'secret_bas', 'marches', 'm_echo',
               'calme', 'm_tombe', 'falaise_descente', 'calme', 'm_echo', 'gouffre_plats', 'calme', 'secret_bas', 'm_echo',
               'calme', 'm_echo', 'falaise_descente', 'calme']),
    dict(cle='c4_maree', nom='La Marée qui remonte', monde='phare_inverse', d=3, H=20, graine=1233, simple=True,
         sig=('poursuite', 'La marée remonte'), ennemis=AUCUN, intro=C1.TXT['remonte'],
         plan=['calme', 'marches', 'gouffre', 'm_tombe', 'calme', 'signature', 'calme', 'm_fragile', 'gouffre', 'marches', 'm_tombe',
               'calme', 'gouffre', 'marches', 'm_fragile', 'calme', 'gouffre', 'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
