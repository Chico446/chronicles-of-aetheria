# Adapter le jeu au scénario du projet vidéo

Ce guide liste **où se trouve chaque chose à changer** quand le scénario de l'animation sera prêt.
Tout le reste (moteur, commandes, tests, sauvegarde, écrans, mode hors ligne) ne dépend pas de l'histoire.

Après chaque modification : `npm test` (8 tests automatiques, ~3 min). Ils vérifient que les 22 cartes
se chargent, qu'un niveau mène bien à son boss, que chaque boss marche, que les reliques s'ouvrent, etc.

## 1. Textes et dialogues (le plus simple, aucun code)

| Quoi | Où |
|---|---|
| Scènes de dialogue (intro, avant / après chaque niveau, avant / après chaque boss) | `src/histoire.js` → `COA.SCENES` (format expliqué en tête du fichier) |
| Musiques du projet vidéo | fichiers dans `musique/` + une ligne par monde ou boss dans `COA.PISTES` (`src/histoire.js`, voir `musique/LISEZMOI.md`) |
| Texte d'accueil de l'écran titre | `index.html`, section `sTitle` (« Kairo s'éveille… ») |
| Noms des niveaux et des arènes, nom affiché des boss | `src/reglages.js` → `COA.NIVEAUX` (`nom`, `arene`) |
| Phrase d'arrivée dans chaque niveau | `assets/mondes/source/niveaux.py` → `intro=` de chaque niveau (stockée dans la carte : régénérer, voir §3) |
| Noms des ennemis | `src/scenes/ennemis.js` (`nom:`) et `src/extras.js` (`NOMS`, ennemis du niveau 1) |
| Boss 3 à 11 : nom, conseil, astuce | `src/scenes/boss-mondes.js` → `COA.BOSS_MONDES` ; conseils ajoutés dans `src/scenes/boss-mecaniques.js` |
| Geôlier (boss 1) et Griffon (boss 2) | `src/scenes/boss.js`, `src/scenes/boss-griffon.js` + carte d'annonce `#sBoss` dans `index.html` |
| Capacités gagnées sur les boss (nom, description) | `src/scenes/capacites.js` → `COA.CAPACITES` |
| Nom des passages signature | `niveaux.py` → `sig=(type, "Nom")` |
| Tenues (noms) | `src/reglages.js` → `COA.TENUES` |
| Le héros « Kairo » | cité dans ~100 textes : chercher « Kairo » dans `src/` et `index.html` (le code interne n'a pas besoin de changer, seulement les textes visibles) |

## 2. Ordre et nombre des niveaux / mondes

- **Ordre** : l'ordre des lignes de `COA.NIVEAUX` (`src/reglages.js`) = l'ordre du jeu. Chaque niveau a `suite:` = l'arène qui suit.
- **Monde (décor + ennemis)** : `monde:` dans `COA.NIVEAUX` + `monde=` dans `niveaux.py`. Les 11 décors existent déjà : foret, iles, marais, mines, temple, lueurs, cite, givre, necropole, volcan, horloge. Changer l'ordre des mondes = déplacer des lignes, sans redessiner.
- **Capacité qui ouvre la relique d'un niveau** : `relique=` dans `niveaux.py`. Règle à garder : la capacité doit venir d'un boss **déjà battu** avant ce niveau (sinon la relique n'est jamais prenable). Le test « reliques » vérifie les 4 types.
- **Supprimer un niveau** : enlever sa ligne dans `COA.NIVEAUX` et son `<script>` dans `index.html`, puis corriger le `suite:` du niveau d'avant.
- **Ajouter un niveau** : une entrée dans `niveaux.py` (copier un niveau proche), régénérer, ajouter son `<script>` et sa ligne dans `COA.NIVEAUX`.

## 3. Régénérer les niveaux (après un changement dans `niveaux.py`)

```
cd assets/mondes/source
python3 niveaux.py ../../../niveaux             # tous les niveaux 2-11 et les arènes
python3 niveaux.py ../../../niveaux niveau5     # un seul niveau
```
Le script vérifie lui-même que chaque niveau se termine (`valider.py` : sauts possibles du départ au portail)
et change de graine tant que ce n'est pas le cas.
Attention : régénérer **écrase les retouches faites à la main dans Tiled**. Le niveau 1 n'est pas généré
(fait à la main dans Tiled : `niveaux/niveau1.tmj`) ; ne pas relancer `relique_niveau1.py` ni `signature_niveau1.py` (déjà appliqués).

## 4. Visuels (si le scénario change un personnage ou un monde)

| Quoi | Source | Puis |
|---|---|---|
| Kairo | `assets/kairo/source/kairo.py`, `anim.py` | `build.py` |
| Ennemis niveaux 3-11 | `assets/mondes/source/ennemis_bestiaire.py` | `generer_js.py` |
| Boss 3-11 | `assets/mondes/source/boss_mondes.py` | `generer_js.py` |
| Décors des mondes | `assets/mondes/source/mondes.py` | `generer_js.py` |
| Geôlier | `assets/boss/source/boss.py` | `generer_js.py` du même dossier |

Les images finales sont embarquées dans `src/art/` (le jeu marche donc en double-clic, sans serveur).

## 5. Checklist de la grosse mise à jour « scénario »

1. Écrire les scènes dans `COA.SCENES` et poser les musiques (aucun risque).
2. Renommer niveaux, boss, ennemis, capacités (§1).
3. Réordonner les mondes si le scénario l'impose (§2), régénérer (§3).
4. `npm test`, puis jouer le niveau 1 et un boss sur iPhone.
5. Changer `COA.VERSION` (`src/reglages.js`), mettre en ligne.
6. Pour une sauvegarde de joueur d'avant la refonte : si des clés de niveaux changent, la progression des testeurs sur ces niveaux est perdue (prévenir les testeurs ou garder les mêmes clés `niveauN` / `areneN`).
