/* =====================================================================
   PETITES CINÉMATIQUES DANS LES SCÈNES : une ligne { action: '<nom>' } de COA.SCENES
   joue l'animation (toile pixel art 320×180 au-dessus du jeu), puis la scène continue.
   Toucher l'écran passe l'animation.
   ===================================================================== */
(function () {
  const A = COA.ACTIONS_SCENE = COA.ACTIONS_SCENE || {};
  let img = null;
  function planche() { if (!img && COA.KAIRO_SPRITES) { img = new Image(); img.src = COA.KAIRO_SPRITES.png; } return img; }

  /* Fin de la séquence 1 (vidéo validée v16, 2:00-2:20) : port figé, mer miroir, silence ;
     corde nouée à la taille et à la bitte d'amarrage ; plongeon tête la première depuis le ponton. */
  A.plongeon = function (calque, fini) {
    const W = 320, H = 180, c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'cinema';
    calque.appendChild(c); const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const S = COA.KAIRO_SPRITES || { taille: 64, sansCloche: 13, repos: [0], saut: 6, chute: 7 }, im = planche();
    const MER = 132, PONT = 112, BITTE = 214, BORD = 236;
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const gouttes = []; let t0 = null, eclabousse = false, fin = false, raf = 0;
    function cadre(i, x, y, ang, flip) {   // image i de la rangée « sans cloche », pieds en (x, y)
      if (!im || !im.complete) { R(x - 6, y - 30, 12, 30, '#2b4a5e'); return; }
      const T = S.taille, n = S.sansCloche + i;
      g.save(); g.translate(Math.round(x), Math.round(y - 22)); g.rotate(ang || 0); if (flip) g.scale(-1, 1);
      g.drawImage(im, (n % 13) * T, Math.floor(n / 13) * T, T, T, -T / 2, -T + 22 + 2, T, T); g.restore();
    }
    function decor(t) {
      const ciel = g.createLinearGradient(0, 0, 0, MER); ciel.addColorStop(0, '#8ebacc'); ciel.addColorStop(1, '#f8d6a8');
      g.fillStyle = ciel; g.fillRect(0, 0, W, MER);
      R(40, 20, 18, 18, 'rgba(255,214,150,.85)');                                   // soleil du matin
      for (let i = 0; i < 6; i++) R(10 + i * 34, MER - 22 - (i % 3) * 6, 26, 22 + (i % 3) * 6, 'rgba(140,120,130,.35)');   // ville au loin
      R(0, MER, W, H - MER, '#2e7186'); R(0, MER, W, 1, '#cfe8ec');                   // mer lisse comme un miroir
      g.fillStyle = 'rgba(248,214,168,.28)'; g.fillRect(0, MER + 1, W, 6);
      for (let i = 0; i < 6; i++) R(10 + i * 34, MER + 8 + (i % 3) * 2, 26, 1, 'rgba(255,255,255,.10)');   // reflets immobiles
      // ponton : planches sur pilotis
      R(150, PONT, BORD - 150, 5, '#8a6440'); R(150, PONT + 5, BORD - 150, 2, '#5e3d22');
      for (let x = 156; x < BORD; x += 20) R(x, PONT + 7, 4, MER - PONT + 8, '#4e3420');
      // bitte d'amarrage et corde lovée
      R(BITTE - 4, PONT - 12, 9, 12, '#6e4a2c'); R(BITTE - 5, PONT - 13, 11, 3, '#8a6440');
      R(BITTE - 6, PONT - 7, 13, 2, '#c9a26a'); R(BITTE - 6, PONT - 4, 13, 2, '#b08850');
      // cercle dans l'eau après le plongeon
      if (eclabousse) { const r = Math.min(60, (t - 2.15) * 40); g.strokeStyle = 'rgba(220,240,245,' + Math.max(0, .7 - r / 90) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(BORD + 34, MER + 1, r, r / 6, 0, 0, 6.28); g.stroke(); }
    }
    function corde(x, y) { g.strokeStyle = '#d8b47a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(BITTE, PONT - 6); g.quadraticCurveTo((BITTE + x) / 2, Math.max(PONT, y) + 10, x, y); g.stroke(); }
    function image(now) {
      if (fin) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000;
      decor(t);
      if (t < 1.1) {                                   // debout au bout du ponton, la corde nouée à la taille
        const x = BORD - 10; corde(x, PONT - 22); cadre(S.repos[0], x, PONT, 0, false);
      } else if (t < 2.15) {                           // élan puis plongeon tête la première
        const u = (t - 1.1) / 1.05, x = BORD - 10 + u * 44, y = PONT - Math.sin(u * Math.PI) * 26 + u * u * 40;
        corde(x, y - 22); cadre(u < .35 ? S.saut : S.chute, x, y, u < .35 ? 0 : Math.min(2.4, (u - .35) * 4.2), false);
      } else {
        if (!eclabousse) { eclabousse = true; for (let i = 0; i < 26; i++) gouttes.push({ x: BORD + 34, y: MER, vx: (Math.random() - .5) * 70, vy: -40 - Math.random() * 70, v: 1 }); }
        corde(BORD + 34, MER + 2);
      }
      for (const d of gouttes) { d.vy += 160 / 60; d.x += d.vx / 60; d.y += d.vy / 60; if (d.y < MER) R(d.x, d.y, 2, 2, '#e8f6f8'); }
      if (t > 3.6) return arreter();
      raf = requestAnimationFrame(image);
    }
    function arreter() { if (fin) return; fin = true; cancelAnimationFrame(raf); c.remove(); fini(); }
    c.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); arreter(); });
    raf = requestAnimationFrame(image);
    return arreter;
  };
})();

