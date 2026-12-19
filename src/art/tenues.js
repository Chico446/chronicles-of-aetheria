/* Tenues de Kairo : recoloration de la feuille de sprites (src/art/kairo-sprites.js)
   selon COA.TENUES (src/reglages.js). Chaque tenue devient une image, une seule fois,
   au chargement : COA.TENUES_IMG[id] = { img, apercu (dataURL de l'image de repos) }. */
(function () {
  // Palette d'origine (assets/kairo/source/kairo.py)
  const BASE = {
    H: [138, 51, 36], h: [92, 31, 26], L: [196, 96, 52], S: [242, 192, 138], s: [208, 143, 95],
    G: [30, 38, 58], g: [16, 21, 35], l: [90, 170, 245], Y: [79, 209, 255], y: [40, 150, 210],
    R: [43, 140, 255], r: [24, 90, 190], P: [26, 30, 44], p: [14, 16, 24], q: [70, 110, 170],
    B: [122, 74, 40], b: [74, 44, 26], M: [226, 234, 242], m: [142, 160, 178], O: [255, 214, 80], o: [184, 130, 40]
  };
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
