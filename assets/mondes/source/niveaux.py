"""Plans des niveaux 2 à 11 : suite de sections + mécaniques et ennemis propres à chaque monde.
Usage : python3 niveaux.py <dossier niveaux> [cle ...]"""
import sys, os, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cartes import Carte, T, VIDE, SOL, PLAT, DANGER, FAUX
import valider

# ---------------------------------------------------------------- textes des panneaux (tactile, clavier)
TXT = {
    'courant': ("Un courant d'air ! Saute dedans : il te porte vers le haut.", "Un courant d'air ! Saute dedans : il te porte vers le haut."),
    'fragile': ("Ces plates-formes s'effritent : ne t'y attarde pas.", "Ces plates-formes s'effritent : ne t'y attarde pas."),
    'mobile': ("Plate-forme mobile : attends qu'elle arrive, puis saute dessus.", "Plate-forme mobile : attends qu'elle arrive, puis saute dessus."),
    'rebond': ("Pose-toi dessus pour rebondir. Maintiens SAUT pour aller plus haut.", "Pose-toi dessus pour rebondir. Maintiens Espace pour aller plus haut."),
    'spectre': ("Ces dalles apparaissent et disparaissent en rythme. Observe-les avant de sauter.", "Ces dalles apparaissent et disparaissent en rythme. Observe-les avant de sauter."),
    'coule': ("Elles s'enfoncent sous ton poids : traverse sans t'arrêter.", "Elles s'enfoncent sous ton poids : traverse sans t'arrêter."),
    'sable': ("Sable mouvant : tu y cours et sautes moins bien.", "Sable mouvant : tu y cours et sautes moins bien."),
    'glace': ("Sol gelé : tu glisses ! Freine tôt.", "Sol gelé : tu glisses ! Freine tôt."),
    'courant_h': ("Le courant te repousse : garde le joystick vers l'avant.", "Le courant te repousse : maintiens → pour avancer."),
    'geyser': ("Les geysers jaillissent en rythme : passe entre deux jets.", "Les geysers jaillissent en rythme : passe entre deux jets."),
    'tombe': ("Ça tremble au plafond… Passe vite dessous !", "Ça tremble au plafond… Passe vite dessous !"),
    'tourelle': ("Elle tire à distance : avance entre deux tirs, ou frappe le projectile.", "Elle tire à distance : avance entre deux tirs, ou frappe le projectile avec X."),
    'charge': ("Il gratte le sol avant de charger : saute par-dessus !", "Il gratte le sol avant de charger : saute par-dessus !"),
    'sig-poursuite': ("Ça gronde derrière toi… Quand ça arrive, ne t'arrête pas !", "Ça gronde derrière toi… Quand ça arrive, ne t'arrête pas !"),
    'sig-montee': ("Le puits se remplit par le bas : grimpe vite jusqu'à la sortie en haut !", "Le puits se remplit par le bas : grimpe vite jusqu'à la sortie en haut !"),
    'sig-tempete': ("Tempête ! Accroche-toi pendant les rafales et fuis les zones marquées par la foudre.", "Tempête ! Accroche-toi pendant les rafales et fuis les zones marquées par la foudre."),
    'sig-obscur': ("Il fait noir plus loin. Touche les lumières pour éclairer le chemin.", "Il fait noir plus loin. Touche les lumières pour éclairer le chemin."),
    'sig-chrono': ("Les rouages se mettent en marche : traverse avant la fin du compte à rebours !", "Les rouages se mettent en marche : traverse avant la fin du compte à rebours !"),
    'charge_n': ("Quand il crépite, ne le frappe pas : attends qu'il se calme.", "Quand il crépite, ne le frappe pas : attends qu'il se calme."),
}


SIG_TXT = {k[4:]: v for k, v in TXT.items() if k.startswith('sig-')}


