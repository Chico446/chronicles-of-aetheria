"""Mondes des niveaux 2 à 11 : tuiles (32 px), objets de mécanique et couches de fond.
Base : les ambiances validées par okba (assets/ambiances/source/ambiances.py).
Le jeu lit le résultat via src/art/mondes/<id>.js (généré par generer_js.py)."""
import sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '../../ambiances/source'))
import ambiances as A
from ambiances import Spr, T, dk, lt, mix
from PIL import Image, ImageDraw, ImageFilter

# id du jeu -> id de l'ambiance + réglages propres au jeu
LISTE = [
    ('iles', '03-iles-celestes', dict(plat='pierre', plat_c=((226, 218, 196), (160, 148, 124), (255, 236, 170)), fragile='nuage', mobile='pierre_vol', rebond='ressort', tombe='plume', zone='vent')),
    ('marais', '02-marais-brumes', dict(fragile='nenuphar', mobile='radeau', rebond='champi', tombe='goutte', zone='boue')),
    ('mines', '01-mines-cristal', dict(fragile='givre', mobile='nacelle', rebond='ressort', tombe='stalactite', zone='vent')),
    ('temple', '06-temple-sables', dict(fragile='dalle', mobile='pierre_vol', rebond='ressort', tombe='fleche', zone='sable')),
    ('lueurs', '08-bois-lueurs', dict(fragile='spectre', mobile='feuille', rebond='champi', tombe='goutte', zone='vent')),
    ('cite', '07-cite-engloutie', dict(fragile='dalle', mobile='pierre_vol', rebond='bulle', tombe='goutte', zone='courant')),
    ('givre', '05-pics-geles', dict(fragile='givre', mobile='glace', rebond='ressort', tombe='stalactite', zone='glace')),
    ('necropole', '09-necropole', dict(fragile='spectre', mobile='pierre_vol', rebond='ressort', tombe='stalactite', zone='vent')),
    ('volcan', '04-coeur-volcan', dict(fragile='dalle', mobile='metal', rebond='ressort', tombe='braise', zone='vent')),
    ('horloge', '10-tour-horloger', dict(fragile='dalle', mobile='metal', rebond='ressort', tombe='piston', zone='vent')),
]


