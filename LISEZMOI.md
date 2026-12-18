# Chronicles of Aetheria : version Phaser

Moteur : **Phaser 4.3.0** (copie locale dans `lib/`, pas besoin d'Internet pour le moteur).
L'ancien prototype reste intact dans `../Code du jeu/`.

## Jouer
- **Sur le Mac** : double-clique sur `index.html` (Safari ou Chrome). Rien à installer.
- **Clavier** : ← → (ou Q / D) bouger · Espace / Z / ↑ sauter (maintenir = plus haut, 2e appui = double saut) · X / J épée (3 appuis = combo) · C / K / Maj dash · Échap / P pause.
- **Sur iPhone** : il faut mettre le dossier en ligne (GitHub Pages, gratuit). Étape suivante, à faire ensemble.

## Où est quoi
| Fichier | Rôle |
|---|---|
| `index.html` | La page : menus, HUD, boutons tactiles (HTML/CSS) et liste des scripts |
| `src/reglages.js` | **Les chiffres du gameplay** (vitesse, saut, dash, vie, prix des améliorations). Le bon endroit pour expérimenter |
| `src/scenes/SceneJeu.js` | Les règles : Kairo, ennemis, éclats, runes, sauvegardes, portail, caméra |
| `src/controles.js` | Clavier et boutons tactiles |
| `src/interface.js` | Menus, écran d'évolution, HUD |
| `src/niveau.js` | Lecture des cartes Tiled |
| `src/art/` | Visuels : sprites pixel art intégrés (Kairo, ennemis, tuiles) + effets dessinés par code |
| `src/sons.js` | Sons synthétisés provisoires |
| `niveaux/` | Le niveau 1 au format Tiled |
| `assets/` | Futurs PNG (sprites, tuiles) et sons |

## Modifier un niveau avec Tiled (gratuit : https://www.mapeditor.org)
1. Ouvre `niveaux/niveau1.tmj` dans Tiled.
2. Calques : **Terrain** (sol, plateformes, ronces), **Secrets** (faux murs), **Objets** (points).
3. Types d'objets reconnus : `checkpoint`, `eclat` (propriété `valeur`), `rune` (`id`), `gobelin`, `gobelin_bouclier` (pare les coups de face : frappe-le dans le dos ou avec le 3e coup du combo), `chauve_souris`, `golem` (`zone_min`, `zone_max` en pixels), `panneau` (`texte_tactile`, `texte_clavier`), `portail`.
4. Enregistre (`.tmj`), puis **Fichier > Exporter sous… > JavaScript map files (*.js)** vers `niveaux/niveau1.js` (écrase l'ancien). C'est ce fichier `.js` que le jeu lit.
5. Recharge la page.

Pourquoi un `.js` et pas directement le `.tmj` ? Ouvert en double-clic (`file://`), un navigateur bloque la lecture des fichiers JSON. Une fois le jeu en ligne, on pourra charger le `.tmj` directement.

## Vrais visuels PNG (plus tard)
Même limite : en double-clic, les PNG ne peuvent pas être lus par le moteur WebGL. Pour tester avec des PNG, il faudra un mini serveur local ou la version en ligne. On le mettra en place quand tes premiers sprites seront prêts.
