/* Prépare la mise à jour de l'appli unique (épisodes + jeu) dans appli-dist/.
   - appli/ : accueil, lecteur, liste des chapitres (les vidéos et les images des épisodes restent dans l'appli publiée) ;
   - jeu/   : copie du jeu, limitée aux fichiers que index.html charge, sans mode hors ligne, avec pont.js.
   Lancer : npm run appli */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), DEST = path.join(RACINE, 'appli-dist');
const PONT = /<script src="appli\/pont\.js"><\/script>.*/;
const lire = f => fs.readFileSync(f, 'utf8');
function remplacer(f, avant, apres) { const s = lire(f); if (s.split(avant).length !== 2) throw new Error(f + ' : introuvable : ' + avant); fs.writeFileSync(f, s.replace(avant, () => apres)); }
fs.rmSync(DEST, { recursive: true, force: true });
fs.cpSync(path.join(RACINE, 'appli'), DEST, { recursive: true, filter: f => !/\.(md|webmanifest)$/.test(f) });
remplacer(path.join(DEST, 'appli.js'), /'\.\.\/index\.html';.*/, "'jeu/index.html';");
remplacer(path.join(DEST, 'index.html'), /<!-- version web[\s\S]*fin version web -->\n/, '');
remplacer(path.join(DEST, 'index.html'), '../icones/icone-192.png', 'jeu/icones/icone-192.png');
let html = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
html = html.split('\n').filter(l => !/serviceWorker|rel="manifest"/.test(l)).join('\n');
if (!PONT.test(html)) throw new Error('index.html : pont.js non branché');
html = html.replace(PONT, '<script src="../pont.js"></script>');
const fichiers = [...html.matchAll(/(?:src|href)="((?:src|lib|niveaux|icones)\/[^"]+)"/g)].map(m => m[1]);
for (const f of [...new Set(fichiers), 'lib/PHASER-LICENSE.md']) {
  const d = path.join(DEST, 'jeu', f); fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.copyFileSync(path.join(RACINE, f), d);
}
fs.writeFileSync(path.join(DEST, 'jeu', 'index.html'), html);
console.log('appli-dist/ prêt : jeu/ = ' + (new Set(fichiers).size + 2) + ' fichiers');
