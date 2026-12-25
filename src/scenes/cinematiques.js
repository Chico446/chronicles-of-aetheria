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
