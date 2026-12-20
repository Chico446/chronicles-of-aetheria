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
| `src/scenes/boss.js` | Le boss final, le Geôlier de Cristal : charge, choc contre le mur, ronces, 3 phases. Ses chiffres sont dans `src/reglages.js` (`COA.R.BOSS`) |
| `src/scenes/SceneJeu.js` | Les règles : Kairo, ennemis, éclats, runes, sauvegardes, portail, caméra |
| `src/controles.js` | Clavier et boutons tactiles |
| `src/interface.js` | Menus, écran d'évolution, HUD |
| `src/niveau.js` | Lecture des cartes Tiled |
| `src/art/` | Visuels : sprites pixel art intégrés (Kairo, ennemis, tuiles) + effets dessinés par code |
| `src/sons.js` | Sons synthétisés provisoires |
| `niveaux/` | Le niveau 1 et l'arène du boss (`arene.tmj`) au format Tiled |
| `assets/` | Futurs PNG (sprites, tuiles) et sons |

## Modifier un niveau avec Tiled (gratuit : https://www.mapeditor.org)
1. Ouvre `niveaux/niveau1.tmj` dans Tiled.
2. Calques : **Terrain** (sol, plateformes, ronces), **Secrets** (faux murs), **Objets** (points).
3. Types d'objets reconnus : `checkpoint`, `eclat` (propriété `valeur`), `rune` (`id`), `gobelin`, `gobelin_bouclier` (pare les coups de face : frappe-le dans le dos ou avec le 3e coup du combo), `chauve_souris`, `golem` (`zone_min`, `zone_max` en pixels), `panneau` (`texte_tactile`, `texte_clavier`), `portail`, `geolier` (le boss, à poser sur le sol).
4. Enregistre (`.tmj`), puis **Fichier > Exporter sous… > JavaScript map files (*.js)** vers `niveaux/niveau1.js` (écrase l'ancien). C'est ce fichier `.js` que le jeu lit.
5. Recharge la page.

Pourquoi un `.js` et pas directement le `.tmj` ? Ouvert en double-clic (`file://`), un navigateur bloque la lecture des fichiers JSON. Une fois le jeu en ligne, on pourra charger le `.tmj` directement.

## Vrais visuels PNG (plus tard)
Même limite : en double-clic, les PNG ne peuvent pas être lus par le moteur WebGL. Pour tester avec des PNG, il faudra un mini serveur local ou la version en ligne. On le mettra en place quand tes premiers sprites seront prêts.

## Le boss : l'Antre du Geôlier
- Arène `niveaux/arene.tmj` : 40 × 12 tuiles (2 écrans), un mur de chaque côté, 2 plates-formes refuges.
- Provisoire : elle s'ouvre après le niveau 1 (bouton « Affronter le Geôlier » en fin de niveau, ou la carte Boss de la sélection). Quand le niveau 3 existera, on la branchera après lui.
- Sprites : `assets/boss/` (source Python dans `assets/boss/source/`). Après une retouche de `boss.py`, lance `python3 generer_js.py ../../../src/art/boss-sprites.js` depuis `assets/boss/source/`.

## Polish (énergie, boutons, dégâts)
- **Jauge d'énergie** (HUD, à côté des cœurs) : 3 charges, le dash en coûte 1, une charge revient chaque seconde (0,5 s avec « Pas de l'éclair »). Toujours 1 seul dash en l'air par saut. Jauge vide = elle tremble en rouge. Chiffres : `ENERGIE_*` et `DASH_ENTRE_DEUX` dans `src/reglages.js`.
- **Boutons tactiles** : Pause (ou Commandes) > « Boutons tactiles ». Taille des boutons, écart, taille du joystick, marge des bords, opacité. Aperçu en direct, réglage gardé dans le navigateur.
- **Kairo touché** : image pixel art « touché » (13e image de `assets/kairo/kairo_sheet_48.png`, tête `HEAD_TOUCHE` dans `assets/kairo/source/kairo.py`), flash blanc puis teinte rouge, puis le clignotement habituel. Durées : `TOUCHE_DUREE`, `TOUCHE_FLASH`.

