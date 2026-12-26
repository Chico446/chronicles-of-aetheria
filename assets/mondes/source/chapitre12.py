"""Chapitre 12 des Marées de l'Ombre (S1E12 « La Route d'Elya ») : 3 niveaux, sans boss, fin de la saison 1.
D'après le script dialogué S1E12 (Claude Doc d'okba, 20/12). Aucun combat dans l'épisode : pas d'ennemi.
Kaïren a appris à doser : tous les pouvoirs. Aucun visuel de l'épisode n'existe encore : décors d'après le script.
  34. La Chaussée (séq. 1) : traverser à marée basse vers la Pointe-aux-Marées, avant que la marée recouvre tout.
  35. L'Observatoire (séq. 1-2) : salle ronde, instruments, cartes de marée, rosace de bronze.
  36. La Rosace (séq. 3-5) : aligner les anneaux pendant que la note tient ; la fenêtre s'ouvre.
Usage : python3 chapitre12.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'chaussee12': ("La Pointe-aux-Marées. Traverse la chaussée tant que la marée est basse.",
                   "La Pointe-aux-Marées. Traverse la chaussée tant que la marée est basse."),
    'observatoire12': ("L'observatoire. Ils ne regardaient pas les étoiles : ils notaient les passages vers la Mer Inversée.",
                       "L'observatoire. Ils ne regardaient pas les étoiles : ils notaient les passages vers la Mer Inversée."),
    'rosace12': ("La rosace. Tiens la note pendant que les anneaux s'alignent.",
                 "La rosace. Tiens la note pendant que les anneaux s'alignent."),
    'anneaux12': ("Les anneaux de bronze tournent avec la marée.", None),
})
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c12_chaussee', nom='La Chaussée', monde='pointe_marees', d=3, H=22, graine=7111,
         sig=('chrono', 'La marée monte'), ennemis=AUCUN, intro=C1.TXT['chaussee12'],
         plan=['calme', 'marches', 'gouffre', 'calme', 'secret_bas', 'm_fragile', 'gouffre_plats', 'calme', 'signature', 'calme',
               'm_mobile_h', 'gouffre', 'calme', 'secret_bas', 'm_tombe', 'marches', 'gouffre', 'calme']),
    dict(cle='c12_observatoire', nom="L'Observatoire", monde='observatoire', d=3, H=22, graine=7222,
         ennemis=AUCUN, intro=C1.TXT['observatoire12'],
         plan=['plat', 'marches', ('m_mobile_h', 'anneaux12'), 'plat', 'tour', 'gouffre_plats', 'plat', 'm_fragile', 'secret_bas',
               'plat', 'm_mobile_h', 'marches', 'plat', 'gouffre', 'tour', 'plat', 'm_tombe', 'plat', 'secret_bas', 'gouffre_plats',
               'plat', 'm_mobile_h', 'plat', 'gouffre', 'plat']),
    dict(cle='c12_rosace', nom='La Rosace', monde='observatoire', d=3, H=22, graine=7333,
         sig=('obscur', 'La note tenue'), ennemis=AUCUN, intro=C1.TXT['rosace12'],
         plan=['calme', 'marches', 'gouffre', 'm_mobile_h', 'calme', 'signature', 'calme', 'tour', 'gouffre', 'm_fragile', 'marches',
               'tour', 'calme']),
]
N.SIG_TXT['chrono'] = ("La marée remonte sur la chaussée : atteins le rocher avant qu'elle recouvre tout !",
                       "La marée remonte sur la chaussée : atteins le rocher avant qu'elle recouvre tout !")
N.SIG_TXT['obscur'] = ("La note de la cloche s'éteint par moments : avance quand la lumière cyan revient.",
                       "La note de la cloche s'éteint par moments : avance quand la lumière cyan revient.")


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
