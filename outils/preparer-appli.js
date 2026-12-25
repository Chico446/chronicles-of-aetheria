/* Prépare la mise à jour de l'appli unique (épisodes + jeu) dans appli-dist/.
   - appli/ : accueil, lecteur, liste des chapitres (les vidéos et les images des épisodes restent dans l'appli publiée) ;
   - jeu/   : copie du jeu, limitée aux fichiers que index.html charge, sans mode hors ligne, avec pont.js.
   Lancer : npm run appli */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), DEST = path.join(RACINE, 'appli-dist');
const PONT = '<script src="../pont.js"></script>', MAIN = '<script src="src/main.js"></script>';
fs.rmSync(DEST, { recursive: true, force: true });
fs.cpSync(path.join(RACINE, 'appli'), DEST, { recursive: true, filter: f => !f.endsWith('.md') });
let html = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
html = html.split('\n').filter(l => !/serviceWorker|rel="manifest"/.test(l)).join('\n');
if (html.split(MAIN).length !== 2) throw new Error('index.html : ligne de src/main.js introuvable, pont.js non branché');
html = html.replace(MAIN, MAIN + '\n' + PONT);
const fichiers = [...html.matchAll(/(?:src|href)="((?:src|lib|niveaux|icones)\/[^"]+)"/g)].map(m => m[1]);
for (const f of [...new Set(fichiers), 'lib/PHASER-LICENSE.md']) {
  const d = path.join(DEST, 'jeu', f); fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.copyFileSync(path.join(RACINE, f), d);
}
fs.writeFileSync(path.join(DEST, 'jeu', 'index.html'), html);
console.log('appli-dist/ prêt : jeu/ = ' + (new Set(fichiers).size + 2) + ' fichiers');
