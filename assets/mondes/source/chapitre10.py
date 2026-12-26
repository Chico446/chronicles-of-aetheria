"""Chapitre 10 des Marées de l'Ombre (S1E10 « Les Veilleurs de sel ») : 3 niveaux, sans boss (Avarn ne fait que parler).
D'après le script dialogué S1E10 (Claude Doc d'okba, 20/12). Un cambriolage : Kaïren ne fait pas sonner la cloche
(« Ce sont des gardes, pas des monstres ») : aucun pouvoir, saut simple, Veilleurs de garde à esquiver.
Aucun visuel de l'épisode n'existe encore : décors d'après le script ; Veilleurs d'après le canon (losange, manteau bleu marine).
  28. La Saline de Salvaire (séq. 1) : bassins de sel, monticules, jusqu'au canal des sauniers.
  29. Les Archives scellées (séq. 2-4) : étagères, échelles sur rails, gardes en ronde.
  30. L'Alarme (séq. 5) : la cloche d'alarme sonne, Brann bloque la porte, rejoindre le canal à temps.
Usage : python3 chapitre10.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'saline10': ("La saline de Salvaire. Au bout, le poste des Veilleurs. Pas par la grande porte : par le canal des sauniers.",
                 "La saline de Salvaire. Au bout, le poste des Veilleurs. Pas par la grande porte : par le canal des sauniers."),
    'archives10': ("Les archives. Des gardes font leur ronde : ne sonne pas la cloche, passe derrière eux.",
                   "Les archives. Des gardes font leur ronde : ne sonne pas la cloche, passe derrière eux."),
    'registres10': ("Des piles de registres glissent des étagères.", None),
    'echelles10': ("Les échelles roulent sur leurs rails.", None),
    'alarme10': ("L'alarme sonne dans tout le fort. Brann bloque la porte : rejoins le canal !",
                 "L'alarme sonne dans tout le fort. Brann bloque la porte : rejoins le canal !"),
})
N.SIG_TXT['chrono'] = ("Brann ne tiendra pas la porte longtemps : atteins le canal avant la fin du compte à rebours !",
                       "Brann ne tiendra pas la porte longtemps : atteins le canal avant la fin du compte à rebours !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}
GARDES = {'marche': ['veilleur_garde'], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c10_saline', nom='La Saline de Salvaire', monde='saline', d=3, H=22, graine=5111, simple=True,
         ennemis=AUCUN, intro=C1.TXT['saline10'],
         plan=['calme', 'marches', 'gouffre', 'calme', 'secret_bas', 'm_fragile', 'gouffre_plats', 'calme', 'm_mobile_h',
               'marches', 'gouffre', 'calme', 'secret_bas', 'm_fragile', 'descente', 'gouffre', 'calme']),
    dict(cle='c10_archives', nom='Les Archives scellées', monde='archives', d=3, H=22, graine=5222, simple=True,
         esquive=6, esquive_type='veilleur_garde', esquive_haut=7, esquive_large=9,
         ennemis=GARDES, intro=C1.TXT['archives10'],
         plan=['plat', 'marches', ('m_mobile_h', 'echelles10'), 'plat', 'gouffre_plats', 'plat', ('m_tombe', 'registres10'), 'secret_bas',
               'plat', 'm_mobile_h', 'marches', 'plat', 'gouffre', 'plat', 'm_fragile', 'plat', 'secret_bas', 'gouffre_plats',
               'plat', 'm_mobile_h', 'plat', 'gouffre', 'plat']),
    dict(cle='c10_alarme', nom="L'Alarme", monde='archives', d=3, H=20, graine=5333, simple=True,
         sig=('chrono', "L'alarme"), ennemis=AUCUN, intro=C1.TXT['alarme10'],
         plan=['calme', 'marches', 'gouffre', 'm_fragile', 'calme', 'signature', 'calme', 'm_tombe', 'gouffre', 'marches', 'm_fragile',
               'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = C2.Gen2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