## Niveaux 2 à 11 (un monde par niveau)
- Ordre : 1 Forêt → boss Geôlier, 2 Îles Célestes → boss Griffon d'Orage, 3 Marais des Brumes, 4 Mines de Cristal, 5 Temple des Sables, 6 Bois des Lueurs, 7 Cité Engloutie, 8 Pics Gelés, 9 Nécropole Hantée, 10 Cœur du Volcan, 11 Tour de l'Horloger. Liste et enchaînement : `COA.NIVEAUX` dans `src/reglages.js` (champ `suite` = où mène le portail). Chaque niveau s'ouvre quand le précédent est fini.
- Mécaniques (réglages `COA.R.MECA`) : courants d'air/d'eau, nuages et dalles fragiles, plates-formes mobiles, champignons rebondissants, dalles spectrales, nénuphars qui coulent, sable mouvant, glace, geysers, objets qui tombent du plafond. Code : `src/scenes/mecaniques.js`.
- Ennemis propres à chaque monde (31 types) : `src/scenes/ennemis.js` ; boss du niveau 2 : `src/scenes/boss-griffon.js` (réglages `COA.R.GRIFFON`).
- Visuels (tuiles, fonds, ennemis) générés en Python dans `assets/mondes/source/` : `python3 generer_js.py ../../../src/art/mondes` ; planches dans `assets/bestiaire/`.
- Cartes : générées par `python3 niveaux.py ../../../niveaux` (vérifie que tout est atteignable), puis modifiables dans Tiled (`niveaux/niveauN.tmj`, export « JavaScript map files »). Attention : relancer le générateur écrase les retouches faites dans Tiled.