# Mondes des Marées de l'Ombre (chapitre 1 = S1E01). Palettes de la bible (19/12) :
# Mer Vivante #2E7186 #E9E0C9 #80583B #C85B54 ; Mer Inversée #102437 #63D9EA #7D929B #8D7AD7.
MAREES = {
    # Brèche-Lune : port de pêche au matin, quais de pierre et planches ; la mer s'est retirée d'un coup
    # (port à sec), l'eau noire de la Mer Inversée remonte par les fissures (= le danger).
    'breche': dict(id='breche', nom='Brèche-Lune', ton='Port au matin · quais de planches sur pilotis, maisons à toits rouges, grues, phare. Réf. : Decors_recurrents/decor_breche_lune_quai_v1.png',
                   meca='Barques à fond plat qui glissent sur le sable mouillé + planches pourries qui cèdent.',
                   interieur=False, sol=(104, 108, 106), motif='briques', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((128, 88, 59), (80, 54, 36), (176, 132, 90)),
                   pendant='algues', pendant_c=(46, 113, 100), plat='bois', plat_c=((128, 88, 59), (80, 54, 36), (176, 132, 90)),
                   danger='liquide', danger_c=((46, 113, 134), (70, 150, 170), (150, 220, 230)), deco=['coquillage', 'lanterne', 'cailloux'],
                   lueur_deco=(255, 200, 120), ciel=((142, 186, 204), (248, 214, 168)),     # matin chaud (séquence vidéo validée 22/12)
                   couches=[('port_loin', (156, 176, 180)), ('port', (96, 112, 118))], particules='plumes', brume=(246, 222, 190),
                   astre=(300, 96, 26, (255, 214, 150)), defenses=True,                 # soleil bas du matin ; défenses de quai en corde
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Brèche-Lune, port à sec : la mer s'est retirée d'un coup ; sable mouillé, épaves, fissures d'eau noire
    # (Mer Inversée) ; lumière de fin de jour. Réf. : Decors_recurrents/decor_breche_lune_epave_v1.png
    'breche_sec': dict(id='breche_sec', nom='Brèche-Lune à sec', ton='Fond du port à sec · sable mouillé, épaves, eau noire',
                   meca='Barques échouées qui glissent + planches d\'épave qui cèdent + débris qui tombent.',
                   interieur=False, sol=(150, 128, 96), motif='sable', acc=(99, 217, 234),
                   dessus='sable', dessus_c=((214, 196, 156), (160, 138, 104), (236, 224, 196)),
                   pendant='algues', pendant_c=(46, 113, 100), plat='bois', plat_c=((128, 88, 59), (80, 54, 36), (176, 132, 90)),
                   danger='liquide', danger_c=((16, 36, 55), (40, 66, 96), (141, 122, 215)), deco=['coquillage', 'corail', 'cailloux'],
                   lueur_deco=(141, 122, 215), ciel=((70, 96, 130), (236, 170, 120)),
                   couches=[('port_loin', (120, 120, 140)), ('epaves', (70, 70, 86))], particules='poussiere', brume=(200, 190, 210),
                   astre=(420, 210, 30, (255, 200, 150)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 2 (S1E02 « Le Prix du Retour ») : falaise de Brèche-Lune en fin d'après-midi (sentier oublié vers
    # l'ancien local de veille, script séq. 4) : roche grise, herbe rase de bord de mer, mer vivante en contrebas.
    'falaise': dict(id='falaise', nom='Falaise de Brèche-Lune', ton='Sentier oublié au pied de la falaise, fin d\'après-midi · roche grise, herbe rase, mer en contrebas',
                   meca='Coquillages-échos : une Onde de choc les fait chanter, ils gardent le son quelques secondes sous forme de marches.',
                   interieur=False, sol=(112, 110, 108), motif='pierre', acc=(99, 217, 234),
                   dessus='herbe', dessus_c=((104, 128, 82), (150, 172, 108), (196, 210, 150)),
                   pendant='racines', pendant_c=(90, 84, 70), plat='bois', plat_c=((128, 88, 59), (80, 54, 36), (176, 132, 90)),
                   danger='liquide', danger_c=((46, 113, 134), (70, 150, 170), (150, 220, 230)), deco=['coquillage', 'cailloux', 'coquillage'],
                   lueur_deco=(255, 200, 120), ciel=((136, 170, 196), (246, 196, 146)),
                   couches=[('montagnes', (150, 146, 150)), ('port_loin', (104, 110, 118))], particules='plumes', brume=(240, 210, 180),
                   astre=(980, 140, 28, (255, 206, 140)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Brèche-Lune au coucher du soleil (séq. 5-6) : le port réparé, la marée du soir qui monte trop vite.
    'breche_soir': dict(id='breche_soir', nom='Brèche-Lune au soir', ton='Port au coucher du soleil · quais réparés, marée du soir anormale',
                   meca='La marée monte d\'un coup derrière Kaïren : courir jusqu\'au bout du quai.',
                   interieur=False, sol=(98, 96, 104), motif='briques', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((120, 82, 58), (74, 50, 36), (170, 124, 88)),
                   pendant='algues', pendant_c=(46, 100, 96), plat='bois', plat_c=((120, 82, 58), (74, 50, 36), (170, 124, 88)),
                   danger='liquide', danger_c=((40, 92, 122), (64, 128, 156), (150, 210, 226)), deco=['coquillage', 'lanterne', 'cailloux'],
                   lueur_deco=(255, 190, 110), ciel=((92, 84, 134), (250, 150, 98)),
                   couches=[('port_loin', (122, 112, 140)), ('port', (72, 70, 92))], particules='plumes', brume=(250, 190, 160),
                   astre=(760, 230, 34, (255, 168, 108)), defenses=True,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 3 (S1E03 « Les Cartes qui saignent ») : toits de Brèche-Lune sous la pluie, le matin (Kaïren arrive
    # trempé à l'atelier de cartographie, séq. 1) ; ciel gris, tuiles mouillées.
    'pluie': dict(id='pluie', nom='Brèche-Lune sous la pluie', ton='Toits du port sous la pluie, le matin · ardoises mouillées, cheminées, ciel gris',
                   meca='Gouttières qui lâchent de l\'eau + planches de toit qui cèdent.',
                   interieur=False, sol=(92, 88, 96), motif='briques', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((88, 70, 72), (56, 44, 48), (140, 118, 116)),
                   pendant='algues', pendant_c=(60, 84, 80), plat='bois', plat_c=((110, 80, 58), (70, 50, 36), (156, 120, 88)),
                   danger='liquide', danger_c=((52, 84, 104), (78, 116, 136), (160, 200, 214)), deco=['lanterne', 'cailloux', 'coquillage'],
                   lueur_deco=(255, 200, 120), ciel=((96, 110, 124), (170, 180, 184)),
                   couches=[('port_loin', (120, 128, 136)), ('port', (78, 84, 94))], particules='bulles', brume=(170, 180, 188),
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Entrepôts du vieux port, la nuit (séq. 3-4) : hangar de bois au-dessus de l'eau, caisses, treuils, lanterne de Fennick.
    'entrepot': dict(id='entrepot', nom='Entrepôts du vieux port', ton='Hangar de bois au-dessus de l\'eau, la nuit · caisses, cordages, treuils rouillés',
                   meca='Palettes de treuil qui montent et descendent + planches qui craquent + tonneaux.',
                   interieur=True, sol=(84, 60, 44), motif='briques', acc=(255, 190, 110),
                   dessus='dalle', dessus_c=((128, 92, 60), (80, 56, 38), (176, 134, 90)),
                   pendant='racines', pendant_c=(70, 56, 40), plat='bois', plat_c=((128, 88, 59), (80, 54, 36), (176, 132, 90)),
                   danger='liquide', danger_c=((14, 30, 44), (30, 56, 80), (120, 170, 200)), deco=['lanterne', 'cailloux', 'lanterne'],
                   lueur_deco=(255, 190, 110), ciel=((12, 14, 22), (34, 30, 36)),
                   couches=[('hangar', (40, 32, 30)), ('hangar', (62, 48, 40))], particules='poussiere', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 4 (S1E04 « Le Phare inversé ») : cap Hérisson au matin, rochers noirs, tour effondrée au sommet ;
    # le vent tombe, la mer s'assourdit, plus d'oiseaux (script séq. 1) : aucune particule.
    'cap': dict(id='cap', nom='Cap Hérisson', ton='Cap de rochers noirs au matin · tour du phare effondrée, mer sans bruit, pas d\'oiseaux',
                   meca='Marches cassées du phare + rochers qui se détachent.',
                   interieur=False, sol=(46, 46, 52), motif='pierre', acc=(99, 217, 234),
                   dessus='herbe', dessus_c=((86, 98, 78), (120, 132, 100), (160, 168, 130)),
                   pendant='algues', pendant_c=(54, 80, 70), plat='bois', plat_c=((110, 80, 58), (70, 50, 36), (156, 120, 88)),
                   danger='liquide', danger_c=((40, 70, 92), (62, 100, 120), (150, 196, 210)), deco=['cailloux', 'coquillage', 'cailloux'],
                   lueur_deco=(255, 200, 120), ciel=((150, 166, 178), (214, 210, 200)),
                   couches=[('cap_ruine', (110, 116, 126)), ('cap_ruine', (60, 62, 70))], particules='poussiere', brume=(210, 212, 210),
                   astre=(520, 120, 24, (250, 240, 214)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Le phare inversé (séq. 4-5, Seuil hors du temps) : le même phare à l'envers ; le plafond est de l'eau,
    # le sol un ciel d'encre étoilé, la tour du reflet pend du haut. Tout résonne comme sous l'eau.
    'phare_inverse': dict(id='phare_inverse', nom='Le Phare inversé', ton='Seuil : phare à l\'envers · plafond d\'eau, ciel d\'encre étoilé en bas',
                   meca='Coquillages-échos (le phare d\'en bas parle avec le son) + eau du plafond qui coule.',
                   interieur=True, sol=(58, 62, 84), motif='pierre', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((92, 98, 124), (60, 64, 86), (140, 150, 180)),
                   pendant='algues', pendant_c=(40, 90, 110), plat='bois', plat_c=((90, 84, 110), (60, 56, 76), (130, 124, 160)),
                   danger='liquide', danger_c=((10, 12, 34), (24, 28, 62), (180, 190, 255)), deco=['coquillage', 'lanterne', 'coquillage'],
                   lueur_deco=(99, 217, 234), ciel=((40, 90, 120), (8, 10, 30)),
                   couches=[('reflet_tour', (52, 70, 100)), ('etoiles_bas', (190, 200, 255))], particules='bulles', brume=None,
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 5 (S1E05 « Le Serment brisé ») : Pierre-Basse, hameau de pêcheurs vidé par la quarantaine, fin d'après-midi ;
    # volets qui claquent, eau noire et immobile sous le ponton (script séq. 5), tour de treuil au bout du ponton.
    'pierre_basse': dict(id='pierre_basse', nom='Pierre-Basse', ton='Hameau de pêcheurs désert, fin d\'après-midi · maisons basses, filets, eau noire sous le ponton',
                   meca='Planches du ponton qui cèdent + eau noire qui monte autour de la tour de treuil.',
                   interieur=False, sol=(100, 96, 92), motif='pierre', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((120, 96, 72), (78, 60, 46), (166, 136, 104)),
                   pendant='algues', pendant_c=(40, 70, 64), plat='bois', plat_c=((116, 84, 60), (72, 52, 38), (160, 124, 90)),
                   danger='liquide', danger_c=((12, 16, 22), (30, 36, 46), (120, 130, 150)), deco=['cailloux', 'lanterne', 'coquillage'],
                   lueur_deco=(255, 196, 120), ciel=((120, 128, 150), (232, 182, 140)),
                   couches=[('port_loin', (132, 128, 138)), ('port', (84, 80, 88))], particules='poussiere', brume=(220, 196, 180),
                   astre=(860, 200, 28, (255, 190, 130)), defenses=True,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 6 (S1E06 « Le Poids des noms ») : côte rocheuse dans la tempête, fin d'après-midi (séq. 1) ;
    # pluie horizontale, vagues énormes, la coque d'un navire de patrouille échouée près du dépôt.
    'tempete': dict(id='tempete', nom='Côte dans la tempête', ton='Chemin de falaise sous la tempête · pluie, vagues énormes, ciel d\'ardoise',
                   meca='Rafales qui repoussent Kaïren + pierres qui roulent de la falaise.',
                   interieur=False, sol=(70, 72, 80), motif='pierre', acc=(99, 217, 234),
                   dessus='herbe', dessus_c=((70, 86, 72), (96, 112, 92), (130, 146, 120)),
                   pendant='algues', pendant_c=(40, 64, 60), plat='bois', plat_c=((100, 74, 54), (64, 46, 34), (140, 108, 80)),
                   danger='liquide', danger_c=((30, 50, 66), (52, 80, 98), (170, 200, 214)), deco=['cailloux', 'coquillage', 'cailloux'],
                   lueur_deco=(255, 200, 120), ciel=((44, 50, 62), (96, 104, 116)),
                   couches=[('nuages', (70, 76, 88)), ('epaves', (50, 54, 64))], particules='bulles', brume=(110, 118, 128),
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Le dépôt maritime des Veilleurs, abandonné depuis sept ans (séq. 2-5) : grand hall de pierre, toit de tôle qui goutte,
    # râteliers vides, caisses au losange des Veilleurs ; dessous, l'eau noire du Seuil refermé.
    'depot': dict(id='depot', nom='Le Dépôt maritime', ton='Hall de pierre abandonné, la nuit · râteliers vides, caisses des Veilleurs, toit qui goutte',
                   meca='Gouttes du toit + plancher pourri qui cède sur l\'eau noire.',
                   interieur=True, sol=(76, 74, 78), motif='briques', acc=(150, 200, 255),
                   dessus='dalle', dessus_c=((104, 100, 98), (66, 64, 64), (148, 142, 136)),
                   pendant='racines', pendant_c=(60, 56, 52), plat='bois', plat_c=((110, 80, 58), (70, 50, 36), (156, 120, 88)),
                   danger='liquide', danger_c=((10, 14, 20), (26, 32, 44), (120, 140, 170)), deco=['lanterne', 'cailloux', 'lanterne'],
                   lueur_deco=(255, 190, 110), ciel=((16, 18, 26), (36, 38, 46)),
                   couches=[('piliers', (40, 40, 48)), ('hangar', (58, 56, 62))], particules='poussiere', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 7 (S1E07 « L'Île sans ombre ») : île de Grise-Anse, petit port tranquille aux maisons blanches, phare de port
    # en activité, fin d'après-midi ensoleillée (séq. 1) ; les habitants n'ont plus d'ombre.
    'grise_anse': dict(id='grise_anse', nom='Grise-Anse', ton='Petit port d\'île au soleil couchant · maisons blanches, volets clos, phare de port',
                   meca='Barques qui glissent + planches de quai qui cèdent.',
                   interieur=False, sol=(176, 170, 160), motif='pierre', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((216, 210, 196), (160, 152, 138), (240, 236, 226)),
                   pendant='algues', pendant_c=(54, 100, 90), plat='bois', plat_c=((128, 92, 62), (82, 58, 40), (176, 134, 92)),
                   danger='liquide', danger_c=((50, 110, 140), (76, 146, 170), (170, 226, 236)), deco=['coquillage', 'lanterne', 'cailloux'],
                   lueur_deco=(255, 206, 130), ciel=((120, 160, 200), (252, 196, 140)),
                   couches=[('port_loin', (200, 196, 200)), ('port', (150, 146, 150))], particules='plumes', brume=(250, 220, 190),
                   astre=(700, 230, 32, (255, 196, 120)), defenses=True,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Grise-Anse la nuit (séq. 3-5) : ruelles blanches sous la lune, miroirs de Lysa aux carrefours, ombres détachées qui
    # glissent sur les murs vers la colline et la vieille citerne de pierre.
    'grise_anse_nuit': dict(id='grise_anse_nuit', nom='Grise-Anse la nuit', ton='Ruelles blanches sous la lune · ombres détachées qui glissent, citerne sur la colline',
                   meca='Ombres détachées (plates-formes qui vont et viennent) + pierres de la citerne qui se fissurent.',
                   interieur=False, sol=(96, 100, 116), motif='pierre', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((150, 154, 170), (100, 104, 120), (190, 196, 210)),
                   pendant='algues', pendant_c=(40, 70, 80), plat='bois', plat_c=((96, 80, 70), (62, 52, 46), (136, 116, 100)),
                   danger='liquide', danger_c=((12, 14, 26), (28, 32, 54), (140, 150, 200)), deco=['lanterne', 'cailloux', 'coquillage'],
                   lueur_deco=(255, 206, 130), ciel=((14, 20, 44), (54, 64, 100)),
                   couches=[('port_loin', (70, 76, 100)), ('port', (44, 48, 66))], particules='lucioles', brume=None,
                   astre=(300, 90, 22, (236, 240, 255)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 8 (S1E08 « Le Marchand de souvenirs ») : le Marché des Lanternes, une cinquantaine de barques reliées par des
    # passerelles de planches, étals sous des toiles, lanternes de couleur, fioles sonores ; il change de place chaque nuit.
    'lanternes': dict(id='lanternes', nom='Le Marché des Lanternes', ton='Marché flottant la nuit · barques reliées, toiles, lanternes de couleur, fioles qui chantent',
                   meca='Barques qui tanguent (plates-formes mobiles) + passerelles de planches qui cèdent.',
                   interieur=False, sol=(112, 80, 54), motif='briques', acc=(120, 200, 255),
                   dessus='dalle', dessus_c=((150, 112, 76), (96, 68, 46), (186, 146, 104)),
                   pendant='algues', pendant_c=(40, 66, 64), plat='bois', plat_c=((128, 92, 62), (82, 58, 40), (176, 134, 92)),
                   danger='liquide', danger_c=((10, 16, 34), (26, 36, 64), (120, 150, 210)), deco=['lanterne', 'lanterne', 'coquillage'],
                   lueur_deco=(255, 170, 120), ciel=((12, 14, 36), (50, 40, 80)),
                   couches=[('barques_lanternes', (54, 50, 88)), ('barques_lanternes', (34, 30, 58))], particules='lucioles', brume=None,
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # La cale du Courtier (séq. 4-5) : des milliers de fioles reliées par des tubes de verre, sous la plus grande barque.
    'cale_courtier': dict(id='cale_courtier', nom='La Cale du Courtier', ton='Cale de bois sous la grande barque · étagères de fioles, tubes de verre, eau noire qui tourne',
                   meca='Fioles qui tombent des étagères + planches qui cèdent sur l\'eau noire.',
                   interieur=True, sol=(92, 64, 46), motif='briques', acc=(120, 200, 255),
                   dessus='dalle', dessus_c=((124, 90, 64), (78, 54, 38), (160, 122, 88)),
                   pendant='racines', pendant_c=(60, 46, 36), plat='bois', plat_c=((120, 86, 58), (76, 54, 38), (164, 124, 86)),
                   danger='liquide', danger_c=((8, 10, 20), (22, 26, 44), (100, 140, 200)), deco=['lanterne', 'cailloux', 'lanterne'],
                   lueur_deco=(140, 200, 255), ciel=((20, 16, 20), (44, 34, 34)),
                   couches=[('piliers', (44, 34, 30)), ('hangar', (60, 46, 40))], particules='bulles', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 9 (S1E09 « La Cloche muette ») : le Bassin d'Hal, immense bassin de pierre en gradins creusé dans la falaise,
    # à moitié rempli d'eau de mer ; colonnes brisées, plaques de bronze dans les marches, faille au centre ; un lieu qui avale les sons.
    'bassin_hal': dict(id='bassin_hal', nom='Le Bassin d\'Hal', ton='Bassin de pierre en gradins au matin · colonnes brisées, plaques de bronze, eau bleu sombre, silence',
                   meca='Gradins de pierre qui s\'effritent + eau sombre où bougent des ombres.',
                   interieur=False, sol=(150, 146, 136), motif='pierre', acc=(196, 150, 80),
                   dessus='dalle', dessus_c=((178, 172, 160), (120, 116, 108), (206, 200, 188)),
                   pendant='algues', pendant_c=(54, 90, 84), plat='bois', plat_c=((112, 88, 64), (72, 56, 40), (150, 120, 88)),
                   danger='liquide', danger_c=((14, 34, 62), (30, 56, 92), (120, 160, 200)), deco=['cailloux', 'coquillage', 'cailloux'],
                   lueur_deco=(255, 220, 160), ciel=((110, 146, 176), (214, 210, 196)),
                   couches=[('montagnes', (120, 132, 144)), ('ruines_eau', (84, 92, 100))], particules='poussiere', brume=None,
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Le passage latéral (séq. 5) : couloir taillé dans la roche, à moitié inondé, silence ; au bout, la lumière du jour.
    'passage_hal': dict(id='passage_hal', nom='Le Passage latéral', ton='Couloir de roche à moitié inondé · silence, ombres dans l\'eau, lumière du jour au bout',
                   meca='Passages effondrés + ombres qui avancent avec les vagues.',
                   interieur=True, sol=(84, 84, 90), motif='pierre', acc=(196, 150, 80),
                   dessus='dalle', dessus_c=((110, 110, 116), (70, 70, 76), (140, 140, 146)),
                   pendant='racines', pendant_c=(50, 60, 58), plat='bois', plat_c=((104, 80, 58), (66, 50, 36), (140, 112, 80)),
                   danger='liquide', danger_c=((10, 22, 40), (24, 40, 66), (100, 140, 180)), deco=['cailloux', 'lanterne', 'cailloux'],
                   lueur_deco=(255, 210, 140), ciel=((18, 20, 26), (40, 44, 52)),
                   couches=[('stalactites', (40, 42, 50)), ('piliers', (56, 58, 66))], particules='bulles', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 10 (S1E10 « Les Veilleurs de sel ») : la saline de Salvaire à l'aube, bassins de sel blanc, monticules brillants,
    # au bout le poste des Veilleurs, fort de pierre blanche aux tours carrées ; canal des sauniers au pied du mur.
    'saline': dict(id='saline', nom='La Saline de Salvaire', ton='Saline à l\'aube · bassins de sel blanc, monticules brillants, fort de pierre blanche',
                   meca='Bassins d\'eau salée + croûtes de sel qui cèdent.',
                   interieur=False, sol=(214, 210, 200), motif='pierre', acc=(196, 150, 80),
                   dessus='sable', dessus_c=((240, 238, 232), (196, 190, 178), (255, 255, 252)),
                   pendant='racines', pendant_c=(150, 140, 120), plat='bois', plat_c=((128, 98, 70), (84, 62, 44), (170, 134, 96)),
                   danger='liquide', danger_c=((90, 140, 160), (130, 180, 196), (220, 240, 246)), deco=['cailloux', 'coquillage', 'cailloux'],
                   lueur_deco=(255, 220, 160), ciel=((150, 180, 214), (252, 222, 190)),
                   couches=[('fort_blanc', (206, 204, 210)), ('tas_de_sel', (236, 234, 228))], particules='poussiere', brume=(250, 236, 220),
                   astre=(760, 250, 30, (255, 220, 170)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Les archives du poste (séq. 2-5) : salle immense, étagères jusqu'au plafond, échelles sur rails, papier et sel.
    'archives': dict(id='archives', nom='Les Archives de Salvaire', ton='Salle d\'archives immense · étagères jusqu\'au plafond, échelles sur rails, lampes, papier',
                   meca='Échelles qui roulent sur leurs rails + piles de registres qui tombent.',
                   interieur=True, sol=(176, 168, 152), motif='briques', acc=(196, 150, 80),
                   dessus='dalle', dessus_c=((200, 192, 176), (140, 132, 118), (226, 220, 206)),
                   pendant='racines', pendant_c=(110, 92, 70), plat='bois', plat_c=((120, 82, 52), (78, 52, 32), (164, 120, 80)),
                   danger='liquide', danger_c=((70, 110, 126), (100, 140, 156), (200, 226, 232)), deco=['lanterne', 'cailloux', 'lanterne'],
                   lueur_deco=(255, 210, 140), ciel=((60, 50, 44), (100, 86, 72)),
                   couches=[('etageres', (70, 54, 42)), ('etageres', (104, 80, 60))], particules='poussiere', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 11 (S1E11 « La Marée noire ») : la baie de Corne-Rouge, ciel gris sans nuages, deux tours de garde à l'entrée,
    # falaises, nappes d'eau noire qui glissent à contre-courant.
    'corne_rouge': dict(id='corne_rouge', nom='La Baie de Corne-Rouge', ton='Baie fermée par des récifs · ciel gris sans nuages, tours de garde, eau noire',
                   meca='Courant noir qui pousse vers le large + barques qui dérivent.',
                   interieur=False, sol=(92, 70, 62), motif='pierre', acc=(99, 217, 234),
                   dessus='herbe', dessus_c=((84, 92, 74), (116, 120, 96), (150, 152, 120)),
                   pendant='algues', pendant_c=(46, 62, 56), plat='bois', plat_c=((104, 76, 54), (66, 48, 34), (146, 112, 82)),
                   danger='liquide', danger_c=((14, 16, 22), (30, 34, 44), (90, 110, 130)), deco=['cailloux', 'coquillage', 'cailloux'],
                   lueur_deco=(255, 200, 120), ciel=((96, 100, 108), (150, 150, 150)),
                   couches=[('collines', (88, 90, 96)), ('fort_blanc', (66, 64, 70))], particules='poussiere', brume=(140, 142, 146),
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Les récifs et la tour de garde (séq. 3-6) : récifs noirs, balises de bronze qui bourdonnent, eau noire partout.
    'recifs_noirs': dict(id='recifs_noirs', nom='Les Récifs de Corne-Rouge', ton='Récifs sous un jour sombre · balises de bronze, eau noire à contre-courant',
                   meca='Courants noirs + rochers qui cèdent.',
                   interieur=False, sol=(50, 50, 58), motif='pierre', acc=(196, 150, 80),
                   dessus='herbe', dessus_c=((60, 70, 66), (86, 96, 88), (120, 128, 112)),
                   pendant='algues', pendant_c=(36, 54, 48), plat='bois', plat_c=((104, 76, 54), (66, 48, 34), (146, 112, 82)),
                   danger='liquide', danger_c=((10, 12, 18), (24, 28, 38), (80, 100, 124)), deco=['cailloux', 'coquillage', 'lanterne'],
                   lueur_deco=(214, 170, 90), ciel=((70, 74, 84), (120, 122, 128)),
                   couches=[('cap_ruine', (78, 80, 90)), ('collines', (40, 42, 48))], particules='poussiere', brume=(110, 114, 122),
                   astre=None,
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # Chapitre 12 (S1E12 « La Route d'Elya ») : la Pointe-aux-Marées, rocher relié à la côte par une chaussée que la marée recouvre,
    # au sommet une coupole de cuivre vert ; matin clair.
    'pointe_marees': dict(id='pointe_marees', nom='La Pointe-aux-Marées', ton='Matin · chaussée à marée basse, rocher isolé, coupole de cuivre vert',
                   meca='Chaussée que la marée recouvre + rochers glissants.',
                   interieur=False, sol=(84, 78, 72), motif='pierre', acc=(99, 217, 234),
                   dessus='herbe', dessus_c=((96, 120, 84), (128, 150, 100), (170, 186, 130)),
                   pendant='algues', pendant_c=(54, 84, 70), plat='bois', plat_c=((116, 86, 60), (74, 54, 38), (160, 124, 90)),
                   danger='liquide', danger_c=((52, 96, 120), (80, 130, 150), (180, 220, 230)), deco=['cailloux', 'coquillage', 'coquillage'],
                   lueur_deco=(255, 210, 150), ciel=((140, 180, 212), (246, 226, 196)),
                   couches=[('collines', (120, 140, 150)), ('coupole', (70, 120, 104))], particules='poussiere', brume=(236, 230, 220),
                   astre=(300, 110, 26, (255, 236, 200)),
                   fragile='dalle', mobile='radeau', rebond='bulle', tombe='goutte', zone='courant'),
    # L'observatoire (séq. 1-5) : salle ronde sous la coupole, lunettes, sextants, cartes de marée, symboles des Veilleurs,
    # rosace de bronze au sol ; lumière cyan quand la note tient.
    'observatoire': dict(id='observatoire', nom="L'Observatoire", ton='Salle ronde sous la coupole · instruments, cartes de marée, rosace de bronze',
                   meca='Anneaux de bronze qui tournent + passerelles d\'instruments.',
                   interieur=True, sol=(96, 84, 70), motif='briques', acc=(99, 217, 234),
                   dessus='dalle', dessus_c=((150, 120, 76), (104, 82, 52), (196, 160, 104)),
                   pendant='racines', pendant_c=(70, 110, 96), plat='bois', plat_c=((150, 110, 60), (100, 72, 40), (196, 150, 90)),
                   danger='liquide', danger_c=((30, 60, 80), (50, 90, 110), (130, 200, 220)), deco=['lanterne', 'cailloux', 'lanterne'],
                   lueur_deco=(150, 230, 240), ciel=((30, 46, 56), (60, 86, 92)),
                   couches=[('rosace', (52, 84, 78)), ('rosace', (86, 120, 104))], particules='lucioles', brume=None,
                   astre=None,
                   fragile='dalle', mobile='nacelle', rebond='bulle', tombe='goutte', zone='courant'),
}


def theme(id_):
    if id_ in MAREES:
        th = dict(MAREES[id_]); th['jeu'] = id_; return th
    for i, a, extra in LISTE:
        if i == id_:
            th = dict([x for x in A.AMB if x['id'] == a][0]); th.update(extra); th['jeu'] = i
            return th
    raise KeyError(id_)


# ------------------------------------------------------------------ tuiles de mécanique (22 à 31)
def fragile(th, casse):
    s = Spr(T, T); st = th['fragile']; a, b, c = th['plat_c']
    if st == 'nuage':
        for cx, rr in ((8, 7), (16, 9), (24, 7)): s.ell(cx, 8, rr, 5, (250, 250, 255))
        for cx in (8, 16, 24): s.ell(cx - 1, 5, 3, 2, (255, 255, 255))
        s.rect(4, 10, 28, 12, (200, 210, 236))
    elif st == 'givre':
        G0, G1, G2 = (92, 150, 196), (60, 104, 150), (226, 246, 255)
        s.poly([(1, 2), (6, 0), (26, 0), (31, 2), (29, 11), (20, 14), (11, 14), (2, 11)], G0)
        s.line(4, 0, 27, 0, G2); s.rect(3, 10, 28, 11, G1)
        for x in (8, 17, 24): s.line(x, 3, x - 2, 8, G2)
    elif st == 'nenuphar':
        s.ell(16, 7, 15, 5, (70, 150, 80)); s.poly([(16, 7), (24, 2), (28, 4)], (0, 0, 0)); s.a[2:8, 18:27] = 0
        s.line(4, 7, 15, 7, (40, 96, 54)); s.ell(9, 5, 2, 1, (220, 140, 200)); s.px(9, 4, (255, 220, 240))
    elif st == 'spectre':
        s.rect(1, 2, 30, 10, (150, 255, 210) if th['jeu'] == 'necropole' else (120, 240, 230)); s.line(1, 2, 30, 2, (240, 255, 250))
        for x in range(3, 30, 6): s.px(x, 6, (60, 180, 150))
    else:  # dalle qui se fissure
        s.rect(1, 1, 30, 11, a); s.line(1, 1, 30, 1, c); s.line(1, 11, 30, 11, b); s.line(11, 3, 11, 9, b); s.line(21, 3, 21, 9, b)
    if casse:
        for pts in ([(14, 0), (12, 5), (16, 9), (13, 13)], [(23, 2), (25, 7), (22, 11)], [(5, 3), (8, 8)]):
            for p, q in zip(pts, pts[1:]): s.line(*p, *q, (30, 30, 40))
    s.outline()
    if st == 'spectre':
        s.a[:, :, 3] = (s.a[:, :, 3] * 0.8).astype('uint8')
    return s


def mobile(th, part):
    """part : 0 gauche, 1 milieu, 2 droite. Une ligne bleue clignotera en jeu (« ça bouge »)."""
    s = Spr(T, T); st = th['mobile']; a, b, c = th['plat_c']
    x0 = 1 if part == 0 else 0; x1 = T - 2 if part == 2 else T - 1
    if st in ('nacelle', 'radeau', 'metal'):
        W0, W1, W2 = ((94, 64, 40), (64, 42, 28), (128, 90, 56)) if st != 'metal' else (a, b, c)
        s.rect(x0, 2, x1, 11, W0); s.rect(x0, 2, x1, 3, W2); s.rect(x0, 10, x1, 11, W1); s.line(x0, 6, x1, 6, W1)
        if part != 1: s.rect(x0 if part == 0 else x1 - 2, 2, (x0 if part == 0 else x1 - 2) + 2, 11, (70, 66, 80))
    elif st == 'glace':
        s.rect(x0, 2, x1, 10, (170, 220, 245)); s.line(x0, 2, x1, 2, (235, 250, 255)); s.rect(x0, 9, x1, 10, (100, 150, 200))
    elif st == 'feuille':
        s.ell(16, 6, 16, 5, (60, 160, 150)); s.line(0, 6, 31, 6, (30, 100, 100))
    else:  # pierre volante
        s.rect(x0, 1, x1, 8, a); s.line(x0, 1, x1, 1, c); s.rect(x0, 7, x1, 8, b)
        if part == 0: s.poly([(x0, 8), (x1, 8), (x1, 14), (x0 + 10, 12)], b)
        elif part == 2: s.poly([(x0, 8), (x1, 8), (x1 - 10, 12), (x0, 14)], b)
        else: s.poly([(0, 8), (31, 8), (24, 15), (10, 17)], b)
    s.outline()
    return s


def rebond(th, ecrase):
    s = Spr(T, T); st = th['rebond']; h = 6 if ecrase else 12
    if st == 'champi':
        col = th.get('acc', (220, 80, 140)) if th['jeu'] == 'lueurs' else (220, 90, 70)
        s.rect(13, T - h + 2, 18, T - 1, (230, 220, 200))
        s.ell(16, T - h, 14, 7 if not ecrase else 5, col)
        for x in (8, 16, 23): s.ell(x, T - h - 2, 2, 1, lt(col, .6))
    elif st == 'bulle':
        r = 11 if not ecrase else 13; s.ell(16, T - 12, r, 11 if not ecrase else 8, (150, 220, 255))
        s.ell(16, T - 12, r - 2, (9 if not ecrase else 6), (196, 238, 255))
        s.ell(12, T - 17, 2, 2, (255, 255, 255))
    else:  # ressort
        a, b, c = th['plat_c']
        s.rect(4, T - 3, 27, T - 1, b)
        for i in range(4 if not ecrase else 2):
            y = T - 5 - i * (3 if not ecrase else 1); s.line(8, y, 23, y - 1, (180, 180, 190))
        y = T - h - 2; s.rect(3, y, 28, y + 3, (230, 90, 70)); s.line(3, y, 28, y, (255, 170, 150))
    s.outline()
    return s


def tombe(th):
    s = Spr(T, T); st = th['tombe']
    if st in ('stalactite', 'glacon'):
        col = th['pendant_c'] if th['jeu'] != 'givre' else (190, 230, 255)
        s.poly([(9, 0), (23, 0), (16, 28)], col); s.line(12, 1, 15, 22, lt(col, .4))
    elif st == 'braise':
        s.ell(16, 18, 8, 8, (255, 120, 40)); s.ell(14, 16, 4, 4, (255, 220, 120)); s.poly([(10, 14), (16, 2), (22, 14)], (255, 160, 60))
    elif st == 'piston':
        s.rect(13, 0, 18, 18, (150, 150, 160)); s.rect(5, 18, 26, 27, (110, 110, 120)); s.line(5, 18, 26, 18, (200, 200, 210))
        for x in (8, 14, 20): s.rect(x, 27, x + 3, 30, (230, 230, 240))
    elif st == 'fleche':
        s.line(4, 16, 26, 16, (110, 80, 50), 2); s.poly([(26, 12), (31, 16), (26, 20)], (170, 170, 180)); s.poly([(2, 12), (7, 16), (2, 20)], (200, 60, 60))
    elif st == 'plume':
        s.poly([(16, 2), (22, 12), (18, 28), (14, 28), (10, 12)], (240, 240, 255)); s.line(16, 4, 16, 30, (170, 180, 210))
    else:  # goutte
        s.ell(16, 20, 6, 7, th['danger_c'][0]); s.poly([(11, 18), (16, 6), (21, 18)], th['danger_c'][0]); s.px(14, 18, (255, 255, 255))
    s.outline()
    return s


def surface_zone(th):
    """Surface d'une zone (sable mouvant, boue, glace, courant). Tuile qui se répète."""
    s = Spr(T, T); st = th['zone']
    if st in ('sable', 'boue'):
        c0 = (226, 180, 110) if st == 'sable' else (90, 70, 46)
        for x in range(T):
            y = 2 + int(math.sin(x / 4) * 1.5); s.line(x, y, x, T - 1, c0); s.px(x, y, lt(c0, .3))
        for k in range(6): s.ell(4 + k * 5, 14 + (k % 2) * 7, 2, 1, dk(c0, .2))
    elif st == 'glace':
        s.rect(0, 0, T - 1, 5, (200, 235, 255)); s.line(0, 0, T - 1, 0, (255, 255, 255)); s.line(3, 2, 12, 2, (255, 255, 255))
    else:
        for k in range(4): s.line(2 + k * 7, 4, 8 + k * 7, 4, (230, 245, 255))
    return s


def chaine():
    s = Spr(T, T)
    for y in range(0, T, 8):
        s.rect(14, y, 17, y + 5, (70, 66, 80)); s.a[y + 1:y + 5, 15:17] = 0; s.px(14, y, (110, 106, 120))
    return s


def defenses_corde(im, cote):
    """Défense de quai en corde (jamais de pneu) accrochée au bord d'une tuile de dessus de quai."""
    d = ImageDraw.Draw(im); CO, CF, CC = (170, 136, 88), (112, 84, 50), (206, 176, 126)
    x0 = 1 if cote < 0 else T - 8
    d.line([(x0 + 3, 1), (x0 + 3, 5)], fill=CF, width=1)                       # filin d'attache
    d.ellipse([x0, 5, x0 + 6, 17], fill=CO, outline=(44, 32, 22))               # boudin tressé
    for y in range(7, 16, 2): d.line([(x0 + 1, y), (x0 + 5, y + 1)], fill=CF)  # torsades
    d.point((x0 + 2, 7), fill=CC); d.point((x0 + 2, 9), fill=CC)
    return im


def feuille_tuiles(th):
    base = A.jeu(th)
    if th.get('defenses'):      # tuiles de dessus avec bord gauche / droit (index 4 à 7 : g, d)
        for i, (g, dr) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
            if g: base[4 + i] = defenses_corde(base[4 + i], -1)
            if dr: base[4 + i] = defenses_corde(base[4 + i], 1)
    ext = [fragile(th, False), fragile(th, True), mobile(th, 0), mobile(th, 1), mobile(th, 2),
           rebond(th, False), rebond(th, True), tombe(th), surface_zone(th), chaine()]
    ims = base + [e.image() for e in ext]
    sh = Image.new('RGBA', (8 * T, 4 * T))
    for i, im in enumerate(ims): sh.alpha_composite(im, ((i % 8) * T, (i // 8) * T))
    return sh


# ------------------------------------------------------------------ couches de fond (1600 x 360, se répètent en largeur)
BW, BH = 1600, 360


def COAh(a, b):
    return (a * 73856093 ^ b * 19349663) & 0xffff


def couche(th, kind, col, li):
    im = Image.new('RGBA', (BW, BH)); d = ImageDraw.Draw(im); r = random.Random(sum(map(ord, th['jeu'])) * 7 + li)
    col = (*col, 255); h = BH; base = int(h * (0.45 + li * 0.15))
    W = lambda f: [f(o) for o in (-BW, 0, BW)]  # dessine 3 fois : la couche se répète sans couture
    if kind in ('montagnes', 'collines', 'dunes'):
        pts = []
        for x in range(0, BW + 1, 20):
            t = x / BW * 2 * math.pi
            if kind == 'montagnes': y = base - 70 - abs(math.sin(t * 3 + li)) * 80 - abs(math.sin(t * 7)) * 25
            elif kind == 'collines': y = base - 20 - math.sin(t * 4 + li * 2) * 30
            else: y = base + 20 - abs(math.sin(t * 3 + li)) * 50
            pts.append((x, y))
        d.polygon([(0, h)] + pts + [(BW, h)], fill=col)
        if kind == 'montagnes' and th.get('neige_sommets'):
            for x, y in pts:
                if y < base - 125: d.polygon([(x - 10, y + 12), (x, y), (x + 10, y + 12)], fill=(220, 230, 245, 255))
    elif kind == 'arbres_morts':
        for i in range(9):
            x0 = r.randrange(BW); hh = r.randrange(120, 230); dirs = [r.choice([-1, 1]) * r.randrange(20, 45) for _ in range(3)]
            def tr(o, x0=x0, hh=hh, dirs=dirs):
                x = x0 + o; d.rectangle([x, h - hh, x + 8 + li * 4, h], fill=col)
                for k in range(3): yy = h - hh + k * 30; d.line([(x + 4, yy + 20), (x + 4 + dirs[k], yy)], fill=col, width=3 + li)
            W(tr)
    elif kind == 'sapins':
        for i in range(30):
            x0 = i * BW / 30 + r.randrange(14); hh = 70 + r.randrange(70)
            def tr(o, x0=x0, hh=hh):
                x = x0 + o
                for k in range(4):
                    yy = base - hh + k * hh / 4.2; ww = 10 + k * 7; d.polygon([(x, yy), (x - ww, yy + hh / 3), (x + ww, yy + hh / 3)], fill=col)
            W(tr)
        d.rectangle([0, base, BW, h], fill=col)
    elif kind == 'piliers':
        for i in range(7):
            x0 = r.randrange(BW); ww = r.randrange(30, 70); W(lambda o, x0=x0, ww=ww: d.rectangle([x0 + o, 0, x0 + o + ww, h], fill=col))
    elif kind == 'etageres':                 # archives des Veilleurs (chapitre 10) : étagères jusqu'au plafond, registres, échelles sur rails
        clair = tuple(min(255, c + 26) for c in col[:3]) + (255,)
        d.rectangle([0, 18, BW, 26], fill=col)                     # rail des échelles
        for x0 in range(0, BW, 150):
            def et(o, x0=x0):
                x = x0 + o; d.rectangle([x, 26, x + 120, h], fill=col)
                for y in range(40, h, 34):
                    d.rectangle([x + 4, y + 26, x + 116, y + 30], fill=clair)   # tablette
                    xx = x + 6
                    while xx < x + 110:
                        w = 4 + (COAh(xx, y) % 4); hh = 14 + (COAh(y, xx) % 10)
                        d.rectangle([xx, y + 26 - hh, xx + w, y + 25], fill=clair if (xx // 7) % 3 == 0 else col[:3] + (255,))
                        d.line([(xx, y + 26 - hh), (xx, y + 25)], fill=(0, 0, 0, 60)); xx += w + 1
            W(et)
        for i in range(4):
            ex = r.randrange(BW)
            def ech(o, ex=ex):
                x = ex + o; d.line([(x, 22), (x + 40, h)], fill=clair, width=3); d.line([(x + 18, 22), (x + 58, h)], fill=clair, width=3)
                for k in range(1, 14): yy = 22 + k * (h - 22) // 14; dx = (yy - 22) * 40 // (h - 22); d.line([(x + dx, yy), (x + dx + 18, yy)], fill=clair, width=2)
            W(ech)
    elif kind == 'coupole':                  # Pointe-aux-Marées (chapitre 12) : rocher isolé, coupole de cuivre vert, chaussée
        for i in range(2):
            cx = i * BW // 2 + r.randrange(150, 350)
            def cp(o, cx=cx):
                x = cx + o; rb = h - 40
                d.polygon([(x - 150, h), (x - 90, rb - 60), (x + 90, rb - 70), (x + 150, h)], fill=col)          # rocher
                d.rectangle([x - 60, rb - 130, x + 60, rb - 60], fill=col)                                    # tambour
                d.pieslice([x - 66, rb - 196, x + 66, rb - 64], 180, 360, fill=tuple(min(255, c + 30) for c in col[:3]) + (255,))  # coupole
                d.line([(x, rb - 196), (x, rb - 214)], fill=col, width=3)
                for k in (-36, 0, 36): d.rectangle([x + k - 6, rb - 116, x + k + 6, rb - 92], fill=(214, 200, 150, 255) if li else col)
            W(cp)
        d.rectangle([0, h - 34, BW, h], fill=col)                                                                # chaussée
    elif kind == 'rosace':                   # intérieur de l'observatoire (chapitre 12) : arcs de la coupole, rosace, losanges des Veilleurs
        clair = tuple(min(255, c + 34) for c in col[:3]) + (255,)
        for x0 in range(0, BW, 240):
            def ar(o, x0=x0):
                x = x0 + o; d.rectangle([x, 60, x + 16, h], fill=col); d.arc([x, -60, x + 240, 180], 180, 360, fill=col, width=12)
                cx, cy = x + 120, 150
                d.ellipse([cx - 46, cy - 46, cx + 46, cy + 46], outline=clair, width=3); d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], outline=clair, width=2)
                for a in range(0, 360, 45):
                    t = math.radians(a); d.line([(cx, cy), (cx + 46 * math.cos(t), cy + 46 * math.sin(t))], fill=clair, width=1)
                d.polygon([(cx, cy - 10), (cx + 7, cy), (cx, cy + 10), (cx - 7, cy)], fill=clair)        # losange des Veilleurs
                d.line([(x + 40, h - 120), (x + 90, h - 200)], fill=clair, width=5); d.ellipse([x + 84, h - 210, x + 100, h - 194], fill=clair)  # lunette
            W(ar)
    elif kind == 'hangar':                   # entrepôt du vieux port (chapitre 3) : poteaux, poutres, treuils et caisses empilées
        for x0 in range(0, BW, 180):
            W(lambda o, x0=x0: d.rectangle([x0 + o, 0, x0 + o + 14, h], fill=col))
        for y in (40, 150):
            W(lambda o, y=y: d.rectangle([o, y, o + BW, y + 10], fill=col))
        for i in range(8):
            cx = r.randrange(BW); ln = r.randrange(40, 160)
            def tr(o, cx=cx, ln=ln):
                x = cx + o; d.line([(x, 50), (x, 50 + ln)], fill=col, width=2); d.ellipse([x - 8, 44, x + 8, 58], outline=col, width=3)
                d.rectangle([x - 10, 50 + ln, x + 10, 50 + ln + 16], fill=col)
            W(tr)
        for i in range(10):
            cx = r.randrange(BW); n = r.randrange(1, 4)
            W(lambda o, cx=cx, n=n: [d.rectangle([cx + o + k * 6, h - 30 * (k + 1), cx + o + 34 + k * 6, h - 30 * k - 2], fill=col) for k in range(n)])
    elif kind == 'stalactites':
        for x in range(0, BW, 26):
            l = r.randrange(30, 120); d.polygon([(x, 0), (x + 26, 0), (x + 13, l)], fill=col)
    elif kind == 'iles':
        for i in range(6):
            x0 = r.randrange(BW); y = r.randrange(80, 230); ww = r.randrange(50, 120)
            def tr(o, x0=x0, y=y, ww=ww):
                x = x0 + o
                d.polygon([(x, y), (x + ww, y), (x + ww * .7, y + ww * .6), (x + ww * .4, y + ww * .8), (x + ww * .2, y + ww * .5)], fill=col)
                d.rectangle([x, y - 4, x + ww, y], fill=(*mix(col[:3], (120, 200, 120), .5), 255))
            W(tr)
    elif kind == 'nuages':
        for i in range(12):
            x0 = r.randrange(BW); y = r.randrange(40, h - 60)
            W(lambda o, x0=x0, y=y: [d.ellipse([x0 + o + k * 22, y - 10 - (k % 2) * 8, x0 + o + k * 22 + 46, y + 18], fill=col) for k in range(4)])
    elif kind == 'tours':
        for i in range(6):
            x0 = r.randrange(BW); ww = r.randrange(26, 46); hh = r.randrange(130, 240)
            def tr(o, x0=x0, ww=ww, hh=hh):
                x = x0 + o; d.rectangle([x, h - hh, x + ww, h], fill=col); d.polygon([(x - 4, h - hh), (x + ww / 2, h - hh - 50), (x + ww + 4, h - hh)], fill=col)
                d.rectangle([x + ww / 2 - 3, h - hh + 30, x + ww / 2 + 3, h - hh + 42], fill=(255, 210, 120, 200) if li else col)
            W(tr)
    elif kind == 'temple':
        for i in range(3):
            x0 = i * BW / 3 + r.randrange(200); hh = r.randrange(120, 190); ww = hh * 1.6
            def tr(o, x0=x0, hh=hh, ww=ww):
                x = x0 + o
                for k in range(5): d.rectangle([x + k * ww / 12, h - hh + k * hh / 5, x + ww - k * ww / 12, h], fill=col)
                d.rectangle([x + ww / 2 - 10, h - 40, x + ww / 2 + 10, h], fill=(*dk(col[:3], .3), 255))
            W(tr)
    elif kind == 'ruines_eau':
        for i in range(8):
            x0 = r.randrange(BW); hh = r.randrange(80, 200)
            W(lambda o, x0=x0, hh=hh: (d.rectangle([x0 + o, h - hh, x0 + o + 26, h], fill=col), d.rectangle([x0 + o - 6, h - hh - 8, x0 + o + 32, h - hh], fill=col)))
    elif kind == 'champis_geants':
        for i in range(6):
            x0 = r.randrange(BW); hh = r.randrange(120, 220); rr = r.randrange(40, 80)
            def tr(o, x0=x0, hh=hh, rr=rr):
                x = x0 + o; d.rectangle([x - 6, h - hh, x + 6, h], fill=col); d.ellipse([x - rr, h - hh - rr // 2, x + rr, h - hh + rr // 3], fill=col)
                for k in range(4): d.ellipse([x - rr + k * rr // 2 + 6, h - hh - 6, x - rr + k * rr // 2 + 12, h - hh], fill=(*th['acc'], 200))
            W(tr)
    elif kind == 'engrenages':
        for i in range(6):
            cx0, cy, rr = r.randrange(BW), r.randrange(h), r.randrange(40, 90)
            def tr(o, cx0=cx0, cy=cy, rr=rr):
                cx = cx0 + o; d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=col)
                for k in range(12):
                    a = k * math.pi / 6; px_, py_ = cx + math.cos(a) * rr, cy + math.sin(a) * rr; d.rectangle([px_ - 8, py_ - 8, px_ + 8, py_ + 8], fill=col)
                d.ellipse([cx - rr / 3, cy - rr / 3, cx + rr / 3, cy + rr / 3], fill=(0, 0, 0, 0))
            W(tr)
    elif kind in ('port', 'port_loin'):
        loin = kind == 'port_loin'
        sol = h - (110 if loin else 40)
        d.rectangle([0, sol, BW, h], fill=col)
        x0 = 0
        while x0 < BW:                       # maisons serrées, toits pointus, fenêtres allumées
            ww = r.randrange(36, 70) if not loin else r.randrange(24, 46); hh = r.randrange(50, 120) if not loin else r.randrange(30, 80)
            def mai(o, x0=x0, ww=ww, hh=hh):
                x = x0 + o; d.rectangle([x, sol - hh, x + ww - 3, sol], fill=col)
                d.polygon([(x - 4, sol - hh), (x + ww / 2, sol - hh - ww * .45), (x + ww + 1, sol - hh)], fill=(*mix(col[:3], (200, 91, 84), .55 if not loin else .3), 255))
                if not loin:
                    for k in range(2):
                        d.rectangle([x + 8 + k * (ww // 2 - 4), sol - hh + 14, x + 13 + k * (ww // 2 - 4), sol - hh + 22], fill=(255, 214, 140, 210))
            W(mai); x0 += ww + r.randrange(0, 30 if loin else 60)
        if loin:                                  # phare au bout de la jetée
            def phare(o):
                x = 1240 + o; d.polygon([(x, sol), (x + 8, sol - 120), (x + 22, sol - 120), (x + 30, sol)], fill=col)
                d.rectangle([x + 6, sol - 136, x + 24, sol - 120], fill=(255, 236, 190, 230)); d.polygon([(x + 4, sol - 136), (x + 15, sol - 150), (x + 26, sol - 136)], fill=col)
            W(phare)
        for i in range(3 if not loin else 2):    # grues de port
            gx = r.randrange(BW); gh = r.randrange(170, 230) if not loin else 150
            def gru(o, gx=gx, gh=gh):
                x = gx + o; d.rectangle([x, h - gh, x + 6, h], fill=col); d.line([(x - 40, h - gh), (x + 90, h - gh + 10)], fill=col, width=5)
                d.line([(x + 80, h - gh + 10), (x + 80, h - gh + 70)], fill=col, width=2)
            W(gru)
        for i in range(6 if not loin else 9):    # mâts des navires à quai
            mx = r.randrange(BW); mh = r.randrange(120, 200) if not loin else r.randrange(90, 140)
            def mat(o, mx=mx, mh=mh):
                x = mx + o; d.rectangle([x, h - mh, x + 3, h], fill=col); d.line([(x - 24, h - mh + 30), (x + 26, h - mh + 30)], fill=col, width=3)
                d.line([(x - 16, h - mh + 70), (x + 18, h - mh + 70)], fill=col, width=3); d.line([(x + 1, h - mh), (x + 70, h - 40)], fill=col, width=1)
            W(mat)
    elif kind == 'epaves':
        sol = h - 34; d.rectangle([0, sol, BW, h], fill=col)
        for i in range(5):
            ex = r.randrange(BW); ew = r.randrange(140, 240); inc = r.choice([-1, 1]) * r.randrange(4, 14)
            def ep(o, ex=ex, ew=ew, inc=inc):
                x = ex + o
                d.polygon([(x, sol - 40 + inc), (x + ew, sol - 40 - inc), (x + ew - 26, sol + 6), (x + 24, sol + 6)], fill=col)
                for k in range(2):
                    mx = x + ew * (0.35 + 0.3 * k); d.line([(mx, sol - 40), (mx + inc * 3, sol - 170 + k * 30)], fill=col, width=5)
                    d.line([(mx - 30 + inc, sol - 120 + k * 30), (mx + 34 + inc * 2, sol - 128 + k * 30)], fill=col, width=3)
            W(ep)
    elif kind == 'barques_lanternes':
        # Marché des Lanternes (S1E08) : barques reliées par des passerelles, étals sous des toiles, lanternes de couleur
        sol = base + 30; d.rectangle([0, sol, BW, h], fill=col)
        teintes = [(255, 120, 90), (255, 200, 90), (120, 220, 160), (110, 170, 255), (220, 120, 230)]
        n = 9 - li * 2; pas = BW // n
        for i in range(n):
            bx = i * pas + r.randrange(0, pas // 3); bw = r.randrange(int(pas * .55), int(pas * .8)); tente = r.random() < .7
            lan = [(r.randrange(bw), r.choice(teintes)) for _ in range(3 + li)]
            def ba(o, bx=bx, bw=bw, tente=tente, lan=lan):
                x = bx + o
                d.polygon([(x, sol - 24), (x + bw, sol - 24), (x + bw - 14, sol + 4), (x + 14, sol + 4)], fill=col)
                if tente:
                    d.polygon([(x + 12, sol - 24), (x + bw // 2, sol - 90 - li * 16), (x + bw - 12, sol - 24)], fill=col)
                else:
                    d.line([(x + bw // 2, sol - 18), (x + bw // 2, sol - 90)], fill=col, width=4)
                d.line([(x + bw, sol - 16), (x + pas - bw + bw, sol - 14)], fill=col, width=3)      # passerelle vers la suivante
                for lx, c in lan:                                                                    # fil de lanternes
                    yy = sol - 30 - li * 6 - int(6 * math.sin(lx / 18))
                    d.ellipse([x + lx - 3, yy - 4, x + lx + 3, yy + 4], fill=(*c, 255))
            W(ba)
    elif kind == 'fort_blanc':
        # Poste de Salvaire (S1E10) : fort de pierre blanche aux murs épais et tours carrées, au bout de la saline
        mur = base - 10; d.rectangle([0, mur, BW, h], fill=col)
        for x in range(0, BW, 24): d.rectangle([x, mur - 10, x + 12, mur], fill=col)
        for i in range(4):
            tx = i * BW // 4 + r.randrange(40, 160); tw = r.randrange(60, 90); th_ = r.randrange(70, 110)
            def to(o, tx=tx, tw=tw, th_=th_):
                x = tx + o; d.rectangle([x, mur - th_, x + tw, h], fill=col)
                for k in range(0, tw, 18): d.rectangle([x + k, mur - th_ - 10, x + k + 10, mur - th_], fill=col)
                d.rectangle([x + tw // 2 - 4, mur - th_ + 24, x + tw // 2 + 4, mur - th_ + 40], fill=(90, 96, 110, 255))
            W(to)
    elif kind == 'tas_de_sel':
        # monticules de sel brillants, bassins plats
        sol = h - 30; d.rectangle([0, sol, BW, h], fill=col)
        for i in range(14):
            sx = r.randrange(BW); sw = r.randrange(40, 90); sh = r.randrange(24, 50)
            def ts(o, sx=sx, sw=sw, sh=sh):
                x = sx + o; d.polygon([(x, sol), (x + sw // 2, sol - sh), (x + sw, sol)], fill=col)
                d.line([(x + sw // 2, sol - sh), (x + sw // 2 + 6, sol - sh + 10)], fill=(255, 255, 255, 255), width=2)
            W(ts)
    elif kind == 'cap_ruine':
        # rochers noirs en dents de scie, tour du phare effondrée sur le plus haut (couche du fond seulement)
        pts = []
        for x in range(0, BW + 1, 16):
            t = x / BW * 2 * math.pi
            pts.append((x, base - 40 - abs(math.sin(t * 2 + li)) * 90 - r.randrange(0, 22)))
        pts[-1] = (BW, pts[0][1])
        d.polygon([(0, h)] + pts + [(BW, h)], fill=col)
        if li == 0:
            def tour(o):
                x = 560 + o; y = base - 120
                d.polygon([(x, y + 10), (x + 6, y - 120), (x + 40, y - 120), (x + 46, y + 10)], fill=col)
                d.polygon([(x + 6, y - 120), (x + 14, y - 140), (x + 22, y - 128), (x + 30, y - 146), (x + 40, y - 120)], fill=col)
                for k in range(3): d.rectangle([x + 18, y - 100 + k * 34, x + 27, y - 88 + k * 34], fill=(40, 40, 48, 255))
            W(tour)
    elif kind == 'reflet_tour':
        # la tour du reflet pend du plafond d'eau : tour entière, à l'envers, lanterne vers le bas
        d.rectangle([0, 0, BW, 46], fill=(40, 90, 120, 200))
        for k in range(0, BW, 40): d.line([(k, 46), (k + 20, 50), (k + 40, 46)], fill=(150, 210, 230, 160), width=2)
        def tour(o):
            x = 700 + o
            d.polygon([(x, 46), (x + 60, 46), (x + 48, 330), (x + 12, 330)], fill=col)
            d.rectangle([x + 10, 330, x + 50, 368], fill=(255, 236, 190, 220)); d.polygon([(x + 8, 368), (x + 30, 392), (x + 52, 368)], fill=col)
            for k in range(4): d.rectangle([x + 25, 90 + k * 56, x + 35, 106 + k * 56], fill=(20, 30, 50, 255))
        W(tour)
        for i in range(5):
            x0 = r.randrange(BW); hh = r.randrange(60, 160)
            W(lambda o, x0=x0, hh=hh: d.rectangle([x0 + o, 46, x0 + o + 22, 46 + hh], fill=col))
    elif kind == 'etoiles_bas':
        # le sol du Seuil est un ciel d'encre étoilé : étoiles dans la moitié basse
        for i in range(160):
            x0 = r.randrange(BW); y0 = r.randrange(int(h * 0.5), h); rr = r.choice((1, 1, 1, 2))
            a = r.randrange(120, 255)
            W(lambda o, x0=x0, y0=y0, rr=rr, a=a: d.ellipse([x0 + o - rr, y0 - rr, x0 + o + rr, y0 + rr], fill=(*col[:3], a)))
    elif kind == 'lave_lointaine':
        g = Image.new('RGBA', im.size); ImageDraw.Draw(g).rectangle([0, h - 70, BW, h], fill=(255, 90, 20, 150))
        im = g.filter(ImageFilter.GaussianBlur(25))
    return im


def couches(th):
    L = [couche(th, k, c, i) for i, (k, c) in enumerate(th['couches'])]
    while len(L) < 2: L.append(Image.new('RGBA', (BW, BH)))
    return L


def hexa(c): return '#%02x%02x%02x' % tuple(c)


def config_js(th):
    """Réglages d'ambiance lus par le jeu (ciel, astre, brume, particules)."""
    P = {'plumes': ('plumes', (255, 255, 255)), 'lucioles': ('lucioles', (180, 255, 120)), 'cristaux': ('lucioles', th.get('acc', (220, 60, 110))),
         'braises': ('braises', (255, 140, 50)), 'flocons': ('flocons', (240, 248, 255)), 'poussiere': ('plumes', (255, 220, 160)),
         'bulles': ('bulles', (160, 230, 255)), 'spores': ('lucioles', th.get('acc', (120, 255, 230))), 'feux_follets': ('lucioles', (140, 255, 200))}[th['particules']]
    cfg = {'ciel': [hexa(th['ciel'][0]), hexa(th['ciel'][1])], 'particules': P[0], 'pcoul': list(P[1]),
           'astre': None, 'brume': list(th['brume']) if th.get('brume') else None, 'aurore': bool(th.get('aurore')),
           'voile': list(th['voile']) if th.get('voile') else None, 'interieur': th['interieur'],
           'lueur_danger': list(th['danger_c'][2]) if (th['danger'] == 'liquide' or th.get('danger_lueur')) else None,
           'lueur_deco': list(th['lueur_deco']) if th.get('lueur_deco') else None}
    if th.get('astre'):
        x, y, r, c = th['astre']; cfg['astre'] = {'x': round(x / 1408, 2), 'y': y, 'r': r * 0.7, 'c': list(c)}
    return cfg
