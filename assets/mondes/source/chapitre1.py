"""Chapitre 1 des Marées de l'Ombre (S1E01 « La Cloche des Oubliés ») : 3 niveaux + l'arène du Collecteur.
Plan de jeu de la bible (Brèche-Lune) adapté au script : quai principal (sans la cloche) -> plage des
épaves (port à sec, Noyés, 1re Onde de choc) -> ancien quai (Marche d'onde, 4 fragments de mémoire)
-> arène du Collecteur. Réutilise le générateur des niveaux (niveaux.py) section par section.
Usage : python3 chapitre1.py <dossier niveaux>"""
import sys, os, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cartes import Carte, T, SOL
import niveaux as N
import valider

TXT = {
    'quai': ("Brèche-Lune, le matin. Joystick pour courir, SAUT pour sauter. File jusqu'au bout du quai !",
             "Brèche-Lune, le matin. ← → pour courir, Espace pour sauter. File jusqu'au bout du quai !"),
    'barque': ("Saute de barque en barque : attends qu'elle arrive, puis saute dessus.", None),
    'planche': ("Planches pourries : elles cèdent sous ton poids, ne t'y attarde pas.", None),
    'cloche': ("La cloche est à toi. Bouton CLOCHE : frappe (jusqu'à 3 coups). Bouton ONDE : une Onde de choc te propulse et repousse les Noyés. Elle use ta Résonance (jauge cyan).",
               "La cloche est à toi. X : frappe (jusqu'à 3 coups). C : une Onde de choc te propulse et repousse les Noyés. Elle use ta Résonance (jauge cyan)."),
    'muette': ("La cloche reste muette. Les Noyés remontent : saute par-dessus et rejoins Tilo, sous sa barque.",
               "La cloche reste muette. Les Noyés remontent : saute par-dessus (Espace) et rejoins Tilo, sous sa barque."),
    'eau_noire': ("Eau noire : la Mer Inversée remonte par les fissures. N'y tombe pas.", None),
    'marche': ("En l'air, appuie encore sur SAUT : la cloche crée une Marche d'onde sous tes pieds.",
               "En l'air, appuie encore sur Espace : la cloche crée une Marche d'onde sous tes pieds."),
    'fragments': ("Des fragments de mémoire flottent au-dessus de l'ancien quai. Il y en a 4 : retrouve-les.", None),
}


class Gen1(N.Gen):
    def fragment(s, x, g):
        """Fragment de mémoire posé sur une planche haute (Marche d'onde nécessaire)."""
        c = s.c; c.sol(x, x + 7, g); c.plat(x + 3, x + 5, g - 4); c.rune(x + 4, g - 4)
        c.eclats(x, x + 7, g, pas=2)
        return x + 8, g

    def secret_bas(s, x, g):
        """Cachette pour un saut simple : un tas de caisses (faux mur) de 2 cases cache un fragment."""
        c = s.c; c.sol(x, x + 9, g)
        c.bloc(x + 2, x + 6, g - 2, g - 1, N.FAUX if hasattr(N, 'FAUX') else 4); c.bloc(x + 7, x + 7, g - 2, g - 1)
        c.rune(x + 4, g)   # pas d'éclats cyan au-dessus : la cachette se repère à son visuel (caisses / barque)
        return x + 10, g

    def calme(s, x, g):
        return s.plat(x, g, n=s.r.randint(6, 9), combat=False)


NIVEAUX = [
    dict(cle='c1_quai', nom='Le Quai principal', monde='breche', d=1, H=20, graine=101, simple=True, ponton=True,
         ennemis={'marche': [], 'vol': [], 'tir': [], 'charge': []}, intro=TXT['quai'],
         plan=['calme', 'marches', ('m_mobile_h', 'barque'), 'calme', 'gouffre', 'marches', 'secret_bas', ('m_fragile', 'planche'),
               'calme', 'gouffre', 'marches', ('m_mobile_h', None), 'calme', 'marches', 'gouffre', 'secret_bas', 'calme', 'marches',
               ('m_fragile', None), 'calme', 'gouffre', 'calme']),
    # Niveau 2 : la cloche reste muette (l'Accord a lieu à la barque, en fin de niveau) : saut simple,
    # aucun pouvoir, Kaïren esquive les Noyés (peu nombreux, sur du sol plat et large).
    dict(cle='c1_plage', nom='La Plage des épaves', monde='breche_sec', d=2, H=22, graine=202, simple=True, esquive=6,
         ennemis={'marche': ['noye'], 'vol': [], 'tir': [], 'charge': []}, intro=TXT['muette'],
         plan=['plat', ('gouffre', 'eau_noire'), 'marches', 'plat', 'gouffre_plats', 'plat', 'marches', 'secret_bas', ('m_mobile_h', 'barque'),
               'plat', 'descente', 'gouffre', 'marches', 'm_tombe', 'plat', 'gouffre_plats', 'secret_bas', 'marches', 'plat', ('m_fragile', 'planche'),
               'marches', 'plat', 'gouffre', 'plat']),
    dict(cle='c1_ancien_quai', nom="L'Ancien quai", monde='breche_sec', d=3, H=22, graine=303,
         ennemis={'marche': ['noye'], 'vol': [], 'tir': [], 'charge': []}, intro=TXT['fragments'],
         plan=[('plat', 'cloche'), 'fragment', ('gouffre_plats', 'marche'), 'm_fragile', 'tour', 'plat', 'fragment', 'gouffre', 'm_tombe', 'marches',
               'gouffre_plats', 'plat', 'fragment', 'm_mobile_h', 'descente', 'tour', 'gouffre', 'plat', 'fragment', 'gouffre_plats', 'plat']),
]