## Boss des niveaux 3 à 11
- Un moteur commun : `src/scenes/boss-mondes.js`. Chaque boss a sa fiche dans `COA.BOSS_MONDES` (PV, attaques par phase, attaque après laquelle il est épuisé et vulnérable, conseils de la carte d'annonce).
- Arènes `niveaux/arene3` à `arene11` (générées par `niveaux.py`, avec la mécanique du monde). Le portail de chaque niveau mène à son arène.
- Sprites : `assets/mondes/source/boss_mondes.py` (planche : `assets/bestiaire/planche_boss_3-11.png`).

## Économie et tenues
- Améliorations (boutique « Évolution de Kairo ») : `COA.AMELIORATIONS` dans `src/reglages.js` (prix par palier). Un premier passage des 11 niveaux rapporte environ 3 500 éclats ; tout acheter en coûte 3 430.
- Tenues (cosmétiques) : `COA.TENUES` dans `src/reglages.js` (prix, ou boss qui l'offre, couleurs remplacées, couleur d'aura). Recoloration de la feuille de Kairo au chargement : `src/art/tenues.js`.
- Les PV des boss 3 à 11 montent de 40 à 90 (`COA.BOSS_MONDES`) et les ennemis gagnent 1 PV tous les 3 niveaux, pour suivre la Lame foudroyante.

## Confort et rejouabilité (19/12)
- **Plein écran iPhone** : Safari > Partager > « Sur l'écran d'accueil » (manifest.webmanifest + icones/). Attention : l'app de l'écran d'accueil a sa propre sauvegarde, séparée de Safari.
- **Difficulté** (Facile / Normal / Difficile) sur la carte du monde : `COA.R.DIFFICULTES` dans src/reglages.js.
- **Carte du monde** (sélection de niveau), **barre de progression** en haut de l'écran, **numéro de version** (`COA.VERSION`).
- **Boss** : une partie quittée en plein combat reprend à la dernière phase atteinte.
- **Récompenses** : prime de `PRIME_RUNES` éclats quand toutes les runes d'un niveau sont trouvées, tenue « Gardien des runes » avec toutes les runes du jeu ; rejouer un niveau déjà fini rapporte `REJOUER_GAIN` (50 %) sauf nouveau record.
- **Donner mon avis** : mettre le lien du formulaire dans `COA.AVIS_URL` (src/reglages.js). Vide = les infos sont copiées dans le presse-papier.
- **Musique** : src/musique.js, un thème généré par monde + un thème de boss (volume `COA.R_MUSIQUE.VOLUME`). Bruitages de boss (cri, impact, défaite) dans src/sons.js.

## Bêta 0.7 (19/12) : journal, confort, contenu
- **Journal des morts** (src/extras.js) : chaque mort est notée (niveau, colonne, %, cause, phase de boss, difficulté). Écran depuis le titre ou la pause, bouton « Copier pour Claude ». Stocké à part (clé `coa-journal-v1`), 400 entrées max.
- **Réglages** (ancien écran « Boutons tactiles ») : caméra Normale / Proche / Très proche (hors boss), « Réduire secousses et flashs », bouton « Déplacer les boutons » (glisser au doigt chaque bouton et la zone du joystick).
- **Médailles de temps** : seuils calculés dans `COA.tempsOr` (src/sauvegarde.js), réglages `MEDAILLE_*` dans src/reglages.js. Ce sont des estimations : à ajuster avec les vrais temps.
- **Autels cachés** : un par niveau, posé automatiquement dans le dernier passage secret (ou objet Tiled `autel` pour le placer à la main). 3 fragments = 1 palier gratuit dans l'Évolution de Kairo.
- **Ruée des boss** : ouverte quand les 11 boss sont vaincus (bouton sur la carte du monde). Vie conservée d'un boss à l'autre (+1 cœur), une mort = on recommence. 1re victoire : +300 éclats et tenue « Champion de la Ruée ».
- **Fond de la forêt en pixel art** : assets/foret-fond/source/fond_foret.py génère src/art/foret-fond.js.
- **Sauvegarde exportable** (0.7.1) : écran « Sauvegarde » depuis le titre. Code texte `COA1-<somme>-<base64 du JSON>` à copier, partager ou coller ; le chargement demande une confirmation et vérifie la somme de contrôle.

## Passages signature (bêta 0.8)
Un moment fort par monde, vers 55 % du niveau (zone Tiled `signature`, propriété `genre`) : logique dans src/scenes/signatures.js, réglages `COA.R.SIG`.
- 1 Forêt : La Ronce géante (poursuite) · 2 Îles : La Tempête (rafales + foudre) · 3 Marais : Le Brouillard (obscurité + lumières) · 4 Mines : Le Ver de Cristal (poursuite) · 5 Temple : Le Puits de sable (montée) · 6 Lueurs : La Nuit des Lueurs (obscurité) · 7 Cité : La Marée montante (montée) · 8 Pics : L'Avalanche (poursuite) · 9 Nécropole : La Brume des âmes (poursuite) · 10 Volcan : La Lave qui monte (montée) · 11 Horloger : La Course des aiguilles (compte à rebours).
- Niveaux 2 à 11 : générés par niveaux.py (le passage a sa propre graine : le reste du niveau est identique, simplement décalé de 72 colonnes). Niveau 1 : passage inséré une seule fois par signature_niveau1.py (colonne 310).
- 1re réussite d'un passage : +25 éclats. Mort ou chute : le passage recommence depuis le point de sauvegarde juste avant.

## Mécaniques complètes des boss (bêta 0.9)
Fichier `src/scenes/boss-mecaniques.js` (chiffres dans `COA.R.BOSS_MECA`). Chaque boss 3 à 11 garde son moteur commun et gagne une mécanique d'arène, surtout à partir de la phase 2 :
- Reine Crapaude : ses sauts font déborder la vase (Kairo ralenti au sol) ; sa langue est visible quand elle aspire.
- Ver de Cristal : plante des cristaux tranchants quand il jaillit (cassables à l'épée, 2 éclats chacun).
- Pharaon-Scarabée : les sables mouvants s'étendent à chaque phase ; rester 1,6 s dedans = enlisé (1 cœur).
- Mère-Champignon : l'arène devient noire ; le boss, les spores, ses enfants et les champignons rebondis éclairent.
- Léviathan : courants qui poussent vers le mur le plus proche (annoncés par des bulles).
- Yéti : une boule de neige dévale après chaque choc contre un mur ; si elle le touche quand il est étourdi, 3 dégâts.
- Roi Spectral : copies fantômes à chaque téléportation (le vrai a une ombre) ; frapper une copie libère une âme.
- Seigneur de Magma : nouvelle attaque « lave » (la lave monte, il tire des boules de feu sur Kairo réfugié en hauteur).
- Horloger : nouvelle attaque « ralenti » (Kairo vit au ralenti pendant ~3 s ; le dash y échappe).
La carte d'annonce de chaque boss gagne un 4e conseil qui explique sa mécanique.

## Capacités des boss et reliques (bêta 0.10)
Fichier `src/scenes/capacites.js` (chiffres dans `COA.R.CAPA`, liste dans `COA.CAPACITES`). Chaque boss vaincu donne une capacité (annoncée sur l'écran de victoire) :
- Geôlier : Dash brise-cristal · Griffon : Plané (après le double saut, SAUT maintenu) · Reine Crapaude : Pattes de crapaud (glissade et rebond sur les murs) · Roi Spectral : Pas spectral (le dash traverse les barrières spectrales). Ces quatre-là ouvrent les salles de relique.
- Atouts : Ver de Cristal = Flair du mineur (passages secrets qui scintillent), Pharaon = Pas du désert, Mère-Champignon = Lueur, Léviathan = Nageur, Yéti = Crampons, Magma = Peau de braise (les geysers propulsent), Horloger = Sablier (+8 s aux passages chronométrés).
Salle de relique : 30 colonnes insérées au début de chaque niveau (générateur `niveaux.py`, clé `relique=` ; niveau 1 : `relique_niveau1.py`, déjà appliqué, ne pas relancer). Types : `cristal` / `spectre` (chambre suspendue fermée par une barrière), `griffes` (cheminée), `plane` (îlot lointain). Relique = +100 éclats la 1re fois (PG.reliques). Le reste des niveaux est identique, décalé de 30 colonnes.
Niveaux : 1 plané, 2 cristal, 3 griffes, 4 spectre, 5 plané, 6 griffes, 7 spectre, 8 plané, 9 griffes, 10 spectre, 11 plané.

## Histoire et musiques à brancher (bêta 0.11)
Tout se remplit dans `src/histoire.js`, sans toucher au reste du code :
- `COA.SCENES` : bulles de dialogue montrées une fois (bouton « Passer ») : `intro`, `<niveau>:avant`, `<niveau>:apres`, `<arène>:avant` (avant la carte du boss), `<arène>:apres`.
- `COA.PISTES` : un fichier par monde (`foret`…) ou par boss (`arene`, `arene2`… ou `boss`), dans le dossier `musique/`. Sans fichier, la musique générée par code continue. Sur iPhone, le volume se règle dans le fichier lui-même.
Moteur : `src/scenes/histoire-moteur.js`. Les deux tables sont vides : le jeu se comporte comme avant.

## Grosse passe d'amélioration (bêta 0.12)
Tout ce qui ne dépend pas du futur scénario :
- **Tests automatiques** : `npm install` une fois, puis `npm test` (9 tests, ~3 min, `npm test -- boss` pour un seul). Lancés aussi par GitHub à chaque PR (`.github/workflows/tests.yml`).
- **Mode hors ligne** (`sw.js`) : une fois le jeu ouvert en ligne, il se relance sans réseau. Changer `CACHE` dans `sw.js` n'est pas nécessaire (le réseau passe toujours en premier).
- **Volumes séparés** musique / effets (Réglages). Sur iPhone, Safari ignore le volume des fichiers audio : pour les futures pistes de `musique/`, seul « Coupée » s'applique ; la musique générée par code suit bien le réglage.
- **Écran Progression** (titre) : % du jeu, médailles, runes, autels, passages, reliques par niveau, capacités.
- **Formulaire d'avis intégré** (titre, pause, victoire) : 5 questions + 2 champs, envoyé par le menu Partager de l'iPhone (ou copié). Si `COA.AVIS_URL` est rempli, c'est l'ancien formulaire en ligne qui s'ouvre.
- **Mémoire** : les décors des niveaux quittés sont libérés et le terrain est dessiné à l'échelle 1 (même rendu) : 1,6 Go → 0,2 Go après 30 changements de niveau (risque de plantage de Safari sur iPhone en longue partie).
- **App iPhone** : préparée, pas lancée : voir `APP-IPHONE.md`.
- **Adapter le jeu au scénario** : voir `ADAPTER-AU-SCENARIO.md` (où changer chaque texte, nom, niveau, visuel).
- **Carte du monde** (`src/carte-monde.js`, réglages `COA.R_CARTE`) : panorama de côté, un tronçon par monde (son ciel, son fond, ses tuiles), un portail par niveau, une tour par boss (le boss attend devant tant qu'il n'est pas vaincu). Kairo marche d'étape en étape : toucher une étape ouverte = il y va ; la toucher encore = jouer. ← → / Entrée au clavier. Glisser = regarder. Les mondes fermés sont dans la brume. En sortant d'un niveau, Kairo repart de ce niveau vers l'étape suivante.
