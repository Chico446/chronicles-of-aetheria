# Appli unique : épisodes + jeu

Copie de travail du code de l'appli (accueil, lecteur, liste des chapitres). La version en ligne fait foi : elle est partagée avec le projet vidéo.

- **Deux versions, un seul code** : la version web (GitHub Pages, `/appli/`, installable sur l'écran d'accueil) lit le jeu à la racine du dépôt ; `npm run appli` fabrique la version Claude, avec sa copie du jeu dans `jeu/`.
- **Pas dans le dépôt** (public) : les vidéos (`episode/`, `lancement/`) et les images de l'épisode, tant qu'okba n'a pas vérifié les droits des musiques et la mention des contenus IA. Elles restent dans l'appli Claude ; `.gitignore` les bloque.
- **Version web sans vidéo** (choix d'okba le 25/12) : `window.SANS_VIDEO` dans `index.html`. Elle passe directement aux niveaux et le jeu joue les scènes des actes. Pour remettre les vidéos : enlever cette ligne, ajouter les fichiers et vider le bloc de `.gitignore`.
- `contenu.js` : chapitres, étapes, secrets, foulards. Un test vérifie que la liste correspond à `COA.NIVEAUX`.
- `pont.js` : lien entre l'appli et le jeu. Il enveloppe `COA.sauver`, `COA.ui.show` et `COA.ui.ecranVictoire` : ne pas renommer ces fonctions.
- `images/` : vignettes des niveaux et foulards, pris dans le jeu (360 × 270).

## Mettre l'appli à jour
1. Relire les fichiers en ligne : s'ils ont changé, reporter ces changements ici.
2. `npm run appli` crée `appli-dist/` ; `npm test -- appli` vérifie l'ensemble.
3. Publier le contenu de `appli-dist/` par-dessus la version en ligne, sans retirer les autres fichiers (vidéos).
4. Changer le numéro de version affiché (écran d'ouverture, dans `index.html`) à chaque mise à jour, et publier `index.html` en dernier avec un délai « now » : les téléphones qui ont encore l'ancienne page ouverte se rechargent.
