# Faire une vraie app iPhone (Capacitor) — préparé, pas lancé

Le jeu est prêt à être emballé en app iOS avec **Capacitor** (gratuit, open source, https://capacitorjs.com/docs/ios).
Rien n'est publié : ces étapes sont à faire sur le Mac quand tu le décideras.

## Ce qui est déjà prêt dans le dépôt
- `capacitor.config.json` : nom de l'app, identifiant `com.aetheria.chronicles` (à changer si tu veux ton propre domaine inversé, **avant** la 1re publication : il ne change plus ensuite), dossier `www`.
- `npm run www` : copie dans `www/` seulement ce que le jeu utilise (69 fichiers, ~4 Mo, sans les sources Python ni les tests).
- Le jeu marche sans serveur ni réseau (images intégrées) : il tourne tel quel dans l'app.

## Ce qu'il faut sur le Mac
- Xcode (App Store, gratuit) et Node.js (https://nodejs.org).
- Pour tester sur **ton** iPhone : un compte Apple gratuit suffit (l'app expire au bout de 7 jours, il faut la réinstaller depuis Xcode).
- Pour TestFlight (testeurs) et l'App Store : Apple Developer Program, 99 $/an.

## Étapes (une seule fois)
```
cd "Jeu Phaser"
npm install @capacitor/core @capacitor/cli @capacitor/ios
npm run www
npx cap add ios
npx cap open ios          # ouvre Xcode : choisir ton équipe (Signing), brancher l'iPhone, ▶
```
Ensuite, à chaque nouvelle version : `npm run ios` (recopie le jeu, synchronise et ouvre Xcode).

## À prévoir
- Icône et écran de lancement : les icônes de `icones/` serviront de base (Xcode demande une 1024×1024).
- Orientation : bloquer en paysage dans Xcode (General → Device Orientation).
- La sauvegarde de l'app est séparée de celle de Safari : utiliser l'écran Sauvegarde (code à copier) pour transférer sa progression.
