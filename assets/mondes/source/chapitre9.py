"""Chapitre 9 des Marées de l'Ombre (S1E09 « La Cloche muette ») : 3 niveaux, sans boss.
D'après le script dialogué S1E09 (Claude Doc d'okba, 20/12). Dans le Bassin d'Hal, la cloche ne répond plus :
aucun pouvoir dans les trois niveaux (Kaïren traverse « par l'observation et la mécanique »). Pas d'ennemi :
les ombres de l'eau ne combattent pas dans le script. Aucun visuel de l'épisode n'existe encore : décors d'après le script.
  25. Les Gradins d'Hal (séq. 1-2) : descendre le bassin en gradins, le son s'éteint.
  26. Le Bassin des regrets (séq. 3-4) : l'eau qui renvoie des images, les plaques de bronze qui vibrent.
  27. Le Passage latéral (séq. 5) : couloir à moitié inondé, dans le noir ; on avance de lanterne en lanterne.
Usage : python3 chapitre9.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'gradins9': ("Le Bassin d'Hal. À chaque marche, le son diminue. Ici, la cloche ne répond plus.",
                 "Le Bassin d'Hal. À chaque marche, le son diminue. Ici, la cloche ne répond plus."),
    'eboulis9': ("Les gradins s'effritent : des pierres tombent des colonnes brisées.", None),
    'bassin9': ("Près du centre, l'eau renvoie des images. Ne les suis pas : regarde où tu poses les pieds.",
                "Près du centre, l'eau renvoie des images. Ne les suis pas : regarde où tu poses les pieds."),
    'passage9': ("Le passage latéral, à moitié inondé. Au bout, la lumière du jour.",
                 "Le passage latéral, à moitié inondé. Au bout, la lumière du jour."),
})
N.SIG_TXT['obscur'] = ("Le passage est noir. Allume les lanternes en les touchant, comme Brann.",
                       "Le passage est noir. Allume les lanternes en les touchant, comme Brann.")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c9_gradins', nom="Les Gradins d'Hal", monde='bassin_hal', d=3, H=24, graine=4111, simple=True,
         ennemis=AUCUN, intro=C1.TXT['gradins9'],
         plan=['calme', 'descente', 'gouffre', 'calme', 'descente', 'secret_bas', ('m_tombe', 'eboulis9'), 'calme', 'm_fragile',
               'descente', 'gouffre_plats', 'calme', 'secret_bas', 'marches', 'm_fragile', 'descente', 'gouffre', 'calme']),
    dict(cle='c9_bassin', nom='Le Bassin des regrets', monde='bassin_hal', d=3, H=22, graine=4222, simple=True,
         ennemis=AUCUN, intro=C1.TXT['bassin9'],
         plan=['calme', 'm_mobile_h', 'gouffre', 'calme', 'secret_bas', 'm_fragile', 'gouffre_plats', 'calme', 'm_mobile_h',
               'marches', 'm_tombe', 'calme', 'secret_bas', 'm_fragile', 'm_mobile_h', 'gouffre', 'calme']),
    dict(cle='c9_passage', nom='Le Passage latéral', monde='passage_hal', d=3, H=22, graine=4333, simple=True,
         sig=('obscur', 'Le passage sans bruit'), ennemis=AUCUN, intro=C1.TXT['passage9'],
         plan=['calme', 'marches', 'gouffre', 'm_fragile', 'calme', 'signature', 'plat', 'm_tombe', 'gouffre', 'marches', 'm_fragile',
               'plat']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
