/* Copie le jeu dans www/ (dossier lu par Capacitor pour fabriquer l'app iPhone).
   Les sources de travail (assets/…/source, tests, outils) ne partent pas dans l'app.
   Lancer : npm run www */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), DEST = path.join(RACINE, 'www');
const A_COPIER = ['index.html', 'manifest.webmanifest', 'sw.js', 'src', 'lib', 'niveaux', 'icones', 'musique', 'appli/pont.js'];
const EXCLURE = /(^|[\\/])(source|__pycache__)([\\/]|$)|\.(py|md|tmj|tsx|psd|aseprite)$/i;
fs.rmSync(DEST, { recursive: true, force: true });
let n = 0, octets = 0;
function copier(rel) {
  const src = path.join(RACINE, rel);
  if (!fs.existsSync(src) || EXCLURE.test(rel)) return;
  const st = fs.statSync(src);
  if (st.isDirectory()) { for (const f of fs.readdirSync(src)) copier(path.join(rel, f)); return; }
  fs.mkdirSync(path.dirname(path.join(DEST, rel)), { recursive: true });
  fs.copyFileSync(src, path.join(DEST, rel)); n++; octets += st.size;
}
A_COPIER.forEach(copier);
console.log('www/ prêt : ' + n + ' fichiers, ' + (octets / 1048576).toFixed(1) + ' Mo');
