/* Foulards de Kaïren (cosmétiques) : recoloration de la feuille de sprites (src/art/kairen-sprites.js)
   selon COA.TENUES (src/reglages.js). Seules les 3 couleurs du foulard (R, r, Q) changent. Chaque tenue devient une image, une seule fois,
   au chargement : COA.TENUES_IMG[id] = { img, apercu (dataURL de l'image de repos) }. */
(function () {
  // Couleurs d'origine du foulard (assets/kairen/source/kairen.py, recopiées dans la feuille générée)
  const BASE = (COA.KAIRO_SPRITES && COA.KAIRO_SPRITES.FOULARD) || {};
  COA.TENUES_IMG = {};
  const cle = c => (c[0] << 16) | (c[1] << 8) | c[2];

  function recolorer(src, pal) {
    const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
    const cx = cv.getContext('2d'); cx.drawImage(src, 0, 0);
    const table = new Map();
    for (const [l, c] of Object.entries(pal)) if (BASE[l]) table.set(cle(BASE[l]), c);
    if (table.size) {
      const d = cx.getImageData(0, 0, cv.width, cv.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        if (!a[i + 3]) continue;
        const n = table.get((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]);
        if (n) { a[i] = n[0]; a[i + 1] = n[1]; a[i + 2] = n[2]; }
      }
      cx.putImageData(d, 0, 0);
    }
    return cv;
  }

  COA.preparerTenues = function (fini) {
    const S = COA.KAIRO_SPRITES; if (!S || COA._tenuesEnCours) return;
    COA._tenuesEnCours = true;
    const src = new Image();
    src.onload = () => {
      let reste = COA.TENUES.length;
      for (const t of COA.TENUES) {
        const cv = recolorer(src, t.pal), img = new Image();
        const ap = document.createElement('canvas'); ap.width = S.taille; ap.height = S.taille;
        ap.getContext('2d').drawImage(cv, 0, 0, S.taille, S.taille, 0, 0, S.taille, S.taille);
        img.onload = () => { COA.TENUES_IMG[t.id] = { img, apercu: ap.toDataURL() }; if (--reste === 0 && fini) fini(); };
        img.src = cv.toDataURL();
      }
    };
    src.src = S.png;
  };

  // Clé de texture Phaser de la tenue portée (créée à la demande), ou null si pas encore prête
  COA.texKairo = function (scene) {
    const t = COA.tenueActive(), key = 'kairo-' + t.id, I = COA.TENUES_IMG[t.id], tex = scene.textures, S = COA.KAIRO_SPRITES;
    if (tex.exists(key)) return key;
    if (!I) { COA.preparerTenues(); return null; }
    tex.addSpriteSheet(key, I.img, { frameWidth: S.taille, frameHeight: S.taille });
    tex.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  };
  COA.couleurAura = () => COA.tenueActive().aura;
})();
