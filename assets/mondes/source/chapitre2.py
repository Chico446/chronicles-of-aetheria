"""Chapitre 2 des Marées de l'Ombre (S1E02 « Le Prix du Retour ») : 3 niveaux, sans boss (l'épisode n'a pas de combat).
D'après le script dialogué S1E02 (Claude Doc d'okba) et la règle des 3 niveaux (22/12) :
découverte du lieu -> nouvelle mécanique -> moment fort.
  1. Les Quais endommagés (séq. 1, matin) : le port au lendemain ; rencontres de la séquence 1 pendant la course.
  2. Le Sentier de la falaise (séq. 4, fin d'après-midi) : nouvelle mécanique, les coquillages-échos.
  3. La Marée du soir (séq. 5-6, coucher du soleil) : la marée monte trop vite derrière Kaïren ; fin au bout du quai.
Aucun visuel de l'épisode n'existe encore (vidéo de l'E02 pas faite) : décors d'après le script et les REF validées.
Réutilise le générateur du chapitre 1 (chapitre1.construire).
Usage : python3 chapitre2.py <dossier niveaux>"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import chapitre1 as C1
import niveaux as N

C1.TXT.update({
    'quais': ("Brèche-Lune, au lendemain de l'attaque. Le port répare ses quais : file jusqu'au chantier naval.",
              "Brèche-Lune, au lendemain de l'attaque. Le port répare ses quais : file jusqu'au chantier naval."),
    'debris': ("Sous les coques couchées, l'eau goutte et ça tremble : ne reste pas dessous.", None),
    'falaise': ("Nima te guide le long d'un sentier oublié, au pied de la falaise.", None),
    'echo': ("Coquillages-échos : déclenche une Onde de choc près d'eux. Ils chantent, puis gardent le son quelques secondes : marche dessus !",
             "Coquillages-échos : une Onde de choc (C) près d'eux. Ils chantent, puis gardent le son quelques secondes : marche dessus !"),
    'echo_haut': ("Des coquillages en spirale sur la roche : une onde, et ils te font une échelle.", None),
    'maree': ("La marée du soir monte. Elle monte trop vite. Cours jusqu'au bout du quai !", None),
})
N.SIG_TXT['poursuite'] = ("La mer revient d'un coup derrière toi : ne t'arrête pas !", "La mer revient d'un coup derrière toi : ne t'arrête pas !")


class Gen2(C1.Gen1):
    def m_echo(s, x, g):
        """Bras de mer à traverser sur des coquillages-échos (invisibles tant qu'une onde ne les fait pas chanter)."""
        c = s.c; n = s.r.randint(3, 4); pas = 3
        c.sol(x, x + 3, g); x += 4
        w = n * pas + 1
        c.danger(x, x + w - 1, g + 3)
        for i in range(n):
            px = x + 1 + i * pas; c.dyn('echo', px, g - (i % 2), 2); c.eclats(px, px, g - 1 - (i % 2), pas=1)
        c.sol(x + w, x + w + 3, g)
        return x + w + 4, g

    def m_echo_haut(s, x, g):
        """Paroi trop haute pour un saut : une spirale de coquillages-échos sert d'échelle."""
        c = s.c; h = 9
        c.sol(x, x + 8, g)
        for i, (dx, dy) in enumerate([(3, 3), (6, 6), (3, 9)]):
            c.dyn('echo', x + dx, g - dy, 2)
        g2 = s.clamp_g(g - h); c.sol(x + 9, x + 14, g2); c.bloc(x + 9, x + 9, g2, g - 1); c.eclats(x + 10, x + 14, g2, pas=2)
        return x + 15, g2

    def falaise_descente(s, x, g):
        """On redescend vers le sentier après une montée (marches de roche)."""
        c = s.c; g0 = s.gmax - 1
        while g < g0:
            g = min(g0, g + 2); c.sol(x, x + 2, g); c.eclats(x, x + 2, g, pas=2); x += 3
        return x, g


NIVEAUX = [
    dict(cle='c2_quais', nom='Les Quais endommagés', monde='breche', d=2, H=20, graine=411,
         ennemis={'marche': [], 'vol': [], 'tir': [], 'charge': []}, intro=C1.TXT['quais'],
         plan=['calme', 'marches', ('m_tombe', 'debris'), 'calme', 'gouffre', 'm_mobile_h', 'secret_bas', 'marches', 'calme',
               ('m_fragile', 'planche'), 'gouffre_plats', 'calme', 'm_tombe', 'marches', 'gouffre', 'calme', 'fragment', 'secret_bas',
               'm_mobile_h', 'calme', 'gouffre', 'm_tombe', 'marches', 'calme']),
    dict(cle='c2_falaise', nom='Le Sentier de la falaise', monde='falaise', d=3, H=24, graine=522,
         ennemis={'marche': [], 'vol': [], 'tir': [], 'charge': []}, intro=C1.TXT['falaise'],
         plan=['calme', 'marches', ('m_echo', 'echo'), 'calme', 'gouffre', 'm_echo', 'secret_bas', 'marches', ('m_echo_haut', 'echo_haut'),
               'calme', 'm_tombe', 'falaise_descente', 'fragment', 'm_echo', 'gouffre_plats', 'calme', 'secret_bas', 'm_echo_haut',
               'calme', 'm_echo', 'falaise_descente', 'm_fragile', 'calme']),
    dict(cle='c2_maree', nom='La Marée du soir', monde='breche_soir', d=3, H=20, graine=633, ponton=True,
         sig=('poursuite', 'La marée qui monte'),
         ennemis={'marche': [], 'vol': [], 'tir': [], 'charge': []}, intro=C1.TXT['maree'],
         plan=['calme', 'marches', 'gouffre', 'm_mobile_h', 'calme', 'fragment', ('m_fragile', None), 'marches', 'gouffre_plats',
               'signature', 'calme', 'm_tombe', 'gouffre', 'fragment', 'marches', 'm_mobile_h', 'calme', 'gouffre', 'calme']),
]


if __name__ == '__main__':
    C1.Gen1 = Gen2          # construire() du chapitre 1 instancie Gen1 : on lui passe les sections du chapitre 2
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = C1.construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = C1.construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
