# Appli unique : épisodes + jeu

Copie de travail du code de l'appli (accueil, lecteur, liste des chapitres). La version en ligne fait foi : elle est partagée avec le projet vidéo.

- **Pas ici** : les vidéos (`episode/`, `lancement/`) et les images des épisodes. Elles restent dans l'appli publiée.
- `contenu.js` : chapitres, étapes, secrets, foulards. Un test vérifie que la liste correspond à `COA.NIVEAUX`.
- `pont.js` : lien entre l'appli et le jeu. Il enveloppe `COA.sauver`, `COA.ui.show` et `COA.ui.ecranVictoire` : ne pas renommer ces fonctions.
- `images/` : seulement les vignettes des niveaux, prises dans le jeu (360 × 270).

## Mettre l'appli à jour
1. Relire les fichiers en ligne : s'ils ont changé, reporter ces changements ici.
2. `npm run appli` crée `appli-dist/` ; `npm test -- appli` vérifie l'ensemble.
3. Publier le contenu de `appli-dist/` par-dessus la version en ligne, sans retirer les autres fichiers (vidéos).
