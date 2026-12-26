/* =====================================================================
   DÉCOR PROVISOIRE dessiné par code (Canvas 2D), transformé en textures
   Phaser une seule fois au chargement du niveau.
   Quand tu auras tes PNG, ce fichier sera remplacé par des images
   chargées avec this.load.image() / this.load.spritesheet().
   ===================================================================== */
(function () {
  const T = 32, RS = 2, h2 = COA.h2;
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---------- Tuiles ----------
  function drawSolid(g, at, tx, ty) {
    const vis = v => v === 1 || v === 4;
    const x = tx * T, y = ty * T, up = vis(at(tx, ty - 1)), dn = vis(at(tx, ty + 1)), lf = vis(at(tx - 1, ty)), rt = vis(at(tx + 1, ty));
    let d = 0; while (d < 4 && vis(at(tx, ty - d - 1))) d++;
    g.fillStyle = ['#2b2018', '#231a13', '#1b140f', '#150f0b', '#120d09'][d]; g.fillRect(x, y, T, T);
    for (let i = 0; i < 6; i++) { const r = h2(tx * 7 + i, ty * 13 + i), sx = x + 2 + h2(tx + i * 3, ty) * 27, sy = y + (up ? 9 : 2) + h2(tx, ty + i * 5) * (up ? 20 : 27); g.fillStyle = r < .55 ? 'rgba(0,0,0,.28)' : 'rgba(140,115,90,.13)'; g.fillRect(sx | 0, sy | 0, 2 + (r * 3 | 0), 2); }
    if (h2(tx, ty) > .72 && d > 0) { g.strokeStyle = 'rgba(70,52,34,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 4 + h2(ty, tx) * 20, y); g.quadraticCurveTo(x + 18, y + 14, x + 8 + h2(tx + 1, ty) * 16, y + T); g.stroke(); }
    if (!lf) { g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x, y, 3, T); }
    if (!rt) { g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x + T - 3, y, 3, T); }
    if (!dn) { g.fillStyle = '#0f0a07'; g.fillRect(x, y + T - 6, T, 6); g.strokeStyle = '#2f6b3c'; g.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const rx = x + 5 + i * 10 + h2(tx, i) * 4, l = 6 + h2(i, tx + ty) * 12; g.beginPath(); g.moveTo(rx, y + T); g.quadraticCurveTo(rx + 3, y + T + l * .5, rx - 1, y + T + l); g.stroke(); } }
    if (!up) {
      g.fillStyle = '#24502f'; g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 8; i++) g.lineTo(x + i * 4, y + 7 + h2(tx * 9 + i, ty) * 6); g.lineTo(x + T, y); g.closePath(); g.fill();
      g.fillStyle = '#3d8a4b'; g.fillRect(x, y, T, 4); g.fillStyle = '#69c972'; g.fillRect(x, y, T, 1.5);
      if (!lf) { g.fillStyle = '#3d8a4b'; g.beginPath(); g.arc(x + 2, y + 4, 4.5, 0, 7); g.fill(); }
      if (!rt) { g.fillStyle = '#3d8a4b'; g.beginPath(); g.arc(x + T - 2, y + 4, 4.5, 0, 7); g.fill(); }
    }
  }
  function drawPlat(g, at, tx, ty) {
    const x = tx * T, y = ty * T, l = at(tx - 1, ty) !== 2, r = at(tx + 1, ty) !== 2, x1 = x + (l ? 3 : 0), w = T - (l ? 3 : 0) - (r ? 3 : 0);
    g.fillStyle = '#24170e'; g.fillRect(x1, y + 9, w, 3);
    g.fillStyle = '#3d2818'; rr(g, x1, y + 1, w, 10, l || r ? 4 : 0); g.fill();
    g.fillStyle = '#5e3f26'; g.fillRect(x1 + 2, y + 2, w - 4, 2);
    if (l || r) { g.fillStyle = '#2c1c10'; g.beginPath(); g.arc(l ? x + 6 : x + T - 6, y + 6, 2.4, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#2f7a3f' : '#44a057'; g.beginPath(); g.ellipse(x + h2(tx, i) * T, y + 2 + h2(i, tx) * 5, 5, 2.6, h2(tx + i, i) * 3, 0, 7); g.fill(); }
    if (h2(tx, ty + 9) > .5) { g.strokeStyle = '#2f6b3c'; g.lineWidth = 1.2; const vx = x + 8 + h2(tx, 3) * 16, l2 = 10 + h2(tx, 4) * 16; g.beginPath(); g.moveTo(vx, y + 11); g.quadraticCurveTo(vx + 4, y + 11 + l2 / 2, vx, y + 11 + l2); g.stroke(); }
  }
  function drawSpike(g, tx, ty) {
    const x = tx * T, y = ty * T + T;
    g.fillStyle = '#1a0e1c'; g.fillRect(x, y - 7, T, 7);
    for (let i = 0; i < 5; i++) { const bx = x + 3 + i * 6.5 + h2(tx, i) * 2, hh = 13 + h2(tx, i + 9) * 9; g.fillStyle = '#2e1733'; g.beginPath(); g.moveTo(bx - 3.5, y - 5); g.lineTo(bx, y - hh); g.lineTo(bx + 3.5, y - 5); g.fill(); g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(bx - 1.2, y - hh + 5); g.lineTo(bx, y - hh); g.lineTo(bx + 1.2, y - hh + 5); g.fill(); }
    g.strokeStyle = '#3b1f3f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 4); g.bezierCurveTo(x + 10, y - 12, x + 20, y, x + T, y - 6); g.stroke();
  }
  function drawDecor(g, tx, ty) {
    const x = tx * T, y = (ty + 1) * T, r = h2(tx * 3, ty * 5);
    g.strokeStyle = '#4fae5c'; g.lineWidth = 1.2;
    const n = 2 + (r * 5 | 0);
    for (let i = 0; i < n; i++) { const bx = x + h2(tx, i) * T, hh = 4 + h2(i, tx) * 9; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + 2, y - hh * .6, bx + (h2(tx + i, ty) - .5) * 7, y - hh); g.stroke(); }
    if (r > .9) { const mx = x + 8 + h2(tx, 7) * 16; g.fillStyle = '#cfe9e6'; g.fillRect(mx - 1, y - 7, 2.2, 7); const gr = g.createRadialGradient(mx, y - 8, 0, mx, y - 8, 12); gr.addColorStop(0, 'rgba(79,209,255,.45)'); gr.addColorStop(1, 'rgba(79,209,255,0)'); g.fillStyle = gr; g.fillRect(mx - 12, y - 20, 24, 24); g.fillStyle = '#62e0ff'; g.beginPath(); g.arc(mx, y - 7, 4, Math.PI, 0); g.fill(); }
    else if (r > .78) { const fx = x + 6 + h2(tx, 8) * 20; g.strokeStyle = '#4fae5c'; g.beginPath(); g.moveTo(fx, y); g.lineTo(fx, y - 8); g.stroke(); g.fillStyle = r > .84 ? '#b48cff' : '#e8e2ff'; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(fx + Math.cos(a * 1.26) * 2.4, y - 9 + Math.sin(a * 1.26) * 2.4, 1.6, 0, 7); g.fill(); } g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(fx, y - 9, 1.3, 0, 7); g.fill(); }
  }

  // ---------- Tuiles pixel art (src/art/ennemis-decor-sprites.js) ----------
  // Autotile : terre (4 variantes) + couches posées selon les voisins (herbe, bords, dessous, racines).
  const SOMBRE = [0, 70, 120, 155, 175];
  function eauLisse(g, tx, ty) {
    const x = tx * T, y = ty * T;
    g.fillStyle = '#2e7186'; g.fillRect(x, y + 21, T, T - 21);
    g.fillStyle = '#8cc8d4'; g.fillRect(x, y + 21, T, 1);
    g.fillStyle = 'rgba(248,214,168,.35)'; g.fillRect(x, y + 22, T, 2);      // reflet du ciel du matin
    g.fillStyle = 'rgba(255,255,255,.12)'; if ((tx % 5) === 1) g.fillRect(x + 6, y + 27, 14, 1);
  }
  function tuile(g, img, i, tx, ty) { g.drawImage(img, (i % 8) * T, (i / 8 | 0) * T, T, T, tx * T, ty * T, T, T); }
  function pxSolid(g, img, at, tx, ty, fausse) {
    const vis = v => v === 1 || v === 4;
    const up = vis(at(tx, ty - 1)), dn = vis(at(tx, ty + 1)), lf = vis(at(tx - 1, ty)), rt = vis(at(tx + 1, ty));
    let d = 0; while (d < 4 && vis(at(tx, ty - d - 1))) d++;
    tuile(g, img, h2(tx, ty) * 4 | 0, tx, ty);
    if (d) { const a0 = SOMBRE[d - 1], a1 = SOMBRE[d]; for (let b = 0; b < 8; b++) { g.fillStyle = 'rgba(8,6,10,' + ((a0 + (a1 - a0) * (b + 1) / 8) / 255).toFixed(3) + ')'; g.fillRect(tx * T, ty * T + b * 4, T, 4); } }
    if (!lf) tuile(g, img, 8, tx, ty);
    if (!rt) tuile(g, img, 9, tx, ty);
    if (!dn) { tuile(g, img, 10, tx, ty); if (at(tx, ty + 1) === 0) tuile(g, img, 11, tx, ty + 1); }
    if (!up) tuile(g, img, [4, 5, 6, 7][(lf ? 0 : 1) + (rt ? 0 : 2)], tx, ty);
    if (fausse) { g.globalAlpha = 0.45; tuile(g, img, 21, tx, ty); g.globalAlpha = 1; }
  }
  function pxPlat(g, img, at, tx, ty) { const l = at(tx - 1, ty) !== 2, r = at(tx + 1, ty) !== 2; tuile(g, img, l && r ? 15 : l ? 12 : r ? 14 : 13, tx, ty); }
  function pxDecor(g, img, tx, ty) { const r = h2(tx * 3, (ty + 1) * 5); if (r > .86) tuile(g, img, 19, tx, ty); else if (r > .7) tuile(g, img, 20, tx, ty); else if (r > .35) tuile(g, img, 18, tx, ty); }
  // Image des tuiles si elle est chargée (sinon : ancien décor dessiné par code)
  function imgTuiles(scene) { const k = scene.cleTuiles || 'px-tuiles'; return scene.textures.exists(k) ? scene.textures.get(k).getSourceImage() : null; }
  const net = (scene, key) => scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);

  /* Dessine tout le terrain du niveau en « tranches » de 640 px de large.
     Renvoie la liste des tranches à poser dans la scène. */
  COA.construireTerrain = function (scene, niv) {
    const CH = 640, MAPW = niv.COLS * T, MAPH = niv.ROWS * T, NCH = Math.ceil(MAPW / CH), at = niv.at, out = [];
    // Tuiles en pixel art (32 px, filtre NEAREST) : échelle 1 suffit, même rendu, 4× moins de mémoire.
    // Le décor dessiné par code (secours) garde l'échelle 2 pour rester net.
    const rs = imgTuiles(scene) ? 1 : RS;
    // Bout du ponton (E01) : « la mer est anormalement lisse » (script séq. 1) : eau miroir sans vaguelettes sous le ponton
    const infoN = (COA.infoNiveau && COA.infoNiveau(niv.cle)) || {}, lisse = tx => !!infoN.finPonton && tx >= niv.COLS - 24;
    for (let i = 0; i < NCH; i++) {
      const key = 'terrain-' + niv.cle + '-' + i;
      if (!scene.textures.exists(key)) {
        const c = toile(CH * rs, MAPH * rs), g = c.getContext('2d'), img = imgTuiles(scene);
        g.setTransform(rs, 0, 0, rs, -i * CH * rs, 0);
        const a = Math.floor(i * CH / T) - 1, b = Math.ceil((i + 1) * CH / T) + 1;
        if (img) {
          g.imageSmoothingEnabled = false;
          for (let tx = a; tx <= b; tx++) { if (tx < 0 || tx >= niv.COLS) continue; for (let ty = 0; ty < niv.ROWS; ty++) { const v = niv.grid[ty * niv.COLS + tx]; if (v === 1) pxSolid(g, img, at, tx, ty); else if (v === 2) pxPlat(g, img, at, tx, ty); else if (v === 3) { if (lisse(tx)) eauLisse(g, tx, ty); else tuile(g, img, 16 + (h2(tx, ty) > .5), tx, ty); } } }
          for (let tx = a; tx <= b; tx++) { if (tx < 0 || tx >= niv.COLS) continue; for (let ty = 1; ty < niv.ROWS; ty++) { if (niv.grid[ty * niv.COLS + tx] === 1 && at(tx, ty - 1) === 0) pxDecor(g, img, tx, ty - 1); } }
          scene.textures.addCanvas(key, c); net(scene, key);
          out.push({ key, x: i * CH, w: CH, h: MAPH }); continue;
        }
        for (let tx = a; tx <= b; tx++) { if (tx < 0 || tx >= niv.COLS) continue; for (let ty = 0; ty < niv.ROWS; ty++) { const v = niv.grid[ty * niv.COLS + tx]; if (v === 1) drawSolid(g, at, tx, ty); else if (v === 2) drawPlat(g, at, tx, ty); else if (v === 3) drawSpike(g, tx, ty); } }
        for (let tx = a; tx <= b; tx++) { if (tx < 0 || tx >= niv.COLS) continue; for (let ty = 1; ty < niv.ROWS; ty++) { if (niv.grid[ty * niv.COLS + tx] === 1 && at(tx, ty - 1) === 0) drawDecor(g, tx, ty - 1); } }
        scene.textures.addCanvas(key, c);
      }
      out.push({ key, x: i * CH, w: CH, h: MAPH });
    }
    return out;
  };

  /* Libère les images de terrain des niveaux qui ne servent plus (on garde le niveau
     en cours et le précédent, pour l'aller-retour niveau ↔ boss). Sans ça, chaque niveau
     visité restait en mémoire (plus d'1 Go après une trentaine de changements). */
  COA.libererTerrains = function (scene, garder) {
    for (const k of Object.keys(scene.textures.list)) {
      const m = /^(terrain|fauxmur)-(.+?)-\d+$/.exec(k);
      if (m && !garder.includes(m[2])) scene.textures.remove(k);
    }
  };

  /* Faux murs (passages secrets) : dessinés à part pour pouvoir s'effacer */
  COA.construireFauxMur = function (scene, niv) {
    let x1 = 1e9, x2 = -1, y1 = 1e9, y2 = -1;
    for (let ty = 0; ty < niv.ROWS; ty++) for (let tx = 0; tx < niv.COLS; tx++) if (niv.grid[ty * niv.COLS + tx] === 4) { x1 = Math.min(x1, tx); x2 = Math.max(x2, tx); y1 = Math.min(y1, ty); y2 = Math.max(y2, ty); }
    if (x2 < 0) return null;
    const B = { x: x1 * T, y: y1 * T, w: (x2 - x1 + 1) * T, h: (y2 - y1 + 1) * T, key: 'fauxmur-' + niv.cle };
    if (!scene.textures.exists(B.key)) {
      const c = toile(B.w * RS, B.h * RS), g = c.getContext('2d');
      g.setTransform(RS, 0, 0, RS, -B.x * RS, -B.y * RS);
      for (let ty = y1; ty <= y2; ty++) for (let tx = x1; tx <= x2; tx++) if (niv.grid[ty * niv.COLS + tx] === 4) drawSolid(g, niv.at, tx, ty);
      g.strokeStyle = 'rgba(170,220,235,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(B.x + 8, B.y + 10); g.lineTo(B.x + 16, B.y + 30); g.lineTo(B.x + 11, B.y + 52); g.lineTo(B.x + 20, B.y + 80); g.stroke();
      scene.textures.addCanvas(B.key, c);
    }
    return B;
  };


  /* Chapitre 1 : cachettes dessinées comme des objets du port (pas de cyan) ; le joueur les traverse.
     'caisses' (niveau 1) : caisses de bois, une étoile blanche à la craie, contre le poteau.
     'barque' (niveau 2) : barque retournée, une chaîne brisée enroulée autour du poteau. */
  COA.dessinerSecretChapitre1 = function (g, B, vis) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(B.x + x), Math.round(B.y + y), w, h); };
    const W = B.w, H = B.h, CONT = '#2a1a10';
    if (vis === 'caisses') {
      const caisse = (x, y, w, h, c1, c2) => {
        R(x, y, w, h, CONT); R(x + 2, y + 2, w - 4, h - 4, c1);
        for (let k = y + 2 + 7; k < y + h - 3; k += 8) R(x + 2, k, w - 4, 1, c2);           // planches
        R(x + 2, y + 2, 3, h - 4, c2); R(x + w - 5, y + 2, 3, h - 4, c2);                     // montants
        R(x + 2, y + 2, w - 4, 2, 'rgba(255,230,190,.25)');
      };
      caisse(2, H - 32, 52, 32, '#8a5d36', '#5e3d22'); caisse(54, H - 32, 52, 32, '#7d5532', '#553820');
      caisse(106, H - 32, W - 108, 32, '#8a5d36', '#5e3d22'); caisse(30, H - 64, 54, 32, '#94673e', '#61412a');
      caisse(84, H - 60, 44, 28, '#7d5532', '#553820');
      // étoile à la craie (5 branches, trait blanc un peu irrégulier) sur la caisse du haut
      const cx = B.x + 57, cy = B.y + H - 48, r1 = 9, r2 = 3.6;
      g.strokeStyle = 'rgba(244,240,228,.92)'; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.fillStyle = 'rgba(244,240,228,.25)'; g.fill();
    } else if (vis === 'barque') {
      // coque retournée : quille en haut, bordés horizontaux, posée sur le sable
      g.fillStyle = CONT; g.beginPath(); g.moveTo(B.x + 2, B.y + H); g.quadraticCurveTo(B.x + 6, B.y + 10, B.x + W / 2, B.y + 8);
      g.quadraticCurveTo(B.x + W - 6, B.y + 10, B.x + W - 2, B.y + H); g.closePath(); g.fill();
      g.fillStyle = '#6e4a2c'; g.beginPath(); g.moveTo(B.x + 5, B.y + H); g.quadraticCurveTo(B.x + 9, B.y + 13, B.x + W / 2, B.y + 11);
      g.quadraticCurveTo(B.x + W - 9, B.y + 13, B.x + W - 5, B.y + H); g.closePath(); g.fill();
      for (let k = 0; k < 5; k++) R(10 + k * 2, 20 + k * 9, W - 20 - k * 4, 1, '#4a3020');                   // bordés
      for (let k = 0; k < 4; k++) R(14 + k * 3, 24 + k * 9, W - 28 - k * 6, 1, 'rgba(255,220,170,.18)');
      R(W / 2 - 40, 7, 80, 3, '#3a2616'); R(W / 2 - 40, 7, 80, 1, '#8a6440');                                    // quille
      R(W / 2 - 12, 34, 9, 5, '#2a1a10'); R(W / 2 + 18, 46, 6, 4, '#2a1a10');                                    // trous dans la coque
      // chaîne brisée enroulée autour du poteau (à droite) ; un bout pend, cassé
      const maillon = (x, y, vert) => { g.strokeStyle = '#3c3a40'; g.lineWidth = 2; g.strokeRect(Math.round(B.x + x), Math.round(B.y + y), vert ? 4 : 7, vert ? 7 : 4); g.strokeStyle = '#8c8a92'; g.lineWidth = 1; g.beginPath(); g.moveTo(B.x + x + 1, B.y + y + 1); g.lineTo(B.x + x + (vert ? 3 : 6), B.y + y + 1); g.stroke(); };
      for (let k = 0; k < 4; k++) maillon(W - 14 + (k % 2) * 3, 10 + k * 7, k % 2 === 0);
      for (let k = 0; k < 3; k++) maillon(W - 30 - k * 8, 38 + k * 2, false);
      maillon(W - 56, 46, true);
    }
  };

  /* Plusieurs passages secrets : un groupe de faux murs voisins = une zone */
  COA.construireFauxMurs = function (scene, niv) {
    const vu = new Uint8Array(niv.COLS * niv.ROWS), zones = [];
    for (let i = 0; i < vu.length; i++) {
      if (niv.grid[i] !== 4 || vu[i]) continue;
      let x1 = 1e9, x2 = -1, y1 = 1e9, y2 = -1; const pile = [i]; vu[i] = 1;
      while (pile.length) {
        const j = pile.pop(), tx = j % niv.COLS, ty = (j / niv.COLS) | 0;
        x1 = Math.min(x1, tx); x2 = Math.max(x2, tx); y1 = Math.min(y1, ty); y2 = Math.max(y2, ty);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = tx + dx, ny = ty + dy, k = ny * niv.COLS + nx;
          if (nx >= 0 && nx < niv.COLS && ny >= 0 && ny < niv.ROWS && !vu[k] && niv.grid[k] === 4) { vu[k] = 1; pile.push(k); }
        }
      }
      const B = { x: x1 * T, y: y1 * T, w: (x2 - x1 + 1) * T, h: (y2 - y1 + 1) * T, tx1: x1, tx2: x2, ty1: y1, ty2: y2, key: 'fauxmur-' + niv.cle + '-' + zones.length };
      // 26/12, okba : les caisses / barques trahissaient la cachette -> faux murs dessinés comme le terrain (src/scenes/secrets.js)
      const vis = COA.R.SECRETS_OBJETS ? ((COA.infoNiveau && (COA.infoNiveau(niv.cle) || {}).secretVisuel) || null) : null;
      if (!scene.textures.exists(B.key)) {
        const c = toile(B.w * RS, B.h * RS), g = c.getContext('2d'), img = imgTuiles(scene);
        g.setTransform(RS, 0, 0, RS, -B.x * RS, -B.y * RS);
        if (vis && COA.dessinerSecretChapitre1) { COA.dessinerSecretChapitre1(g, B, vis); scene.textures.addCanvas(B.key, c); net(scene, B.key); }
        else if (img) {
          g.imageSmoothingEnabled = false;
          // seulement les cases du faux mur (les racines du dessous débordent, on les coupe)
          g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip();
          for (let ty = y1; ty <= y2; ty++) for (let tx = x1; tx <= x2; tx++) if (niv.grid[ty * niv.COLS + tx] === 4) pxSolid(g, img, niv.at, tx, ty, h2(tx, ty * 7) > .8);
          g.restore();
          scene.textures.addCanvas(B.key, c); net(scene, B.key);
        } else {
        for (let ty = y1; ty <= y2; ty++) for (let tx = x1; tx <= x2; tx++) if (niv.grid[ty * niv.COLS + tx] === 4) drawSolid(g, niv.at, tx, ty);
        g.strokeStyle = 'rgba(170,220,235,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(B.x + 8, B.y + 10); g.lineTo(B.x + 16, B.y + Math.min(30, B.h - 4)); g.lineTo(B.x + 11, B.y + Math.min(52, B.h - 4)); g.stroke();
        scene.textures.addCanvas(B.key, c);
        }
      }
      zones.push(B);
    }
    return zones;
  };

  // ---------- Fond (parallaxe) ----------
  const BW = 1600, H = 360;
  COA.LARGEUR_FOND = BW;
  function pn(x, s) { let v = 0;[1, 2, 3, 5, 8].forEach((k, i) => { v += Math.sin(x / BW * Math.PI * 2 * k + s * (i + 1) * 1.7) / (i + 1); }); return v; }
  function couche(scene, key, fn) { if (scene.textures.exists(key)) return; const c = toile(BW * RS, H * RS), g = c.getContext('2d'); g.scale(RS, RS); fn(g); scene.textures.addCanvas(key, c); }

  COA.construireFond = function (scene) {
    couche(scene, 'fond-collines', g => {
      g.fillStyle = '#0f2a37'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= BW; x += 8) g.lineTo(x, 175 + pn(x, 1) * 34); g.lineTo(BW, H); g.fill();
      const gr = g.createLinearGradient(0, 150, 0, 300); gr.addColorStop(0, 'rgba(120,200,220,.10)'); gr.addColorStop(1, 'rgba(120,200,220,0)'); g.fillStyle = gr; g.fillRect(0, 140, BW, 160);
    });
    couche(scene, 'fond-sapins', g => {
      g.fillStyle = '#0b2130';
      for (let i = 0; i < 70; i++) { const bx = i * BW / 70 + h2(i, 3) * 14, hh = 90 + h2(i, 4) * 90, w = 22 + h2(i, 5) * 16; for (const o of [-BW, 0, BW]) { const x = bx + o; for (let k = 0; k < 4; k++) { const yy = 300 - hh + k * hh / 4.2, ww = w * (0.45 + k * 0.22); g.beginPath(); g.moveTo(x, yy); g.lineTo(x - ww, yy + hh / 3); g.lineTo(x + ww, yy + hh / 3); g.fill(); } g.fillRect(x - 2, 290, 4, 30); } }
      g.fillRect(0, 300, BW, 60);
    });
    couche(scene, 'fond-troncs', g => {
      for (let i = 0; i < 9; i++) { const bx = i * BW / 9 + h2(i, 7) * 90, w = 18 + h2(i, 8) * 20; for (const o of [-BW, 0, BW]) { const x = bx + o; g.fillStyle = '#061219'; g.fillRect(x - w / 2, 0, w, H); g.beginPath(); g.moveTo(x - w / 2, H); g.quadraticCurveTo(x - w, H - 30, x - w * 1.6, H); g.moveTo(x + w / 2, H); g.quadraticCurveTo(x + w, H - 30, x + w * 1.6, H); g.fill(); g.strokeStyle = '#0c2a28'; g.lineWidth = 2; for (let v = 0; v < 3; v++) { const vx = x - w + h2(i, v) * w * 2, l = 60 + h2(v, i) * 120; g.beginPath(); g.moveTo(vx, 0); g.quadraticCurveTo(vx + 10, l / 2, vx - 4, l); g.stroke(); } g.fillStyle = '#08171f'; g.beginPath(); g.ellipse(x, 8, w * 2.6, 40, 0, 0, 7); g.fill(); } }
    });
  };

  // ---------- Textures utilitaires ----------
  COA.construireTexturesCommunes = function (scene) {
    if (!scene.textures.exists('halo')) {
      const c = toile(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); scene.textures.addCanvas('halo', c);
    }
    if (!scene.textures.exists('vignette')) {
      const W = 640, c = toile(W, H), g = c.getContext('2d'), gr = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 0.95);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,4,8,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      scene.textures.addCanvas('vignette', c);
    }
    if (!scene.textures.exists('fougere')) {
      // fougère du premier plan, dessinée autour du point (90, 90)
      const c = toile(180 * RS, 100 * RS), g = c.getContext('2d'); g.scale(RS, RS); g.translate(90, 92); g.fillStyle = '#02080b';
      for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36 + 0.15; g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(40, -14, 78, 0); g.quadraticCurveTo(40, 6, 0, 0); g.fill(); g.restore(); }
      scene.textures.addCanvas('fougere', c);
    }
    // Jeu de tuiles simple pour la couche Tiled (sert à la collision ; invisible tant que le décor est dessiné par code)
    if (!scene.textures.exists('tuiles-foret')) scene.textures.addCanvas('tuiles-foret', COA.dessinerJeuDeTuiles());
  };

  /* Jeu de tuiles 4 cases (sol, plateforme, ronces, faux mur), 32 px.
     Le même dessin est enregistré dans niveaux/foret-tuiles.png pour Tiled. */
  COA.dessinerJeuDeTuiles = function () {
    const c = toile(128, 32), g = c.getContext('2d');
    // sol
    g.fillStyle = '#2b2018'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#3d8a4b'; g.fillRect(0, 0, 32, 5); g.fillStyle = '#69c972'; g.fillRect(0, 0, 32, 1.5);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(6, 14, 4, 2); g.fillRect(20, 22, 5, 2);
    // plateforme
    g.fillStyle = '#3d2818'; rr(g, 34, 1, 28, 10, 4); g.fill(); g.fillStyle = '#5e3f26'; g.fillRect(36, 2, 24, 2); g.fillStyle = '#44a057'; g.fillRect(38, 1, 8, 2);
    // ronces
    g.fillStyle = '#1a0e1c'; g.fillRect(64, 25, 32, 7);
    for (let i = 0; i < 5; i++) { const bx = 67 + i * 6.5; g.fillStyle = '#2e1733'; g.beginPath(); g.moveTo(bx - 3.5, 27); g.lineTo(bx, 12); g.lineTo(bx + 3.5, 27); g.fill(); g.fillStyle = '#ff4d6d'; g.fillRect(bx - 1, 12, 2, 4); }
    // faux mur
    g.fillStyle = '#2b2018'; g.fillRect(96, 0, 32, 32); g.strokeStyle = 'rgba(170,220,235,.6)'; g.setLineDash([3, 3]); g.strokeRect(97.5, 1.5, 29, 29);
    return c;
  };
})();
