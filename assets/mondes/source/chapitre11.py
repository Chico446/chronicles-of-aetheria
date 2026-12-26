"""Chapitre 11 des Marées de l'Ombre (S1E11 « La Marée noire ») : 3 niveaux, sans boss (la menace est la mer elle-même).
D'après le script dialogué S1E11 (Claude Doc d'okba, 20/12). Kaïren dose sa Résonance : coups et Onde de choc
(« impulsions courtes »), pas de Marche d'onde, saut simple. Les Noyés montent vers les balises.
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
  31. La Baie de Corne-Rouge (séq. 1-2) : de la falaise au port.
  32. Les Récifs (séq. 3-5) : récifs, balises de bronze, Noyés attirés.
  33. Les Balises (séq. 5) : joué avec Brann, étouffer les balises de confinement avec le Poids.
  34. La Tour de garde (séq. 5) : monter donner le signal des cornes de brume, sous les débris du courant noir.
Usage : python3 chapitre11.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'baie11': ("La baie de Corne-Rouge. Le ciel tombe dans la mer : descends au port avant que le convoi soit pris.",
               "La baie de Corne-Rouge. Le ciel tombe dans la mer : descends au port avant que le convoi soit pris."),
    'recifs11': ("Les récifs. Les balises appellent les Noyés : frappe court, garde ta mémoire.",
                 "Les récifs. Les balises appellent les Noyés : frappe court, garde ta mémoire."),
    'tour11': ("La tour de garde. Monte en haut : de là, tu donneras le signal aux bateaux.",
               "La tour de garde. Monte en haut : de là, tu donneras le signal aux bateaux."),
    'courant11': ("Le courant noir glisse à contre-sens.", None),
    'balises11': ("Les balises de bronze bourdonnent. Avec le Poids, étouffe-les toutes, sans les arracher : la passe s'ouvrira.",
                  "Les balises de bronze bourdonnent. Avec le Poids, étouffe-les toutes, sans les arracher : la passe s'ouvrira."),
})
N.SIG_TXT['tempete'] = ("Le courant noir arrache des débris : tiens bon jusqu'au sommet de la tour !",
                        "Le courant noir arrache des débris : tiens bon jusqu'au sommet de la tour !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}
NOYES = {'marche': ['noye'], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c11_baie', nom='La Baie de Corne-Rouge', monde='corne_rouge', d=3, H=22, graine=6111, simple=True,
         ennemis=AUCUN, intro=C1.TXT['baie11'],
         plan=['calme', 'descente', 'gouffre', 'calme', 'secret_bas', 'm_fragile', 'descente', 'gouffre_plats', 'calme', 'm_mobile_h',
               'marches', 'gouffre', 'calme', 'secret_bas', 'm_tombe', 'descente', 'gouffre', 'calme']),
    dict(cle='c11_recifs', nom='Les Récifs', monde='recifs_noirs', d=3, H=22, graine=6222, simple=True,
         ennemis=NOYES, intro=C1.TXT['recifs11'],
         plan=['plat', ('gouffre', 'courant11'), 'marches', 'plat', 'gouffre_plats', 'plat', 'm_mobile_h', 'secret_bas', 'plat',
               'm_fragile', 'marches', 'plat', 'gouffre', 'plat', 'm_tombe', 'plat', 'secret_bas', 'gouffre_plats', 'plat',
               'm_mobile_h', 'plat', 'gouffre', 'plat']),
    # 4e niveau (l'histoire l'exige : séq. 5, trois actions en parallèle) : Brann étouffe les balises, joué avec Brann
    dict(cle='c11_balises', nom='Les Balises', monde='recifs_noirs', d=3, H=22, graine=6444, simple=True,
         ennemis=NOYES, intro=C1.TXT['balises11'],
         plan=['plat', 'marches', 'plat', 'gouffre_plats', 'plat', 'm_fragile', 'plat', 'secret_bas', 'plat', 'gouffre', 'plat',
               'marches', 'plat', 'm_mobile_h', 'plat', 'gouffre_plats', 'plat', 'm_tombe', 'plat', 'gouffre', 'plat']),
    dict(cle='c11_tour', nom='La Tour de garde', monde='recifs_noirs', d=3, H=22, graine=6333, simple=True,
         sig=('tempete', 'Le courant noir'), ennemis=NOYES, intro=C1.TXT['tour11'],
         plan=['calme', 'marches', 'gouffre', 'm_fragile', 'calme', 'signature', 'calme', 'tour', 'gouffre', 'marches', 'm_tombe',
               'tour', 'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