/* Gros plans pixel art des scènes (vignettes, 64 px, dessinés une fois) :
   cloche de l'épave (séquence 2 validée) éteinte puis allumée au toucher, et Collecteur qui se dresse (séquence 4). */
(function () {
  const cache = {};
  function toile(fn) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); fn(g, (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }); return c.toDataURL(); }
  function cloche(allumee) {
    return toile((g, R) => {
      // poche d'air : bois incliné bleu-vert sombre, eau immobile en bas
      R(0, 0, 64, 64, '#0f2a30'); for (let y = 2; y < 40; y += 7) R(0, y, 64, 2, '#163a40');
      R(0, 52, 64, 12, '#123c48'); R(0, 52, 64, 1, '#5aa6b4');
      // autel de bois couvert de coquillages
      R(14, 40, 36, 12, '#3a2a1c'); R(14, 40, 36, 2, '#5a4430'); R(18, 52, 4, 6, '#2a1d14'); R(42, 52, 4, 6, '#2a1d14');
      for (const [x, y, c] of [[16, 38, '#e8c8b8'], [24, 39, '#d9a89a'], [40, 38, '#efe2cf'], [46, 39, '#d9a89a'], [20, 44, '#cbb49c'], [36, 45, '#e8c8b8']]) { R(x, y, 3, 2, c); R(x + 1, y - 1, 1, 1, c); }
      corpsCloche(g, R, allumee, 0, 0);
    });
  }
  // cloche noir-bronze comme dans la vidéo (I19-I20) : anneau ouvert, cerveau arrondi, robe droite, pince évasée
  function corpsCloche(g, R0, allumee, ox, oy) {
      const R = (x, y, w, h, c) => R0(x + ox, y + oy, w, h, c);
      const M = '#2c2628', m = '#5e4630', c2 = '#3a3032';
      R(29, 5, 6, 2, m); R(27, 7, 2, 5, m); R(35, 7, 2, 5, m); R(29, 11, 6, 2, M);   // anneau
      const demi = y => y < 17 ? [5, 7, 8, 9, 9][y - 12] : y < 29 ? 9 + Math.round((y - 17) * .2) : 11 + Math.round((y - 29) * (y - 29) * .12);
      for (let y = 12; y < 38; y++) { const w = demi(y); R(32 - w, y, 2 * w, 1, y > 30 && y < 34 ? c2 : M); }
      R(19, 37, 26, 2, m); R(20, 31, 24, 1, '#4a3a2a'); R(20, 34, 24, 1, '#4a3a2a');   // bord et bandeau gravé
      for (let x = 22; x < 42; x += 4) R(x, 32, 2, 1, '#6a5238');                         // gravures en ondes
      R(25, 15, 2, 14, 'rgba(255,230,190,.10)');
      // fissures cyan : à peine visibles, puis embrasées
      const fis = [[30, 18], [31, 19], [31, 20], [32, 21], [33, 22], [33, 23], [34, 24], [33, 25], [32, 26], [32, 27], [33, 28], [34, 29], [35, 30], [27, 26], [28, 27], [29, 28], [29, 29], [30, 30], [30, 31], [38, 22], [37, 23], [38, 24]];
      for (const [x, y] of fis) R(x, y, 1, 1, allumee ? '#c8f6ff' : 'rgba(99,217,234,.28)');
      if (allumee) {
        for (const [x, y] of fis) R(x - 1, y, 3, 1, 'rgba(99,217,234,.55)');
        g.strokeStyle = 'rgba(99,217,234,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(32, 56, 22, 4, 0, 0, 6.28); g.stroke();   // onde ronde sur l'eau immobile
        g.strokeStyle = 'rgba(99,217,234,.25)'; g.beginPath(); g.ellipse(32, 56, 30, 6, 0, 0, 6.28); g.stroke();
        const halo = g.createRadialGradient(32, 26, 2, 32, 26, 26); halo.addColorStop(0, 'rgba(99,217,234,.35)'); halo.addColorStop(1, 'rgba(99,217,234,0)'); g.fillStyle = halo; g.fillRect(0, 0, 64, 64);
      }
  }
  // Fin de l'épisode 1 (séquence 6 validée, image I79) : la cloche posée dans le sable au soleil couchant, le port
  // au loin, des fils cyan qui montent d'elle et dessinent des îles inventées autour d'un point qui pulse
  // (jamais de continents réels).
  function clocheSable() {
    return toile((g, R) => {
      const ciel = g.createLinearGradient(0, 0, 0, 40); ciel.addColorStop(0, '#c99a72'); ciel.addColorStop(1, '#f2cf94'); g.fillStyle = ciel; g.fillRect(0, 0, 64, 40);
      R(0, 30, 64, 3, '#8a6a58'); for (const [x, h] of [[2, 4], [7, 6], [12, 5], [50, 5], [56, 7], [60, 4]]) R(x, 30 - h, 4, h, '#7a5a4a');   // maisons
      R(10, 22, 1, 9, '#5a4436'); R(58, 22, 1, 9, '#5a4436');                                                     // mâts
      R(0, 33, 64, 4, '#d8b88a'); R(0, 33, 64, 1, '#f6dcae');                                                     // eau calme
      R(0, 37, 64, 27, '#cda774'); for (const [x, y, w] of [[2, 48, 12], [44, 56, 16], [6, 60, 10]]) { R(x, y, w, 2, '#6a4a30'); R(x, y, w, 1, '#8a6440'); }   // planches
      R(36, 50, 14, 2, '#9ec4c4');                                                                                // flaque
      // îles inventées en lignes cyan, point central qui pulse
      g.strokeStyle = 'rgba(160,240,250,.75)'; g.lineWidth = 1;
      for (const [x, y, rx, ry] of [[14, 10, 6, 3], [30, 6, 5, 2], [46, 12, 7, 3], [22, 18, 4, 2], [40, 20, 3, 2]]) { g.beginPath(); g.ellipse(x, y, rx, ry, .3, 0, 6.28); g.stroke(); }
      R(31, 13, 3, 3, '#e8fcff'); R(30, 14, 5, 1, 'rgba(160,240,250,.8)'); R(32, 12, 1, 5, 'rgba(160,240,250,.8)');
      for (const [x0, x1] of [[29, 22], [33, 40], [31, 31]]) { g.beginPath(); g.moveTo(x0, 30); g.quadraticCurveTo((x0 + x1) / 2 + 3, 20, x1, 16); g.stroke(); }
      corpsCloche(g, (x, y, w, h, c) => R(Math.round(x / 2) + 16, Math.round(y / 2) + 34, Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)), c), false, 0, 0);
      for (const [x, y] of [[31, 44], [32, 46], [33, 48], [30, 47]]) R(x, y, 1, 1, '#9ff4ff');
    });
  }
  // Dernier plan de l'épisode 1 (image I84) : sous la mer, des épaves suspendues dans le bleu profond et une
  // silhouette seule, quand la voix inconnue parle.
  function abysses() {
    return toile((g, R) => {
      const fond = g.createLinearGradient(0, 0, 0, 64); fond.addColorStop(0, '#2f6f8c'); fond.addColorStop(1, '#071a2a'); g.fillStyle = fond; g.fillRect(0, 0, 64, 64);
      g.fillStyle = 'rgba(190,240,255,.10)'; for (const x of [18, 30, 44]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 4, 0); g.lineTo(x + 14, 64); g.lineTo(x + 6, 64); g.fill(); }
      const epave = (x, y, w, sens) => {
        R(x, y, w, 5, '#3c4a50'); R(x + 1, y + (sens > 0 ? 4 : 0), w - 2, 1, '#5c6a6e'); for (let k = 3; k < w - 2; k += 4) R(x + k, y + 2, 1, 1, '#16242a');
        R(x + (w >> 1), y + (sens > 0 ? 5 : -8), 1, 8, '#2c383e'); R(x + (w >> 2), y + (sens > 0 ? 5 : -6), 1, 6, '#2c383e');
      };
      epave(2, 6, 22, 1); epave(40, 2, 20, 1); epave(44, 26, 16, 1); epave(0, 34, 14, 1); epave(36, 50, 24, -1); epave(4, 54, 18, -1);
      R(30, 30, 3, 3, '#050d14'); R(29, 33, 5, 7, '#050d14'); R(29, 40, 2, 5, '#050d14'); R(32, 40, 2, 5, '#050d14');   // silhouette
      for (const [x, y] of [[24, 20], [38, 14], [26, 40], [40, 44], [20, 30]]) R(x, y, 1, 1, 'rgba(220,250,255,.6)');
    });
  }
  COA.vignette = function (nom) {
    if (cache[nom]) return cache[nom];
    if (nom === 'cloche-eteinte') return (cache[nom] = cloche(false));
    if (nom === 'cloche-allumee') return (cache[nom] = cloche(true));
    if (nom === 'cloche-sable') return (cache[nom] = clocheSable());
    if (nom === 'abysses') return (cache[nom] = abysses());
    if (nom === 'collecteur') {   // image de repos du sprite du boss (visage de figure de proue triste, I58/I65), sur le port à sec au ciel gris
      const d = (COA.MONDES_PX && COA.MONDES_PX.breche && COA.MONDES_PX.breche.ennemis.collecteur) || null; if (!d) return null;
      const im = new Image(); im.src = d.png; if (!im.complete) return null;
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const ciel = g.createLinearGradient(0, 0, 0, 128); ciel.addColorStop(0, '#6c7a84'); ciel.addColorStop(1, '#b8aa96'); g.fillStyle = ciel; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#8a7a5c'; g.fillRect(0, 110, 128, 18); g.fillStyle = '#6f6248'; g.fillRect(0, 110, 128, 2);
      const i = (d.anims.repos || [0])[0]; g.drawImage(im, i * 128, 0, 128, 128, 0, 0, 128, 128);
      return (cache[nom] = c.toDataURL());
    }
    return null;
  };
})();

