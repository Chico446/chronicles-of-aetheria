"""Chapitre 6 des Marées de l'Ombre (S1E06 « Le Poids des noms ») : 3 niveaux, sans boss ni ennemi (les échos de la patrouille
ne sont pas hostiles : script, contrôle de cohérence). D'après le script dialogué S1E06 (Claude Doc d'okba, 20/12).
  16. La Côte dans la tempête (séq. 1) : chemin de falaise sous la tempête, passage « tempête » (rafales).
  17. Le Dépôt maritime (séq. 2-4) : le hall sombre exploré à la lanterne, passage « obscur ». Pas de cloche ici.
  18. L'Écho des absents (séq. 4-5) : le plancher cède sur l'eau noire ; Brann le tient le temps qu'on atteigne la porte
      du fond : passage « chrono ». « Pas de cloche. Parle-leur. »
Aucun visuel de l'épisode n'existe encore : décors d'après le script.
Usage : python3 chapitre6.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import chapitre2 as C2
import niveaux as N

C1.TXT.update({
    'tempete6': ("La tempête. Il faut s'abriter, n'importe où : le dépôt est en contrebas.",
                 "La tempête. Il faut s'abriter, n'importe où : le dépôt est en contrebas."),
    'eboulis6': ("La pluie détache des pierres de la falaise.", None),
    'depot': ("Le dépôt des Veilleurs, abandonné. L'eau goutte du toit. Garde ta cloche dans la sacoche.",
              "Le dépôt des Veilleurs, abandonné. L'eau goutte du toit. Garde ta cloche dans la sacoche."),
    'plancher': ("Le plancher est pourri : il cède sous les pas.", None),
    'echos': ("Les échos paniquent, le plancher s'affaisse. Brann le tient : cours jusqu'à la porte du fond !", None),
})
N.SIG_TXT['tempete'] = ("Rafales ! Accroche-toi quand le vent souffle, et fuis les endroits où la foudre est annoncée.",
                        "Rafales ! Accroche-toi quand le vent souffle, et fuis les endroits où la foudre est annoncée.")
N.SIG_TXT['obscur'] = ("Le hall est noir. Allume les lanternes en les touchant pour y voir.", "Le hall est noir. Allume les lanternes en les touchant pour y voir.")
N.SIG_TXT['chrono'] = ("Brann ne tiendra pas longtemps : traverse avant la fin du compte à rebours !",
                       "Brann ne tiendra pas longtemps : traverse avant la fin du compte à rebours !")
AUCUN = {'marche': [], 'vol': [], 'tir': [], 'charge': []}

NIVEAUX = [
    dict(cle='c6_tempete', nom='La Côte dans la tempête', monde='tempete', d=3, H=22, graine=1611,
         sig=('tempete', 'La tempête'), ennemis=AUCUN, intro=C1.TXT['tempete6'],
         plan=['calme', 'marches', ('m_tombe', 'eboulis6'), 'gouffre', 'calme', 'secret_bas', 'marches', 'calme', 'signature',
               'calme', 'm_fragile', 'gouffre_plats', 'marches', 'calme', 'm_tombe', 'descente', 'gouffre', 'calme', 'secret_bas',
               'marches', 'gouffre', 'calme']),
    dict(cle='c6_depot', nom='Le Dépôt maritime', monde='depot', d=3, H=20, graine=1722, simple=True,
         sig=('obscur', 'Le hall sans lumière'), ennemis=AUCUN, intro=C1.TXT['depot'],
         plan=['plat', 'marches', ('m_tombe', None), 'plat', 'gouffre', ('m_fragile', 'plancher'), 'secret_bas', 'plat',
               'signature', 'plat', 'm_mobile_h', 'gouffre', 'plat', 'secret_bas', 'm_fragile', 'marches', 'plat', 'm_tombe', 'plat']),
    dict(cle='c6_echos', nom="L'Écho des absents", monde='depot', d=3, H=20, graine=1833, simple=True,
         sig=('chrono', 'Le plancher qui cède'), ennemis=AUCUN, intro=C1.TXT['echos'],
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