class Gen:
    def __init__(s, c, cfg):
        s.c, s.cfg, s.r = c, cfg, c.r
        s.d = cfg['d']; s.gmin, s.gmax = 7, c.H - 4
        s.dernier_cp = 0

    def ennemi(s, role):
        L = s.cfg['ennemis'].get(role) or []
        return s.r.choice(L) if L else None

    def clamp_g(s, g): return max(s.gmin, min(s.gmax, g))

    # ---- sections de base ----
    def plat(s, x, g, n=None, combat=True):
        c = s.c; n = n or s.r.randint(10, 15)
        c.sol(x, x + n - 1, g); c.eclats(x + 1, x + n - 2, g, pas=2)
        if combat and n >= 9 and s.r.random() < 0.75 + s.d * 0.02:
            e = s.ennemi('marche')
            if e: c.au_sol(e, x + n // 2 + s.r.randint(-2, 2), g)
            if s.d >= 3 and n >= 12 and s.r.random() < 0.35 + s.d * 0.03:
                e2 = s.ennemi('marche')
                if e2: c.au_sol(e2, x + n - 3, g)
        return x + n, g

    def marches(s, x, g):
        c = s.c; sens = s.r.choice([-1, 1]) if s.gmin + 3 < g < s.gmax - 3 else (-1 if g >= s.gmax - 3 else 1)
        for i in range(s.r.randint(3, 4)):
            n = s.r.randint(3, 5); c.sol(x, x + n - 1, g); c.eclats(x + 1, x + n - 1, g, pas=2)
            x += n; g = s.clamp_g(g + sens * s.r.randint(1, 2))
        return x, g

    def gouffre(s, x, g):
        c = s.c; w = s.r.randint(3, min(6, 3 + s.d // 3))
        g2 = s.clamp_g(g + s.r.randint(-2, 2))
        if not c.flottant and s.r.random() < 0.6: c.danger(x, x + w - 1, max(g, g2) + 2)
        c.eclats(x, x + w - 1, min(g, g2), pas=1, arc=1.5)
        if s.r.random() < 0.35 + s.d * 0.03:
            e = s.ennemi('vol')
            if e: c.obj(e, (x + w / 2) * T, (min(g, g2) - 3) * T)
        x += w; return x, g2

    def gouffre_plats(s, x, g):
        c = s.c; w = s.r.randint(10, 13 + s.d // 2); n = 2 + w // 6
        if not c.flottant: c.danger(x, x + w - 1, g + 3)
        pas = w // (n + 1)
        for i in range(1, n + 1):
            px = x + i * pas - 1; py = g - s.r.randint(0, 2)
            c.plat(px, px + 2, py); c.eclats(px, px + 2, py, pas=1)
        if s.r.random() < 0.6:
            e = s.ennemi('vol')
            if e: c.obj(e, (x + w // 2) * T, (g - 4) * T)
        return x + w, g

    def tour(s, x, g):
        """Grande montée : plates-formes en zigzag jusqu'à un plateau plus haut (verticalité)."""
        c = s.c; haut = min(8, g - s.gmin)
        if haut < 4: return s.descente(x, g)
        c.sol(x, x + 2, g); x0 = x + 3; w = 9
        c.sol(x0, x0 + w - 1, g)
        y = g; i = 0
        while y - 3 >= g - haut:
            y -= 3; px = x0 + (1 if i % 2 == 0 else w - 4); c.plat(px, px + 2, y); c.eclats(px, px + 2, y, pas=1); i += 1
        g2 = g - haut
        c.bloc(x0 + w, x0 + w, g2, g - 1); c.sol(x0 + w, x0 + w + 5, g2)
        # rune bonus tout en haut (option)
        if c.nrune < 2 and s.r.random() < 0.5:
            c.plat(x0 + 3, x0 + 5, g2 - 4); c.rune(x0 + 4, g2 - 4)
        else: c.gros_eclat(x0 + 4, g2 - 2)
        return x0 + w + 6, g2

    def descente(s, x, g):
        c = s.c; bas = min(7, s.gmax - g)
        if bas < 3: return s.plat(x, g)
        c.sol(x, x + 3, g); x += 4
        g2 = g + bas
        c.sol(x, x + 9, g2)
        c.plat(x + 2, x + 4, g + 2); c.plat(x + 6, x + 8, g + 4 if bas >= 5 else g + 2)
        c.eclats(x, x + 9, g2, pas=2)
        e = s.ennemi('marche')
        if e: c.au_sol(e, x + 7, g2)
        return x + 10, g2

    # ---- passage signature (un par monde, vers 55 % du niveau ; graine à part pour ne rien changer au reste) ----
    SIG_L = 72

    def signature(s, x, g):
        c = s.c; kind, nom = s.cfg['sig']; rs = random.Random(s.cfg['graine'] * 31 + 7)
        r0 = c.r; c.r = rs                      # les îles flottantes tirent au sort leur épaisseur : on isole ce tirage
        x_deb = x; g0 = g
        c.sol(x, x + 5, g); c.checkpoint(x + 2, g); s.dernier_cp += s.SIG_L
        c.panneau(x + 4, g, 'sig-' + kind, *SIG_TXT[kind])
        x += 6
        x, g, zone = getattr(s, 'sig_' + kind)(x, g, rs)
        x0, y0, x1, y1, props = zone
        c.zone('signature', x0, y0, x1, y1, genre=kind, nom=nom, **props)
        while g != g0:                       # on revient à la hauteur d'entrée : le reste du niveau ne bouge pas
            g = g + max(-2, min(2, g0 - g)); c.sol(x, x + 2, g); c.eclats(x, x + 2, g, pas=2); x += 3
        fin = x_deb + s.SIG_L
        assert x <= fin, (s.cfg['cle'], x - x_deb)
        if x < fin: c.sol(x, fin - 1, g); c.eclats(x, fin - 2, g, pas=2); x = fin
        c.r = r0
        return x, g

    # ---- salle de relique (début du niveau) : fermée par une capacité de boss ; graine à part ----
    REL_L = 30

    def annexe(s, x, g, kind=None):
        """30 colonnes, sol plat à la hauteur g. La relique est enfermée selon kind :
        cristal / spectre : chambre suspendue fermée par une barrière (dash brise-cristal / pas spectral)
        griffes          : cheminée de 10 cases à gravir en rebondissant sur les murs
        plane            : îlot lointain, à rejoindre en planant depuis un perchoir."""
        c = s.c; kind = kind or s.cfg['relique']; rs = random.Random(s.cfg['graine'] * 17 + 3)
        r0 = c.r; c.r = rs; x0 = x
        c.sol(x0, x0 + s.REL_L - 1, g); c.eclats(x0 + 1, x0 + s.REL_L - 2, g, pas=3)
        if kind in ('cristal', 'spectre'):
            c.plat(x0 + 3, x0 + 5, g - 3); c.plat(x0 + 6, x0 + 10, g - 6)
            c.bloc(x0 + 11, x0 + 21, g - 6, g - 6); c.bloc(x0 + 11, x0 + 21, g - 10, g - 10); c.bloc(x0 + 21, x0 + 21, g - 9, g - 7)
            c.zone('barriere', x0 + 11, g - 9, x0 + 11, g - 7, genre=kind)
            c.au_sol('relique', x0 + 17, g - 6, capacite=kind); c.eclats(x0 + 13, x0 + 15, g - 6, pas=1); c.eclats(x0 + 19, x0 + 20, g - 6, pas=1)
            zone = (x0 + 2, g - 10, x0 + 21, g)
        elif kind == 'griffes':
            c.bloc(x0 + 12, x0 + 12, g - 13, g - 4); c.bloc(x0 + 15, x0 + 15, g - 10, g - 4)
            c.bloc(x0 + 15, x0 + 20, g - 10, g - 10); c.bloc(x0 + 12, x0 + 20, g - 14, g - 14); c.bloc(x0 + 20, x0 + 20, g - 13, g - 11)
            c.au_sol('relique', x0 + 18, g - 10, capacite=kind); c.eclats(x0 + 16, x0 + 17, g - 10, pas=1)
            for yy in range(g - 6, g - 12, -2): c.obj('eclat', (x0 + 13) * T + T, yy * T, props={'valeur': 1})
            zone = (x0 + 10, g - 14, x0 + 20, g)
        else:  # plane
            c.plat(x0 + 2, x0 + 4, g - 3); c.plat(x0 + 5, x0 + 7, g - 6); c.plat(x0 + 2, x0 + 4, g - 9); c.plat(x0 + 5, x0 + 8, g - 12)
            c.bloc(x0 + 24, x0 + 27, g - 9, g - 8)
            c.au_sol('relique', x0 + 26, g - 9, capacite=kind); c.eclats(x0 + 11, x0 + 21, g - 12, pas=2, arc=0.8)
            zone = (x0 + 1, g - 13, x0 + 28, g)
        c.zone('annexe', zone[0], max(0, zone[1]), zone[2], zone[3], capacite=kind)
        c.r = r0; s.dernier_cp += s.REL_L
        return x0 + s.REL_L, g

    def _parcours(s, x, g, rs, L, trous=True, murets=True):
        """Course d'obstacles simple : sols, petits trous, murets, marches."""
        c = s.c; fin = x + L
        while x < fin - 4:
            t = rs.random()
            if t < 0.35 or not trous:
                n = rs.randint(4, 7); c.sol(x, x + n - 1, g); c.eclats(x, x + n - 1, g, pas=2)
                if murets and n >= 6 and rs.random() < 0.5: c.bloc(x + n // 2, x + n // 2, g - 1, g - 1)
                x += n
            elif t < 0.7:
                w = rs.randint(2, 3)
                if not c.flottant: c.danger(x, x + w - 1, g + 2)
                c.eclats(x, x + w - 1, g, pas=1, arc=1.2); x += w
            else:
                g2 = s.clamp_g(g + rs.choice([-2, -1, 1, 2])); n = rs.randint(4, 6)
                c.sol(x, x + n - 1, g2); c.eclats(x, x + n - 1, g2, pas=2); x += n; g = g2
        c.sol(x, fin - 1, g); return fin, g

    def sig_poursuite(s, x, g, rs):
        x0 = x; x, g = s._parcours(x, g, rs, 48)
        s.c.sol(x, x + 3, g); x += 4
        return x, g, (x0, 0, x - 1, s.c.H - 1, {'vitesse': 150 + s.d * 5})

    def sig_tempete(s, x, g, rs):
        c = s.c; x0 = x; fin = x + 50
        while x < fin - 6:
            n = rs.randint(4, 7); g2 = s.clamp_g(g + rs.randint(-2, 2)); c.sol(x, x + n - 1, g2); c.eclats(x, x + n - 1, g2 - 1, pas=2)
            g = g2; x += n + rs.randint(2, 3)
        c.sol(x, fin - 1, g); x = fin
        return x, g, (x0, 0, x - 1, c.H - 1, {})

    def sig_montee(s, x, g, rs):
        """Puits : Kairo saute dedans, le danger monte depuis le fond, il faut grimper jusqu'à la sortie en haut à droite."""
        c = s.c; w = 10; x0 = x; fond = c.H - 2; top = max(3, g - 8)
        c.sol(x0, x0 + w - 1, fond)
        if top - 4 >= 1: c.bloc(x0 + w, x0 + w, 1, top - 4)       # mur droit au-dessus de la sortie
        c.sol(x0 + w, x0 + w + 5, top)                               # palier de sortie (le sol fait aussi le mur droit)
        y = fond; i = 0
        while y - 3 > top:
            y -= 3; px = x0 + (1 if i % 2 == 0 else w - 4); c.plat(px, px + 2, y); c.eclats(px, px + 2, y, pas=1); i += 1
        c.plat(x0 + w - 4, x0 + w - 1, top)
        c.gros_eclat(x0 + w + 3, top)
        xx = x0 + w + 6; yy = top
        while yy < g:                                                # redescente en escalier
            yy = min(g, yy + 2); c.sol(xx, xx + 2, yy); c.eclats(xx, xx + 2, yy, pas=2); xx += 3
        return xx, g, (x0, max(0, top - 4), x0 + w - 1, fond, {'vitesse': 30 + s.d * 1.5, 'haut': top})

    def sig_obscur(s, x, g, rs):
        c = s.c; x0 = x; x, g = s._parcours(x, g, rs, 50, murets=False)
        for k in range(x0 + 4, x - 2, 11):
            yy = next((y for y in range(2, c.H) if c.get(k, y) == SOL and c.get(k, y - 1) == VIDE), None)
            if yy: c.au_sol('lumiere', k, yy)
        return x, g, (x0, 0, x - 1, c.H - 1, {})

    def sig_chrono(s, x, g, rs):
        c = s.c; x0 = x; fin = x + 56
        while x < fin - 6:
            t = rs.random()
            if t < 0.5:
                w = rs.randint(5, 8); c.danger(x, x + w - 1, g + 1)
                k = x + 1
                while k < x + w - 2: c.plat(k, k + 1, g - rs.randint(0, 2)); k += 3
                x += w
            else:
                n = rs.randint(4, 6); c.sol(x, x + n - 1, g); c.eclats(x, x + n - 1, g, pas=2); x += n
        c.sol(x, fin - 1, g); x = fin
        return x, g, (x0, 0, x - 1, c.H - 1, {'duree': 24})

    def plafond_bas(s, x, g):
        c = s.c; n = s.r.randint(12, 16)
        c.sol(x, x + n - 1, g); c.bloc(x + 1, x + n - 2, max(0, g - 12), g - 4)
        for k in range(x + 3, x + n - 3, 5): c.danger(k, k + 1, g); c.eclats(k, k + 1, g - 1, pas=1)
        return x + n, g

    def secret(s, x, g):
        c = s.c
        c.sol(x, x + 2, g); x += 3
        c.sol(x, x + 7, g); c.bloc(x, x + 6, g - 3, g - 1)
        c.bloc(x, x + 5, g - 2, g - 1, FAUX)
        if c.nrune < 2: c.rune(x + 4, g)
        else: c.gros_eclat(x + 4, g)
        c.eclats(x + 1, x + 3, g, pas=1); c.eclats(x, x + 6, g - 3, pas=2)
        c.sol(x + 7, x + 9, g)
        return x + 10, g

    def arene(s, x, g):
        """Combat contre un chargeur (et un marcheur), sur un terrain plat."""
        c = s.c; e = s.ennemi('charge')
        if not e: return s.plat(x, g)
        n = 20; c.sol(x, x + n - 1, g); c.bloc(x + n - 1, x + n - 1, g - 1, g - 1)
        c.panneau(x + 1, g, 'charge', *TXT['charge'])
        c.au_sol(e, x + n - 6, g, zone_min=(x + 2) * T, zone_max=(x + n - 1) * T)
        c.eclats(x + 2, x + n - 2, g, pas=3)
        return x + n, g

    def tourelle(s, x, g):
        c = s.c; e = s.ennemi('tir')
        if not e: return s.plat(x, g)
        n = 14; c.sol(x, x + n - 1, g); g2 = s.clamp_g(g - 2); c.sol(x + n, x + n + 5, g2)
        c.panneau(x + 1, g, 'tourelle', *TXT['tourelle'])
        c.au_sol(e, x + n + 3, g2); c.eclats(x + 1, x + n - 1, g, pas=2)
        return x + n + 6, g2

    # ---- mécaniques ----
    def m_courant(s, x, g):
        c = s.c; w = s.r.randint(6, 8); g2 = max(s.gmin, g - s.r.randint(5, 7))
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'courant', *TXT['courant']); x += 3
        if not c.flottant: c.danger(x, x + w - 1, g + 2)
        c.zone('courant', x, g2 - 3, x + w - 1, g + 3, force_x=0.0, force_y=-1.0)
        c.eclats(x + w // 2, x + w // 2, g2 - 2, pas=1); c.eclats(x + 1, x + w - 2, g2 - 1, pas=2)
        c.sol(x + w, x + w + 6, g2)
        e = s.ennemi('vol')
        if e and s.d >= 3: c.obj(e, (x + w // 2) * T, (g2 - 5) * T)
        return x + w + 7, g2

    def m_fragile(s, x, g):
        c = s.c; n = s.r.randint(3, 4 + s.d // 4); pas = 3 + (s.d >= 6)
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'fragile', *TXT['fragile']); x += 3
        w = n * pas + 1
        if not c.flottant: c.danger(x, x + w - 1, g + 3)
        y = g
        for i in range(n):
            y = s.clamp_g(y + s.r.choice([-1, 0, 0, 1])); px = x + 1 + i * pas
            c.dyn('fragile', px, y, 1 + (s.d < 5)); c.eclats(px, px, y, pas=1)
        x += w; g2 = s.clamp_g(y + s.r.choice([-1, 0, 1]))
        c.sol(x, x + 3, g2)
        return x + 4, g2

    def m_mobile_h(s, x, g):
        c = s.c; w = s.r.randint(11, 15)
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'mobile', *TXT['mobile']); x += 3
        if not c.flottant: c.danger(x, x + w - 1, g + 3)
        c.dyn('mobile', x + 1, g, 3, dx=(w - 3) * T, dy=0, duree=round(2.4 + w * 0.08, 1))
        c.eclats(x + 2, x + w - 2, g - 2, pas=2)
        if s.d >= 5:
            e = s.ennemi('vol')
            if e: c.obj(e, (x + w // 2) * T, (g - 4) * T)
        c.sol(x + w, x + w + 3, g)
        return x + w + 4, g

    def m_mobile_v(s, x, g):
        c = s.c; haut = min(7, g - s.gmin)
        if haut < 5: return s.m_mobile_h(x, g)
        c.sol(x, x + 5, g); c.panneau(x + 1, g, 'mobile', *TXT['mobile'])
        c.dyn('mobile', x + 4, g, 2, dx=0, dy=-(haut) * T, duree=2.6)
        g2 = g - haut; c.bloc(x + 6, x + 6, g2, g - 1); c.sol(x + 6, x + 11, g2)
        c.eclats(x + 4, x + 4, g - 3, pas=1); c.eclats(x + 7, x + 11, g2, pas=2)
        return x + 12, g2

    def m_rebond(s, x, g):
        c = s.c; haut = min(8, g - s.gmin)
        if haut < 5: return s.m_fragile(x, g) if 'fragile' in s.cfg['meca'] else s.plat(x, g)
        c.sol(x, x + 5, g); c.panneau(x + 1, g, 'rebond', *TXT['rebond'])
        c.dyn('rebond', x + 4, g, 1)
        g2 = g - haut; c.bloc(x + 6, x + 6, g2, g - 1); c.sol(x + 6, x + 11, g2)
        c.eclats(x + 4, x + 4, g - 4, pas=1); c.eclats(x + 4, x + 4, g - 6, pas=1); c.eclats(x + 8, x + 11, g2, pas=2)
        return x + 12, g2

    def m_spectre(s, x, g):
        c = s.c; n = s.r.randint(4, 5); pas = 3
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'spectre', *TXT['spectre']); x += 3
        w = n * pas + 1
        if not c.flottant: c.danger(x, x + w - 1, g + 3)
        for i in range(n):
            px = x + 1 + i * pas; c.dyn('spectre', px, g, 2, phase=i % 2); c.eclats(px, px, g, pas=1)
        c.sol(x + w, x + w + 3, g)
        return x + w + 4, g

    def m_coule(s, x, g):
        c = s.c; n = s.r.randint(3, 4); pas = 4
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'coule', *TXT['coule']); x += 3
        w = n * pas + 1
        c.danger(x, x + w - 1, g + 2)
        for i in range(n):
            px = x + 1 + i * pas; c.dyn('coule', px + 1, g, 2, dy=2 * T); c.eclats(px, px + 1, g, pas=1)
        c.sol(x + w, x + w + 3, g)
        return x + w + 4, g

    def m_sable(s, x, g):
        c = s.c; n = 18
        c.sol(x, x + n - 1, g); c.panneau(x + 1, g, 'sable', *TXT['sable'])
        c.zone('sable', x + 4, g - 1, x + 13, g - 1)
        e = s.ennemi('marche')
        if e: c.au_sol(e, x + 15, g)
        c.eclats(x + 4, x + 13, g - 1, pas=2)
        return x + n, g

    def m_glace(s, x, g):
        c = s.c; n = 16
        c.sol(x, x + n - 1, g); c.panneau(x + 1, g, 'glace', *TXT['glace'])
        c.zone('glace', x + 3, g - 1, x + n - 1, g - 1)
        c.eclats(x + 3, x + n - 1, g, pas=2)
        w = 3 + (s.d >= 7)
        if not c.flottant: c.danger(x + n, x + n + w - 1, g + 2)
        c.sol(x + n + w, x + n + w + 4, g)
        return x + n + w + 5, g

    def m_courant_h(s, x, g):
        c = s.c; w = s.r.randint(10, 13)
        c.sol(x, x + 2, g); c.panneau(x + 1, g, 'courant_h', *TXT['courant_h']); x += 3
        if not c.flottant: c.danger(x, x + w - 1, g + 3)
        for i in range(1, 3): c.plat(x + i * w // 3 - 1, x + i * w // 3 + 1, g - 1)
        c.zone('courant', x - 1, g - 6, x + w, g + 2, force_x=-1.0, force_y=0.0)
        c.eclats(x, x + w - 1, g - 2, pas=2)
        c.sol(x + w, x + w + 3, g)
        return x + w + 4, g

    def m_geyser(s, x, g):
        c = s.c; n = 18
        c.sol(x, x + n - 1, g); c.panneau(x + 1, g, 'geyser', *TXT['geyser'])
        for i, gx in enumerate(range(x + 5, x + n - 2, 4)): c.au_sol('geyser', gx, g, hauteur=150 + 10 * s.d, phase=round(i * 0.33 % 1, 2))
        c.eclats(x + 3, x + n - 1, g, pas=2)
        return x + n, g

    def m_tombe(s, x, g):
        c = s.c; n = 16
        c.sol(x, x + n - 1, g); c.bloc(x + 1, x + n - 2, max(0, g - 12), g - 6)
        c.panneau(x + 1, g, 'tombe', *TXT['tombe'])
        for tx in range(x + 4, x + n - 2, 3): c.obj('tombe', tx * T + T / 2, (g - 5) * T)
        c.eclats(x + 2, x + n - 2, g, pas=2)
        return x + n, g


NON_ENNEMIS = {'annexe', 'relique', 'barriere', 'signature', 'lumiere', 'eclat', 'checkpoint', 'panneau', 'rune', 'portail', 'plateforme', 'courant', 'sable', 'glace', 'geyser', 'tombe', 'grand_eclat', 'griffon'}


def peupler(c, G, cfg):
    """Complète la densité d'ennemis : un marcheur sur chaque bande de sol libre (>= 8 cases),
    sans autre ennemi à moins de 14 cases ; un volant toutes les ~45 cases si aucun n'est proche."""
    T = 32; d = cfg['d']
    ens = [o for o in c.objs if o['type'] not in NON_ENNEMIS]
    pos = [o['x'] / T for o in ens]
    cps = [o['x'] / T for o in c.objs if o['type'] in ('checkpoint', 'portail', 'rune')]
    sigs = [(o['x'] / T - 2, (o['x'] + o['width']) / T + 2) for o in c.objs if o['type'] in ('signature', 'annexe')]
    dec = Gen.REL_L if cfg.get('relique') else 0   # la salle de relique décale tout : on garde les mêmes repères
    def dans_sig(x): return any(a <= x <= b for a, b in sigs)
    def libre(x, r): return all(abs(p - x) > r for p in pos) and not dans_sig(x)
    def surface(x):
        for y in range(2, c.H):
            if c.get(x, y) == 1 and c.get(x, y - 1) == 0 and c.get(x, y - 2) == 0 and c.get(x, y - 3) == 0: return y
        return None
    x = 14 + dec; ecart = max(9, 15 - d // 2)
    while x < c.W - 12:
        y = surface(x); n = 0
        while y is not None and n < 30 and surface(x + n) == y: n += 1
        if n >= 8:
            mx = x + n // 2
            if libre(mx, ecart) and all(abs(p - mx) > 4 for p in cps):
                e = G.ennemi('marche') or G.ennemi('charge')
                if e: c.au_sol(e, mx, y); pos.append(mx)
            x += max(n, 4)
        else: x += 1
    vols = [p for o, p in zip(ens, pos) if o['type'] in (cfg['ennemis'].get('vol') or [])]
    for x in range(30 + dec, c.W - 20, 45 - d):
        if all(abs(v - x) > 20 for v in vols):
            y = surface(x)
            e = G.ennemi('vol')
            if e and y is not None and y > 6:
                c.obj(e, x * T + 16, (y - 4) * T); vols.append(x)


def construire(cfg, dossier, verbose=True):
    W0 = cfg['W']; REL = Gen.REL_L if cfg.get('relique') else 0
    W = W0 + (Gen.SIG_L if cfg.get('sig') else 0) + REL; fin = W0 - 40 + REL; sig_fait = not cfg.get('sig')
    c = Carte(cfg['cle'], cfg['nom'], W, cfg.get('H', 22), cfg['monde'], cfg['graine'], flottant=cfg.get('flottant', False), interieur=cfg.get('interieur', False))
    G = Gen(c, cfg); r = c.r
    g = c.H - 6; x = 0
    # départ
    c.sol(0, 11, g); c.checkpoint(3, g); c.eclats(5, 11, g, pas=2); x = 12
    if cfg.get('intro'): c.panneau(6, g, 'intro', *cfg['intro'])
    if REL: x, g = G.annexe(x, g)
    meca = cfg['meca']; ench = 0; ecart_cp = 70 + cfg['d'] * 3
    base = ['plat', 'marches', 'gouffre', 'gouffre_plats', 'tour', 'descente', 'plafond_bas', 'tourelle', 'arene']
    poids = {'plat': 3, 'marches': 3, 'gouffre': 4, 'gouffre_plats': 3, 'tour': 2, 'descente': 2, 'plafond_bas': 1 + (cfg['d'] >= 4), 'tourelle': 2, 'arene': 1}
    a_fait = set(); secrets = 0
    while x < fin:
        # passage signature vers 55 % (une seule fois)
        if not sig_fait and x > W0 * 0.55 + REL:
            x, g = G.signature(x, g); sig_fait = True; fin += Gen.SIG_L
        # point de sauvegarde régulier
        if x - G.dernier_cp > ecart_cp:
            c.sol(x, x + 5, g); c.checkpoint(x + 2, g); G.dernier_cp = x; x += 6
        # alterner mécanique du monde et section classique
        if ench % 2 == 1 or (ench == 0 and r.random() < 0.6):
            m = meca[(ench // 2) % len(meca)] if r.random() < 0.7 else r.choice(meca)
            x, g = getattr(G, 'm_' + m)(x, g)
        else:
            choix = [b for b in base if not (b == 'arene' and 'arene' in a_fait and r.random() < 0.6)]
            b = r.choices(choix, [poids[k] for k in choix])[0]
            if b == 'arene': a_fait.add('arene')
            x, g = getattr(G, b)(x, g)
        ench += 1
        # 2 secrets par niveau, vers 1/3 et 2/3
        if secrets < 2 and x > W0 * (0.3 + 0.35 * secrets) + REL + (Gen.SIG_L if cfg.get('sig') and sig_fait else 0):
            x, g = G.secret(x, g); secrets += 1
        if r.random() < 0.25: x, g = G.plat(x, g, n=r.randint(4, 6), combat=False)
    # fin : boss du monde s'il existe, sinon portail
    c.sol(x, W - 1, g); c.checkpoint(x + 2, g)
    c.eclats(x + 4, W - 8, g, pas=2)
    c.au_sol('portail', W - 6, g)
    c.bloc(W - 2, W - 1, 0, g - 1)
    if c.interieur: c.plafond()
    peupler(c, G, cfg)
    ok, info = valider.valider(c)
    if verbose: print(cfg['cle'], 'largeur', W, 'runes', c.nrune, 'objets', len(c.objs), '| atteignable :', ok, info)
    c.ecrire(dossier)
    return ok, c


def arene_griffon(dossier):
    c = Carte('arene2', 'Le Nid du Griffon', 40, 16, 'iles', 7, flottant=True)
    c.sol(1, 11, 11, epais=5); c.sol(15, 24, 10, epais=5); c.sol(28, 38, 11, epais=5)
    c.plat(12, 14, 8); c.plat(25, 27, 8); c.plat(18, 21, 5)
    c.checkpoint(4, 11)
    c.obj('griffon', 20 * T, 10 * T, nom="Griffon d'Orage")
    for x0, x1, y in ((2, 10, 11), (16, 23, 10), (29, 37, 11)): c.eclats(x0, x1, y, pas=3)
    tm = c.tmj(); tm['properties'].append({'name': 'arene', 'type': 'bool', 'value': True})
    c.ecrire(dossier)
    print('arene2 ok')


ARENES = [
    # (clé, nom de l'arène, monde, boss, intérieur)
    ('arene3', 'La Mare Royale', 'marais', 'reine_crapaude', False),
    ('arene4', 'La Galerie du Ver', 'mines', 'ver_cristal', True),
    ('arene5', 'La Chambre du Pharaon', 'temple', 'pharaon', True),
    ('arene6', 'La Clairière-Mère', 'lueurs', 'mere_champignon', False),
    ('arene7', 'La Fosse du Léviathan', 'cite', 'leviathan', False),
    ('arene8', 'La Grotte du Yéti', 'givre', 'yeti', True),
    ('arene9', 'La Salle du Trône', 'necropole', 'roi_spectral', True),
    ('arene10', 'Le Cratère', 'volcan', 'seigneur_magma', True),
    ('arene11', 'Le Cadran', 'horloge', 'horloger', True),
]


def arene_boss(dossier, cle, nom, monde, boss, interieur):
    """Arène fermée 40 x 16 : sol plat (rangée 12), murs, quelques appuis + la mécanique du monde."""
    c = Carte(cle, nom, 40, 16, monde, 11)
    g = 12
    c.sol(0, 39, g); c.bloc(0, 1, 0, g - 1); c.bloc(38, 39, 0, g - 1)
    if interieur: c.bloc(2, 37, 0, 1)
    c.checkpoint(4, g)
    if monde == 'marais':
        for x in (10, 20, 29): c.dyn('coule', x, 8, 3, dy=2 * T)
    elif monde == 'mines':
        c.plat(8, 11, 8); c.plat(28, 31, 8); c.plat(18, 21, 5)
    elif monde == 'temple':
        c.zone('sable', 12, g - 1, 16, g - 1); c.zone('sable', 23, g - 1, 27, g - 1)
        c.plat(6, 9, 8); c.plat(30, 33, 8)
    elif monde == 'lueurs':
        c.dyn('rebond', 9, g, 1); c.dyn('rebond', 30, g, 1)
        c.plat(5, 8, 6); c.plat(31, 34, 6); c.plat(15, 24, 4)
    elif monde == 'cite':
        c.zone('courant', 3, 3, 6, g - 1, force_x=0.0, force_y=-1.0); c.zone('courant', 33, 3, 36, g - 1, force_x=0.0, force_y=-1.0)
        c.plat(9, 12, 6); c.plat(27, 30, 6)
    elif monde == 'givre':
        c.zone('glace', 2, g - 1, 37, g - 1); c.plat(8, 11, 8); c.plat(28, 31, 8)
    elif monde == 'necropole':
        for i, x in enumerate((8, 14, 25, 31)): c.dyn('spectre', x, 8, 3, phase=i % 2)
    elif monde == 'volcan':
        for i, x in enumerate((6, 33)): c.au_sol('geyser', x, g, hauteur=170, phase=round(i * 0.5, 2))
        c.plat(10, 13, 8); c.plat(26, 29, 8)
    elif monde == 'horloge':
        c.dyn('mobile', 10, 8, 3, dx=6 * T, dy=0, duree=3.0); c.dyn('mobile', 29, 8, 3, dx=-6 * T, dy=0, duree=3.0)
    c.obj(boss, 19 * T, g * T, nom=boss)
    c.eclats(6, 34, g, pas=4)
    tm = c.tmj(); tm['properties'].append({'name': 'arene', 'type': 'bool', 'value': True})
    c.ecrire(dossier)
    print(cle, 'ok')


PIEGE_TOMBE = 'tombe'
NIVEAUX = [
    dict(cle='niveau2', relique='cristal', sig=('tempete', "La Tempête"), nom='Les Îles Célestes', monde='iles', d=2, W=600, H=24, graine=202, flottant=True, meca=['courant', 'fragile'],
         ennemis={'marche': ['nuageon', 'nuageon'], 'vol': ['piaf'], 'tir': ['gargouille'], 'charge': ['belier']},
         intro=("Les Îles Célestes. Entre les îles, c'est le vide : une chute coûte un cœur.", "Les Îles Célestes. Entre les îles, c'est le vide : une chute coûte un cœur.")),
    dict(cle='niveau3', relique='griffes', sig=('obscur', "Le Brouillard du marais"), nom='Le Marais des Brumes', monde='marais', d=3, W=640, graine=303, meca=['coule', 'fragile'],
         ennemis={'marche': ['crapaud', 'tortue'], 'vol': ['libellule'], 'tir': [], 'charge': []}),
    dict(cle='niveau4', relique='spectre', sig=('poursuite', "Le Ver de Cristal"), nom='Les Mines de Cristal', monde='mines', d=4, W=680, interieur=True, graine=404, meca=['mobile_h', 'mobile_v', 'fragile', 'tombe'],
         ennemis={'marche': ['gobelin_mineur', 'araignee'], 'vol': ['chauve_souris'], 'tir': [], 'charge': ['golem_cristal']}),
    dict(cle='niveau5', relique='plane', sig=('montee', "Le Puits de sable"), nom='Le Temple des Sables', monde='temple', d=5, W=720, graine=505, meca=['sable', 'fragile', 'mobile_h'],
         ennemis={'marche': ['momie', 'scarabee'], 'vol': [], 'tir': ['serpent'], 'charge': []}),
    dict(cle='niveau6', relique='griffes', sig=('obscur', "La Nuit des Lueurs"), nom='Le Bois des Lueurs', monde='lueurs', d=6, W=760, graine=606, meca=['rebond', 'spectre'],
         ennemis={'marche': ['champi', 'feu_spore'], 'vol': ['phalene'], 'tir': [], 'charge': []}),
    dict(cle='niveau7', relique='spectre', sig=('montee', "La Marée montante"), nom='La Cité Engloutie', monde='cite', d=7, W=800, graine=707, meca=['courant_h', 'rebond', 'courant'],
         ennemis={'marche': ['crabe', 'meduse'], 'vol': ['lanterne'], 'tir': [], 'charge': []}),
    dict(cle='niveau8', relique='plane', sig=('poursuite', "L'Avalanche"), nom='Les Pics Gelés', monde='givre', d=8, W=840, graine=808, meca=['glace', 'tombe', 'fragile'],
         ennemis={'marche': ['loup'], 'vol': ['esprit_neige'], 'tir': ['lutin'], 'charge': ['loup']}),
    dict(cle='niveau9', relique='griffes', sig=('poursuite', "La Brume des âmes"), nom='La Nécropole Hantée', monde='necropole', d=9, W=880, graine=909, meca=['spectre', 'fragile', 'tombe'],
         ennemis={'marche': ['squelette', 'chevalier'], 'vol': ['fantome'], 'tir': ['gargouille'], 'charge': []}),
    dict(cle='niveau10', relique='spectre', sig=('montee', "La Lave qui monte"), nom='Le Cœur du Volcan', monde='volcan', d=10, W=920, interieur=True, graine=1010, meca=['geyser', 'coule', 'mobile_h'],
         ennemis={'marche': ['salamandre'], 'vol': ['braisillon'], 'tir': ['diablotin'], 'charge': ['golem_magma']}),
    dict(cle='niveau11', relique='plane', sig=('chrono', "La Course des aiguilles"), nom="La Tour de l'Horloger", monde='horloge', d=11, W=960, interieur=True, graine=1111, meca=['mobile_v', 'mobile_h', 'tombe', 'rebond'],
         ennemis={'marche': ['automate'], 'vol': ['rouage', 'coucou'], 'tir': ['canon'], 'charge': []}),
]

if __name__ == '__main__':
    out = sys.argv[1]; cles = sys.argv[2:]
    if not cles or 'arene2' in cles: arene_griffon(out)
    for a in ARENES:
        if not cles or a[0] in cles: arene_boss(out, *a)
    for cfg in NIVEAUX:
        if cles and cfg['cle'] not in cles: continue
        ok, c = construire(cfg, out)
        essai = 0
        while not ok and essai < 12:
            essai += 1; cfg = dict(cfg, graine=cfg['graine'] + 1000 * essai); ok, c = construire(cfg, out)
        if not ok: print('!! ÉCHEC', cfg['cle'])