/* Gros plans du chapitre 2, d'après le début de l'épisode 2 validé (0:00 à 6:50, selon le projet vidéo, 01/01) :
   chantier et coffre des Veilleurs (séquence 3), porte ronde sous la falaise, abri des échos, plaque gravée et
   anneau de la cloche (séquence 4). Dessins du jeu (aucune image de l'épisode), 64 px, dessinés une fois. */
(function () {
  const cache = {}, avant = COA.vignette;
  function toile(fn) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; R.g = g; fn(g, R); return c.toDataURL(); }
  const degrade = (g, y0, y1, c0, c1) => { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, c0); d.addColorStop(1, c1); g.fillStyle = d; g.fillRect(0, y0, 64, y1 - y0); };

  // Cube de plomb gris riveté, losanges emboîtés gravés, fermoir et poignées de fer, sur une charrette à deux roues
  function coffre(R, x, y, s) {   // s = taille du cube en pixels
    R(x + 2, y + s, s - 4, 3, '#6a4a2e'); R(x - 2, y + s + 1, s + 4, 2, '#8a6440');                       // plateau de la charrette
    R(x + s, y + s + 2, 8, 1, '#6a4a2e');                                                                 // brancard
    const rx = x + (s >> 1), ry = y + s + 5, r = Math.max(3, s >> 2);                                     // roue (de profil : une seule visible)
    const gg = R.g; gg.strokeStyle = '#3e2a18'; gg.lineWidth = 1.5; gg.beginPath(); gg.arc(rx, ry, r, 0, 6.28); gg.stroke();
    gg.lineWidth = 1; gg.beginPath(); gg.moveTo(rx - r, ry); gg.lineTo(rx + r, ry); gg.moveTo(rx, ry - r); gg.lineTo(rx, ry + r); gg.stroke();
    R(rx - 1, ry - 1, 2, 2, '#2a1c10');
    R(x, y, s, s, '#7c8288'); R(x, y, s, 1, '#a4aab0'); R(x, y + s - 1, s, 1, '#50565c'); R(x + s - 1, y, 1, s, '#5c6268');   // plomb
    for (let i = 1; i < s - 1; i += 3) { R(x + i, y + 1, 1, 1, '#c0c6cc'); R(x + i, y + s - 2, 1, 1, '#c0c6cc'); R(x + 1, y + i, 1, 1, '#c0c6cc'); R(x + s - 2, y + i, 1, 1, '#c0c6cc'); }   // rivets
    const cx = x + (s >> 1), cy = y + (s >> 1);
    for (const k of [s * .36, s * .22]) { const d = Math.round(k); for (let t = 0; t <= d; t++) { R(cx - d + t, cy - t, 1, 1, '#4c5258'); R(cx + d - t, cy - t, 1, 1, '#4c5258'); R(cx - d + t, cy + t, 1, 1, '#4c5258'); R(cx + d - t, cy + t, 1, 1, '#4c5258'); } }   // losanges emboîtés
    R(cx - 1, y + 2, 3, 3, '#2e3236'); R(cx, y + 3, 1, 2, '#8a9096');                                    // fermoir
    R(x - 2, cy - 1, 2, 3, '#2e3236'); R(x + s, cy - 1, 2, 3, '#2e3236');                                 // poignées
  }

  function chantier() {   // de jour : coques sur étais, copeaux, grue, port derrière ; la charrette et son coffre
    return toile((g, R) => {
      degrade(g, 0, 30, '#9cc4d8', '#dcecf0');
      R(0, 26, 64, 6, '#5e8ea4'); R(0, 26, 64, 1, '#cfe6ee');                                             // port
      for (const [x, h] of [[4, 5], [10, 7], [52, 6], [58, 8]]) { R(x, 26 - h, 4, h, '#b8a48c'); R(x, 26 - h, 4, 1, '#8a4a3a'); }
      R(44, 4, 2, 24, '#5a4430'); R(34, 4, 14, 2, '#5a4430'); R(36, 6, 1, 8, '#2e2a28'); R(35, 14, 3, 2, '#3a3432');   // grue
      R(0, 32, 64, 32, '#b89a70'); for (let i = 0; i < 26; i++) R((i * 23) % 62, 36 + (i * 11) % 26, 2, 1, i % 2 ? '#e4cc9c' : '#d8b880');   // copeaux
      for (const x of [8, 18, 28]) { R(x, 38, 2, 10, '#6a4a2e'); R(x - 2, 47, 6, 1, '#5a3c24'); }        // étais
      g.fillStyle = '#7a5434'; g.beginPath(); g.moveTo(1, 24); g.lineTo(37, 24); g.quadraticCurveTo(34, 38, 19, 40); g.quadraticCurveTo(4, 38, 1, 24); g.fill();   // coque sur étais
      R(1, 24, 36, 2, '#9a6e44'); for (const y of [29, 33]) R(4, y, 30, 1, '#5a3c24');                    // bordés
      R(18, 12, 1, 12, '#5a4430');                                                                          // mât démonté
      coffre(R, 42, 38, 12);
    });
  }

  function coffreNima() {   // gros plan : le coffre, et la main de Nima qui se retire, comme brûlée
    return toile((g, R) => {
      degrade(g, 0, 64, '#b8b0a0', '#8a7a62');
      R(0, 52, 64, 12, '#a08a66');
      coffre(R, 14, 14, 30);
      g.fillStyle = 'rgba(210,236,255,.75)';                                                               // main de Nima, translucide
      g.beginPath(); g.ellipse(52, 22, 5, 4, -.5, 0, 6.28); g.fill(); R(55, 24, 9, 3, 'rgba(210,236,255,.6)');
      for (const [x, y] of [[47, 18], [46, 21], [48, 25]]) R(x, y, 2, 1, 'rgba(210,236,255,.8)');
      g.strokeStyle = 'rgba(120,220,255,.8)'; g.lineWidth = 1;                                             // petites étincelles froides
      for (const [x, y] of [[44, 16], [43, 24], [46, 28]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 1); g.stroke(); }
    });
  }

  function porte() {   // sentier sous la falaise, lumière dorée : rideau d'algues, porte ronde en fer rouillé
    return toile((g, R) => {
      degrade(g, 0, 64, '#8a6a4a', '#4a3a2e');
      for (let i = 0; i < 40; i++) R((i * 17) % 64, (i * 29) % 56, 3, 2, i % 3 ? '#6a5240' : '#9a7a58');   // roche
      const d = g.createLinearGradient(0, 0, 64, 64); d.addColorStop(0, 'rgba(255,214,130,.45)'); d.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#5a3a24'; g.beginPath(); g.arc(34, 32, 15, 0, 6.28); g.fill();                        // porte ronde
      g.fillStyle = '#8a4e2a'; g.beginPath(); g.arc(34, 32, 13, 0, 6.28); g.fill();
      for (let a = 0; a < 6.28; a += .5) R(Math.round(34 + Math.cos(a) * 14), Math.round(32 + Math.sin(a) * 14), 1, 1, '#c07a44');   // rivets rouillés
      R(22, 31, 24, 2, '#6a3a20'); R(33, 20, 2, 24, '#6a3a20'); R(40, 31, 3, 3, '#2e1e14');                 // traverses, poignée
      for (let x = 10; x < 36; x += 2) { const h = 30 + ((x * 7) % 16); R(x, 0, 2, h, x % 4 ? '#3e6a3a' : '#5a8a48'); R(x, h, 1, 2, '#2e4e2a'); }   // rideau d'algues : cache la moitié de la porte
      R(0, 56, 64, 8, '#b89a6a'); R(0, 56, 64, 1, '#e8cc90');                                              // sentier
    });
  }

  function abri(onde) {   // salle ronde, spirale de coquillages et de plaques, longue-vue face à une fente sur la mer, rayon de soleil
    return toile((g, R) => {
      R(0, 0, 64, 64, '#3a3028'); g.fillStyle = '#5a4a3a'; g.beginPath(); g.ellipse(32, 30, 30, 26, 0, 0, 6.28); g.fill();
      R(52, 10, 5, 22, '#7ab4c8'); R(52, 24, 5, 8, '#4a8aa4'); R(52, 10, 5, 1, '#e8f4f0');                 // fente ouverte sur la mer
      g.fillStyle = 'rgba(255,230,160,.22)'; g.beginPath(); g.moveTo(52, 10); g.lineTo(57, 10); g.lineTo(30, 60); g.lineTo(14, 60); g.fill();   // rayon de soleil
      for (let t = 1.2, i = 0; t < 21; t += 3.2 / (2 + t), i++) {                                          // spirale de coquillages et de plaques
        const r = t * 1.15, x = Math.round(26 + Math.cos(t) * r), y = Math.round(29 + Math.sin(t) * r * .85);
        R(x, y, 2, 2, i % 4 === 3 ? '#a8b0b4' : '#e8d8c0'); R(x, y + 1, 2, 1, i % 4 === 3 ? '#70787c' : '#b8a488');
      }
      R(0, 54, 64, 10, '#4a3c30'); R(0, 54, 64, 1, '#6a5846');                                              // sol
      R(44, 40, 1, 14, '#8a6a3a'); R(40, 53, 9, 1, '#8a6a3a'); R(42, 46, 1, 8, '#8a6a3a'); R(47, 46, 1, 8, '#8a6a3a');   // trépied
      g.strokeStyle = '#d8a84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(39, 41); g.lineTo(51, 35); g.stroke();       // longue-vue en laiton
      R(50, 34, 2, 2, '#f0d080');
      if (onde) {   // la cloche touchée du doigt : un anneau cyan fin traverse la salle
        g.strokeStyle = 'rgba(160,240,255,.9)'; g.lineWidth = 1; g.beginPath(); g.ellipse(26, 34, 22, 16, 0, 0, 6.28); g.stroke();
        g.strokeStyle = 'rgba(99,217,234,.35)'; g.beginPath(); g.ellipse(26, 34, 25, 19, 0, 0, 6.28); g.stroke();
        R(24, 40, 4, 4, '#2c2628'); R(25, 38, 2, 2, '#5e4630'); R(25, 41, 1, 1, '#c8f6ff');                 // la cloche, au centre
      }
    });
  }

  function plaque() {   // plaque de laiton gravée : étoile à quatre branches au centre, courants marins autour
    return toile((g, R) => {
      R(0, 0, 64, 64, '#4a3c30');
      R(8, 8, 48, 48, '#a47a34'); R(9, 9, 46, 46, '#c8983e'); R(9, 9, 46, 1, '#e8c070'); R(9, 54, 46, 1, '#7a5a24');
      for (const [x, y] of [[11, 11], [51, 11], [11, 51], [51, 51]]) R(x, y, 2, 2, '#6a4a1c');             // rivets
      g.strokeStyle = '#7a5620'; g.lineWidth = 1;
      for (const r of [17, 13]) { g.beginPath(); for (let t = 0; t < 6.28; t += .1) { const rr = r + Math.sin(t * 5) * 1.5, x = 32 + Math.cos(t) * rr, y = 32 + Math.sin(t) * rr; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }   // courants
      for (const [a, b] of [[14, 20], [46, 44]]) { g.beginPath(); g.arc(a, b, 3, 0, 4.5); g.stroke(); }
      g.fillStyle = '#6a4818'; g.beginPath();                                                              // étoile à quatre branches
      g.moveTo(32, 22); g.lineTo(34, 30); g.lineTo(42, 32); g.lineTo(34, 34); g.lineTo(32, 42); g.lineTo(30, 34); g.lineTo(22, 32); g.lineTo(30, 30); g.closePath(); g.fill();
      R(31, 31, 2, 2, '#e8c070');
    });
  }

  const DESSINS = { chantier, 'coffre-nima': coffreNima, porte, abri: () => abri(false), 'abri-onde': () => abri(true), plaque };
  COA.vignette = function (nom) {
    if (DESSINS[nom]) return cache[nom] || (cache[nom] = DESSINS[nom]());
    return avant ? avant(nom) : null;
  };
})();
