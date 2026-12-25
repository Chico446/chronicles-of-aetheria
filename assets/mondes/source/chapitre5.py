"""Chapitre 5 des Marées de l'Ombre (S1E05 « Le Serment brisé ») : 3 niveaux, sans boss ni ennemi (personne ne se bat :
la quarantaine des Veilleurs se règle par la parole et par Le Poids de Brann).
D'après le script dialogué S1E05 (Claude Doc d'okba, 20/12).
  13. La Route côtière (séq. 1) : la route de falaise jusqu'à la barrière de la quarantaine.
  14. Pierre-Basse (séq. 5) : le village vide, volets qui claquent, eau noire sous le ponton.
  15. La Tour de treuil (séq. 5) : la tour figée par Le Poids ; l'eau noire monte, grimper jusqu'aux cloches de brume.
     « Garde ta cloche » : ni Onde ni Coup ; seule la Marche d'onde (le puits se grimpe au double saut).
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
Usage : python3 chapitre5.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'route': ("La route côtière. Le deuxième point de la carte est juste devant.",
              "La route côtière. Le deuxième point de la carte est juste devant."),
    'eboulis': ("La falaise s'effrite : des pierres tombent sur la route.", None),
    'village': ("Pierre-Basse, vidé de ses habitants. Les volets claquent. Sous le ponton, l'eau est noire.",
                "Pierre-Basse, vidé de ses habitants. Les volets claquent. Sous le ponton, l'eau est noire."),
    'ponton5': ("Les planches du ponton sont pourries : elles cèdent sous le poids.", None),
    'tour': ("La tour tient, figée par Le Poids. Grimpe jusqu'aux cloches de brume, sans toucher à la tienne.", None),
})
N.SIG_TXT['montee'] = ("L'eau noire monte autour de la tour : grimpe !", "L'eau noire monte autour de la tour : grimpe !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c5_route', nom='La Route côtière', monde='falaise', d=3, H=22, graine=1311,
         ennemis=AUCUN, intro=C1.TXT['route'],
         plan=['calme', 'marches', ('m_tombe', 'eboulis'), 'gouffre', 'calme', 'secret_bas', 'marches', 'm_mobile_h', 'calme',
               'm_fragile', 'gouffre_plats', 'marches', 'calme', 'm_tombe', 'descente', 'gouffre', 'calme', 'secret_bas',
               'marches', 'm_fragile', 'gouffre', 'calme', 'm_tombe', 'calme']),
    dict(cle='c5_village', nom='Pierre-Basse', monde='pierre_basse', d=3, H=22, graine=1422,
         ennemis=AUCUN, intro=C1.TXT['village'],
         plan=['calme', 'marches', 'gouffre', ('m_fragile', 'ponton5'), 'calme', 'secret_bas', 'm_mobile_h', 'marches', 'calme',
               'm_tombe', 'gouffre_plats', 'calme', 'm_fragile', 'marches', 'gouffre', 'calme', 'secret_bas', 'm_mobile_h',
               'calme', 'm_fragile', 'gouffre', 'calme']),
    dict(cle='c5_tour', nom='La Tour de treuil', monde='pierre_basse', d=3, H=24, graine=1533, ponton=True,
         sig=('montee', 'La tour de treuil'), ennemis=AUCUN, intro=C1.TXT['tour'],
         plan=['calme', 'marches', 'gouffre', 'm_fragile', 'calme', 'signature', 'calme', 'm_tombe', 'gouffre', 'marches', 'm_fragile',
               'calme', 'gouffre', 'marches', 'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