def esquive(c, maxi, type_='noye', haut=3, large=9):
    """Niveau sans pouvoir (cloche muette) : Noyés faciles à sauter, chacun au milieu d'un sol plat et large
    (9 cases libres de chaque côté), loin des sauvegardes et des fragments. Retour d'okba (22/12, « trop facile ») :
    jusqu'à `maxi` Noyés, de plus en plus rapprochés vers la fin (écart mini de 40 cases au début, 22 à la fin)."""
    T = 32
    def surface(x):
        for y in range(2, c.H):
            if c.get(x, y) in (1, 4) and all(c.get(x, y - k) == 0 for k in range(1, haut + 1)): return y
        return None
    reperes = [(o['x'] / T, 8 if o['type'] == 'rune' else 5) for o in c.objs if o['type'] in ('checkpoint', 'portail', 'rune')]
    for o in [o for o in c.objs if o['type'] == type_]: c.objs.remove(o)
    gardes, dernier = [], -999
    for x in range(14, c.W - 16):
        y = surface(x)
        if y is None or not all(surface(x + k) == y for k in range(-large, large + 1)): continue
        if not all(abs(x - r) > d for r, d in reperes): continue
        ecart = round(40 - 18 * x / c.W)
        if x - dernier < ecart or len(gardes) >= maxi: continue
        c.au_sol(type_, x, y); gardes.append(x); dernier = x
    return gardes


def construire(cfg, dossier, verbose=True):
    W = 40 + 16 * len(cfg['plan']) + 60
    c = Carte(cfg['cle'], cfg['nom'], W, cfg.get('H', 22), cfg['monde'], cfg['graine'])
    c.saut_simple = cfg.get('simple', False)
    G = Gen1(c, cfg); g = c.H - 6
    c.sol(0, 11, g); c.checkpoint(3, g); c.eclats(5, 11, g, pas=2); x = 12
    c.panneau(6, g, 'intro', *cfg['intro'])
    for i, sec in enumerate(cfg['plan']):
        nom, pan = (sec if isinstance(sec, tuple) else (sec, None))
        if x - G.dernier_cp > 55:
            c.sol(x, x + 5, g); c.checkpoint(x + 2, g); G.dernier_cp = x; x += 6
        if pan:
            c.sol(x, x + 3, g); c.panneau(x + 1, g, pan, TXT[pan][0], TXT[pan][1] or TXT[pan][0]); x += 4
        x, g = getattr(G, nom)(x, g)
    if cfg.get('ponton'):
        # Fin au bout du ponton (séquence vidéo 1:41-2:00) : quai, puis ponton de planches sur la mer calme ;
        # la sortie est au bout, là où Kaïren plonge (scène c1_quai:apres).
        W = x + 30
        c.W = W; c.g = [row[:W] for row in c.g]
        c.sol(x, x + 7, g); c.checkpoint(x + 2, g)
        c.plat(x + 8, W - 1, g); c.danger(x + 8, W - 1, min(c.H - 2, g + 2))
        c.eclats(x + 9, W - 10, g, pas=3)
        c.obj('portail', (W - 4) * T + 16, g * T)
    else:
        W = x + 14
        c.W = W; c.g = [row[:W] for row in c.g]
        c.sol(x, W - 1, g); c.checkpoint(x + 2, g); c.eclats(x + 4, W - 8, g, pas=2)
        c.au_sol('portail', W - 6, g); c.bloc(W - 2, W - 1, 0, g - 1)
    N.peupler(c, G, cfg)
    if cfg.get('esquive'):
        pos = esquive(c, cfg['esquive'], cfg.get('esquive_type', 'noye'), cfg.get('esquive_haut', 3), cfg.get('esquive_large', 9))
        if verbose: print(cfg['cle'], 'Noyés aux cases', pos)
    ok, info = valider.valider(c)
    if verbose: print(cfg['cle'], 'largeur', W, 'fragments', c.nrune, 'objets', len(c.objs), '| atteignable :', ok, info)
    c.ecrire(dossier)
    return ok, c


def arene_collecteur(dossier):
    """Le fond du port à sec : sol plat, deux planches pour esquiver le balayage des chaînes."""
    c = Carte('c1_arene', 'Le Fond du port', 40, 16, 'breche_sec', 11)
    g = 12
    c.sol(0, 39, g); c.bloc(0, 1, 0, g - 1); c.bloc(38, 39, 0, g - 1)
    c.checkpoint(4, g)
    c.plat(7, 10, 8); c.plat(29, 32, 8); c.plat(17, 22, 5)
    c.obj('collecteur', 24 * T, g * T, nom='Le Collecteur')
    c.eclats(6, 34, g, pas=4)
    tm = c.tmj(); tm['properties'].append({'name': 'arene', 'type': 'bool', 'value': True})
    c.ecrire(dossier)
    print('c1_arene ok')


if __name__ == '__main__':
    out = sys.argv[1]
    for cfg in NIVEAUX:
        ok, c = construire(cfg, out); essai = 0
        while not ok and essai < 20:
            essai += 1; ok, c = construire(dict(cfg, graine=cfg['graine'] + 1000 * essai), out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
    arene_collecteur(out)
