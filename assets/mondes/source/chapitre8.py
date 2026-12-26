"""Chapitre 8 des Marées de l'Ombre (S1E08 « Le Marchand de souvenirs ») : 3 niveaux + l'arène du Siphon.
D'après le script dialogué S1E08 (Claude Doc d'okba, 20/12) ; aucun visuel de l'épisode n'existe encore : décors d'après le script.
  22. Le Marché des Lanternes (séq. 1) : barques reliées par des passerelles, lanternes de couleur, fioles qui chantent.
  23. Les Étals de fioles (séq. 2-3) : passerelles qui cèdent, barques qui tanguent, fioles qui tombent des étagères.
  24. La Cale du Courtier (séq. 4) : le tourbillon aspire tout, il faut descendre dans la cale sans s'arrêter.
  Arène : la grande barque du Courtier, au-dessus du Siphon (séq. 4-5).
Usage : python3 chapitre8.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'marche8': ("Le Marché des Lanternes : une cinquantaine de barques reliées par des passerelles. Il n'est sur aucune carte.",
                "Le Marché des Lanternes : une cinquantaine de barques reliées par des passerelles. Il n'est sur aucune carte."),
    'fioles8': ("Des fioles tombent des étals : on y entend des souvenirs.", None),
    'etals8': ("Derrière les étals, Lysa cherche des cartes. Les passerelles sont vieilles : ne traîne pas dessus.",
               "Derrière les étals, Lysa cherche des cartes. Les passerelles sont vieilles : ne traîne pas dessus."),
    'cale8': ("L'eau se met à tourner sous la barque du Courtier. Descends dans la cale !",
              "L'eau se met à tourner sous la barque du Courtier. Descends dans la cale !"),
})
N.SIG_TXT['poursuite'] = ("Le tourbillon aspire tout derrière toi : ne t'arrête pas !", "Le tourbillon aspire tout derrière toi : ne t'arrête pas !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c8_marche', nom='Le Marché des Lanternes', monde='lanternes', d=3, H=22, graine=3111,
         ennemis=AUCUN, intro=C1.TXT['marche8'],
         plan=['calme', 'm_mobile_h', 'calme', 'gouffre_plats', 'marches', 'secret_bas', 'calme', 'm_mobile_h', 'gouffre',
               'calme', ('m_tombe', 'fioles8'), 'gouffre_plats', 'calme', 'secret_bas', 'm_mobile_h', 'marches', 'gouffre', 'calme']),
    dict(cle='c8_etals', nom='Les Étals de fioles', monde='lanternes', d=3, H=22, graine=3222,
         ennemis=AUCUN, intro=C1.TXT['etals8'],
         plan=['calme', 'm_fragile', 'gouffre', ('m_tombe', 'fioles8'), 'calme', 'secret_bas', 'm_mobile_h', 'm_fragile', 'calme',
               'gouffre_plats', 'marches', 'm_tombe', 'calme', 'secret_bas', 'm_fragile', 'm_mobile_h', 'gouffre', 'calme']),
    dict(cle='c8_cale', nom='La Cale du Courtier', monde='cale_courtier', d=3, H=22, graine=3333,
         sig=('poursuite', 'La fuite des mémoires'), ennemis=AUCUN, intro=C1.TXT['cale8'],
         plan=['calme', 'marches', 'gouffre', ('m_tombe', 'fioles8'), 'calme', 'signature', 'calme', 'm_fragile', 'gouffre',
               'marches', 'm_tombe', 'calme']),
]


def arene_siphon(dossier):
    """La grande barque du Courtier : pont plat, deux étagères de fioles en hauteur ; le Siphon tourne au milieu.
    Les tubes de verre (à briser) sont placés par le code du combat (src/scenes/boss-siphon.js)."""
    from cartes import Carte, T
    c = Carte('c8_barque', 'La Barque du Courtier', 40, 16, 'lanternes', 11)
    g = 12
    c.sol(0, 39, g); c.bloc(0, 1, 0, g - 1); c.bloc(38, 39, 0, g - 1)
    c.checkpoint(4, g)
    c.plat(5, 9, 8); c.plat(30, 34, 8)
    c.obj('siphon', 18 * T, g * T, nom='Le Siphon')
    c.eclats(6, 34, g, pas=4)
    tm = c.tmj(); tm['properties'].append({'name': 'arene', 'type': 'bool', 'value': True})
    c.ecrire(dossier)
    print('c8_barque ok')


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
    arene_siphon(out)
