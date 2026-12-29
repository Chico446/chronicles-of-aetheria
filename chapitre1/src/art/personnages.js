/* =====================================================================
   PERSONNAGES ET OBJETS PROVISOIRES (dessinés par code)
   À remplacer plus tard par des sprites PNG animés.
   p = Pinceau (voir pinceau.js), H = halos lumineux, tm = temps (s)
   Profondeurs d'affichage (depth) : plus le chiffre est grand, plus c'est devant.
   ===================================================================== */
(function () {
  const C = COA.C;
  const D = COA.PROF = {
    CIEL: 0, FOND: 1, BRUME: 4, TERRAIN: 10, LUCIOLES: 10.5, DECOR: 12, DECOR_HALO: 12.5,
    OBJETS_HALO: 13.9, OBJETS: 14, OBJETS_HALO_AVANT: 14.1, FAUX_MUR: 15,
    KAIRO_HALO: 15.9, KAIRO: 16, KAIRO_FX: 16.2, KAIRO_HALO_AVANT: 16.3,
    PARTICULES_HALO: 16.9, PARTICULES: 17, BULLE: 18, PREMIER_PLAN: 19, VIGNETTE: 20
  };

  // Éclair zigzag (dessiné sur un Graphics en mode lumière)
  COA.eclair = function (p, x1, y1, x2, y2, n, j, col, w, a) {
    p.globalAlpha = a == null ? 1 : a; p.strokeStyle = col; p.lineWidth = w; p.beginPath(); p.moveTo(x1, y1);
    for (let i = 1; i < n; i++) { const t = i / n; p.lineTo(x1 + (x2 - x1) * t + (Math.random() - .5) * j, y1 + (y2 - y1) * t + (Math.random() - .5) * j); }
    p.lineTo(x2, y2); p.stroke(); p.globalAlpha = 1;
  };

  // ---------- Kaïren ----------
  function corps(p, tm, cx, fy, face, k, ghost, alpha) {
    p.globalAlpha = alpha;
    p.save(); p.translate(cx, fy); p.scale(face, 1);
    const sq = k ? k.sq : 1; p.scale(1 / Math.sqrt(sq), sq);
    const air = k && !k.onGround, run = k && k.onGround && Math.abs(k.vx) > 20, ph = k ? k.runT * 13 : 0, atk = k && k.atkT > 0;
    const dk = ghost ? 'rgba(90,180,255,.55)' : '#0b0e17', coat = ghost ? 'rgba(90,180,255,.45)' : '#161d2e', trim = ghost ? 'rgba(160,220,255,.6)' : '#2b8cff';
    const a1 = run ? Math.sin(ph) * 6 : (air ? -3 : 0), a2 = run ? -Math.sin(ph) * 6 : (air ? 4 : 0);
    p.fillStyle = dk; p.fillRect(-5 + a1 * 0.5, -11, 4, air ? 9 : 11); p.fillRect(1 + a2 * 0.5, -11, 4, air ? 8 : 11);
    if (!ghost) { p.fillStyle = '#22304a'; p.fillRect(-5 + a1 * 0.5, -3, 5, 3); p.fillRect(1 + a2 * 0.5, -3, 5, 3); }
    const fl = run ? Math.min(1, Math.abs(k.vx) / 210) : (air ? 0.6 : 0.2);
    p.fillStyle = coat; p.beginPath(); p.moveTo(-6, -25); p.lineTo(6, -25); p.lineTo(8, -10); p.lineTo(1, -9); p.lineTo(-9 - fl * 6, -7 + Math.sin(tm * 10) * fl); p.closePath(); p.fill();
    p.fillStyle = trim; p.fillRect(1, -25, 2, 14);
    if (!ghost) { p.fillStyle = '#4fd1ff'; p.fillRect(-6, -15, 13, 1.6); }
    // bras + épée
    p.fillStyle = dk;
    if (atk) {
      const pr = 1 - k.atkT / k.atkDur; p.save(); p.translate(3, -21); p.rotate(-1.3 + pr * 2.4); p.fillRect(0, -2, 10, 4);
      p.fillStyle = '#cfefff'; p.fillRect(9, -1.2, k.combo === 3 ? 17 : 13, 2.4); p.restore();
    } else { p.save(); p.translate(3, -21); p.rotate(run ? Math.sin(ph) * 0.6 + 0.3 : (air ? -0.6 : 0.35)); p.fillRect(0, -2, 9, 4); p.restore(); }
    // tête
    p.fillStyle = ghost ? coat : '#0e1320'; p.circle(0, -31, 7.5);
    p.beginPath(); p.moveTo(-5, -36); p.lineTo(-12 - fl * 3, -31); p.lineTo(-5, -27); p.closePath(); p.fill();
    if (!ghost) {
      p.strokeStyle = trim; p.lineWidth = 1.4; p.beginPath(); p.arc(0, -31, 7.5, -1.9, 0.9); p.stroke();
      p.fillStyle = '#04060b'; p.oval(3, -30.5, 4.2, 4.6);
      p.fillStyle = '#c4f5ff'; p.fillRect(3, -31.6, 2, 1.8); p.fillRect(5.8, -31.6, 1.8, 1.8);
    }
    p.restore(); p.globalAlpha = 1;
  }

  // ---------- Kaïren en sprites pixel art (src/art/kairo-sprites.js) ----------
  // Tant que l'image n'est pas prête, Kaïren reste dessiné par code (corps ci-dessus).
  const ORIG_Y = S => (S.piedY + 1) / S.taille;
  function spriteKairo(scene) {
    const S = COA.KAIRO_SPRITES; if (!S || !scene) return null;
    const tex = scene.textures;
    if (!tex.exists('kairo')) {
      if (!S.enChargement) {
        S.enChargement = true; const img = new Image();
        img.onload = () => {
          if (!tex.exists('kairo')) tex.addSpriteSheet('kairo', img, { frameWidth: S.taille, frameHeight: S.taille });
          tex.get('kairo').setFilter(Phaser.Textures.FilterMode.NEAREST); // pixels nets
        };
        img.src = S.png;
      }
      return null;
    }
    const key = (COA.texKairo && COA.texKairo(scene)) || 'kairo';
    let sp = scene.sprKairo;
    if (sp && sp.scene && sp.texture.key !== key) {
      const a = COA.couleurAura ? COA.couleurAura() : [90, 180, 255], hex = (a[0] << 16) | (a[1] << 8) | a[2];
      sp.setTexture(key, sp.frame.name); for (const o of scene.ombresKairo) o.setTexture(key, S.dash).setTint(hex);
    }
    if (!sp || !sp.scene) {
      sp = scene.sprKairo = scene.add.sprite(0, 0, key, 0).setOrigin(0.5, ORIG_Y(S)).setDepth(D.KAIRO);
      scene.ombresKairo = [];
      for (let i = 0; i < 12; i++) scene.ombresKairo.push(scene.add.sprite(0, 0, key, S.dash).setOrigin(0.5, ORIG_Y(S))
        .setDepth(D.KAIRO - 0.05).setTint(COA.couleurAura ? (a => (a[0] << 16) | (a[1] << 8) | a[2])(COA.couleurAura()) : 0x5ab4ff).setTintMode(Phaser.TintModes.FILL).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
    }
    return sp;
  }
  COA.cacherKairo = function (scene) {
    if (!scene.sprKairo || !scene.sprKairo.scene) return;
    scene.sprKairo.setVisible(false); for (const o of scene.ombresKairo) o.setVisible(false);
  };
  // Choix de l'image selon l'état de Kaïren
  function imageKairo(k, tm) {
    const S = COA.KAIRO_SPRITES;
    if (k.dashT) return S.dash;
    if (k.toucheT > 0 && S.touche !== undefined) return S.touche;
    if (k.atkT > 0) { const pr = 1 - k.atkT / k.atkDur; return S.attaque[pr < 0.18 ? 0 : pr < 0.6 ? 1 : 2]; }
    if (!k.onGround) return k.vy < 0 ? S.saut : S.chute;
    if (Math.abs(k.vx) > 20) return S.course[Math.floor(k.runT * 13 / (Math.PI / 2)) % 4];
    return S.repos[Math.floor(tm * 1.6) % 2];
  }

  COA.dessinerKairo = function (p, fx, H, tm, k) {
    const cx = k.x + k.w / 2, fy = k.y + k.h;
    const sp = spriteKairo(p.g.scene);
    if (sp) {
      const om = p.g.scene.ombresKairo;
      om.forEach((o, i) => { const g = k.ghosts[i]; o.setVisible(!!g); if (g) o.setPosition(g.x, g.y).setFlipX(g.face < 0).setAlpha(g.a * 0.5); });
    } else for (const g of k.ghosts) corps(p, tm, g.x, g.y, g.face, null, true, g.a * 0.55);
    if (k.dead) { if (sp) sp.setVisible(false); return; }
    const blink = k.inv > 0 && !k.dashT && !k.toucheT && ((tm * 18 | 0) % 2);
    H.ajoute(cx, fy - 17, 36 + Math.sin(tm * 5) * 4, COA.couleurAura ? COA.couleurAura() : C.CY, 0.2 + (k.dashT ? 0.3 : 0) + (k.atkT > 0 ? 0.1 : 0), D.KAIRO_HALO);
    const al = blink ? 0.35 : 1;
    // écharpe
    if (!sp && k.scarf) {
      for (let i = 1; i < k.scarf.length; i++) {
        const a = k.scarf[i - 1], b = k.scarf[i];
        p.globalAlpha = al; p.strokeStyle = i < 4 ? '#2b8cff' : '#7fd4ff'; p.lineWidth = 4.2 - i * 0.45;
        p.beginPath(); p.moveTo(a.x, a.y); p.lineTo(b.x, b.y); p.stroke();
      }
      p.globalAlpha = 1;
    }
    if (sp) {
      sp.setVisible(true).setPosition(Math.round(cx), Math.round(fy)).setFrame(imageKairo(k, tm) + (COA.sansCloche && COA.sansCloche(p.g.scene) ? COA.KAIRO_SPRITES.sansCloche || 0 : COA.bandages && COA.bandages(p.g.scene) ? COA.KAIRO_SPRITES.bandages || 0 : 0))
        .setFlipX(k.face < 0).setAlpha(al).setScale(1 / Math.sqrt(k.sq), k.sq);
      // flash blanc au moment du coup, puis teinte rouge qui s'efface pendant l'image « touché »
      if (k.flashT > 0) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else if (k.toucheT > 0) { const r = k.toucheT / COA.R.TOUCHE_DUREE, gb = Math.round(255 - 110 * r); sp.setTint((255 << 16) | (gb << 8) | gb).setTintMode(Phaser.TintModes.MULTIPLY); }
      else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      if (k.toucheT > 0) H.ajoute(cx, fy - 18, 30, [255, 80, 110], 0.35 * k.toucheT / COA.R.TOUCHE_DUREE, D.KAIRO_HALO_AVANT);
      H.ajoute(cx + k.face * 1, fy - 33, 6, C.CW, 0.35, D.KAIRO_HALO_AVANT);
    } else {
      corps(p, tm, cx, fy, k.face, k, false, al);
      H.ajoute(cx + k.face * 4.5, fy - 30.5, 6, C.CW, 0.5, D.KAIRO_HALO_AVANT);
    }
    if (k.dashT && Math.random() < 0.5) {   // Kaïren n'a pas d'éclairs : seulement des filets cyan pendant l'Onde de choc
      const a = Math.random() * 6.28, r = 12 + Math.random() * 8;
      COA.eclair(fx, cx + Math.cos(a) * r * 0.5, fy - 17 + Math.sin(a) * r * 0.7, cx + Math.cos(a) * r, fy - 17 + Math.sin(a) * r * 1.1, 3, 5, '#9fe8ff', 1, 0.9);
    }
    if (k.atkT > 0) {
      const pr = 1 - k.atkT / k.atkDur;
      if (pr < 0.75) {
        const big = k.combo === 3, R = big ? 30 : 22, ox = cx + k.face * (big ? 10 : 8), oy = fy - 17, s0 = -1.25, s1 = -1.25 + pr / 0.75 * 2.5;
        fx.save(); fx.translate(ox, oy); fx.scale(k.face, k.combo === 2 ? -1 : 1);
        const cols = ['rgba(79,190,255,.35)', 'rgba(140,220,255,.6)', 'rgba(240,252,255,.9)'];
        for (let n = 0; n < 3; n++) { fx.strokeStyle = cols[n]; fx.lineWidth = [9, 4.5, 1.6][n] * (big ? 1.3 : 1); fx.beginPath(); fx.arc(0, 0, R, Math.max(s0, s1 - 1.4), s1); fx.stroke(); }
        fx.restore();
        if (big) for (let i = 0; i < 2; i++) COA.eclair(fx, ox, oy, ox + k.face * (26 + Math.random() * 20), oy + (Math.random() - .5) * 36, 5, 8, '#bff4ff', 1.4, 0.9);
      }
    }
  };

  // ---------- Ennemis en pixel art (src/art/ennemis-decor-sprites.js) ----------
  // Un sprite Phaser par ennemi, créé à la demande. Repli sur l'ancien dessin par code si l'image manque.
  function spriteEnnemi(scene, e, nom, ox, oy) {
    const key = 'px-' + nom;
    if (!COA.SPRITES_PX || !scene.textures.exists(key)) return null;
    if (!e.spr || !e.spr.scene) {
      const S = COA.SPRITES_PX[nom];
      e.spr = scene.add.sprite(0, 0, key, 0).setOrigin(ox, oy == null ? (S.piedY + 1) / S.taille : oy).setDepth(D.OBJETS);
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    return e.spr;
  }
  // Flash blanc quand l'ennemi est touché
  function flash(sp, f) { if (f) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); }

  COA.dessinerGobelin = function (p, H, e) {
    const S = COA.SPRITES_PX, nom = e.k === 'b' ? 'gobelin_bouclier' : 'gobelin';
    const sp = spriteEnnemi(p.g.scene, e, nom, 0.5);
    if (!sp) return COA.dessinerSpore(p, H, e);
    const cx = e.x + e.w / 2, fy = e.y + e.h, f = e.flash > 0;
    const im = e.k === 'b' && e.garde > 0 ? S[nom].parade : S[nom].marche[Math.floor(e.t * (e.k === 'b' ? 7 : 9)) % 4];
    sp.setVisible(true).setPosition(Math.round(cx), Math.round(fy)).setFrame(im).setFlipX(e.dir < 0);
    flash(sp, f);
    if (!f) H.ajoute(cx + e.dir * 4, fy - 23, 10, C.ORA, 0.22, D.OBJETS_HALO_AVANT);
  };

  COA.dessinerChauveSouris = function (p, H, e) {
    const S = COA.SPRITES_PX, cx = e.x + e.w / 2, cy = e.y + e.h / 2, f = e.flash > 0;
    const sp = spriteEnnemi(p.g.scene, e, 'chauve_souris', 0.5, 0.5);
    if (!sp) return COA.dessinerFeuFollet(p, H, e);
    sp.setVisible(true).setPosition(Math.round(cx), Math.round(cy)).setFrame(S.chauve_souris.vol[Math.floor(e.t * 10) % 4]).setFlipX(e.dir < 0);
    flash(sp, f);
    H.ajoute(cx, cy, 24, C.MAG, f ? 0.6 : 0.16, D.OBJETS_HALO);
    if (!f) H.ajoute(cx, cy - 6, 8, C.ORA, 0.45, D.OBJETS_HALO_AVANT);
  };

  // Golem : marche, se prépare (yeux rouges), puis charge
  COA.dessinerGolemPx = function (p, H, e) {
    const S = COA.SPRITES_PX.golem, cx = e.x + e.w / 2, fy = e.y + e.h, f = e.flash > 0, w = e.st === 'wind';
    const sp = spriteEnnemi(p.g.scene, e, 'golem', 0.5); if (!sp) return false;
    const sh = w ? Math.round((Math.random() - .5) * 2) : 0;
    const im = w ? S.prepare : e.st === 'lunge' ? S.charge : S.marche[Math.floor(e.t * 5) % 4];
    sp.setVisible(true).setPosition(Math.round(cx + sh), Math.round(fy)).setFrame(im).setFlipX(e.dir < 0);
    flash(sp, f);
    if (!f) H.ajoute(cx + e.dir * 7, fy - 37, w ? 20 : 12, w ? [255, 70, 70] : C.ORA, w ? 0.7 : 0.35, D.OBJETS_HALO_AVANT);
    return true;
  };

  // ---------- Anciens dessins par code (repli) ----------
  COA.dessinerSpore = function (p, H, e) {
    const cx = e.x + e.w / 2, fy = e.y + e.h, f = e.flash > 0, b = Math.abs(Math.sin(e.t * 8)) * 2;
    p.save(); p.translate(cx, fy);
    p.fillStyle = f ? '#ffffff' : '#d9ccb0'; p.roundRect(-6, -13 + b * 0.3, 12, 13 - b * 0.3, 4);
    p.fillStyle = f ? '#ffffff' : '#55216b'; p.beginPath(); p.ellipse(0, -14 + b * 0.4, 13, 9, 0, Math.PI, Math.PI * 2); p.closePath(); p.fill();
    p.fillRect(-13, -15 + b * 0.4, 26, 3);
    if (!f) {
      p.fillStyle = '#ffb04a'; for (const [sx, sy, r] of [[-6, -18, 2.2], [3, -20, 2.6], [8, -16, 1.6]]) p.circle(sx, sy + b * 0.4, r);
      p.fillStyle = '#ffffff'; p.fillRect(e.dir > 0 ? 0 : -4, -9, 2.4, 3); p.fillRect(e.dir > 0 ? 3.5 : -0.5, -9, 2.4, 3);
      p.fillStyle = '#120818'; p.fillRect(e.dir > 0 ? 1 : -3.5, -8, 1.4, 2); p.fillRect(e.dir > 0 ? 4.5 : 0, -8, 1.4, 2);
    }
    p.restore();
    if (!f) H.ajoute(cx, fy - 18, 14, C.ORA, 0.25, D.OBJETS_HALO_AVANT);
  };

  COA.dessinerFeuFollet = function (p, H, e) {
    const cx = e.x + 10, cy = e.y + 10, f = e.flash > 0;
    H.ajoute(cx, cy, 22, C.MAG, f ? 0.9 : 0.35, D.OBJETS_HALO);
    p.fillStyle = f ? '#ffffff' : 'rgba(26,12,36,.92)';
    for (let i = 0; i < 3; i++) p.circle(cx + Math.sin(e.t * 3 + i * 2) * 3, cy + Math.cos(e.t * 2.6 + i * 2) * 3, 8 - i * 1.4);
    p.beginPath(); p.moveTo(cx - 6, cy + 2); p.quadraticCurveTo(cx - 2, cy + 16 + Math.sin(e.t * 6) * 3, cx + 4, cy + 12); p.lineTo(cx + 6, cy + 2); p.closePath(); p.fill();
    if (!f) { p.fillStyle = '#ffb86b'; p.fillRect(cx - 4, cy - 2, 3, 2); p.fillRect(cx + 1.5, cy - 2, 3, 2); H.ajoute(cx, cy - 1, 7, C.ORA, 0.6, D.OBJETS_HALO_AVANT); }
  };

  COA.dessinerGolem = function (p, H, e) {
    if (COA.dessinerGolemPx(p, H, e)) return;
    const cx = e.x + e.w / 2, fy = e.y + e.h, f = e.flash > 0, w = e.st === 'wind', sh = w ? (Math.random() - .5) * 2.5 : 0, lean = e.st === 'lunge' ? e.dir * 4 : 0;
    p.save(); p.translate(cx + sh, fy); p.scale(e.dir, 1);
    const stone = f ? '#ffffff' : '#3a4641', dk = f ? '#ffffff' : '#26302c', moss = f ? '#ffffff' : '#4f9a4f';
    p.fillStyle = dk; p.fillRect(-16, -12, 11, 12); p.fillRect(6, -12, 11, 12);
    p.fillStyle = stone; p.beginPath(); p.moveTo(-20, -12); p.lineTo(-22 + lean, -42); p.lineTo(-8 + lean, -54); p.lineTo(14 + lean, -50); p.lineTo(22, -14); p.closePath(); p.fill();
    p.fillStyle = dk; p.save(); p.translate(16 + lean, -38); p.rotate(w ? -0.9 : e.st === 'lunge' ? 0.6 : Math.sin(e.t * 3) * 0.15); p.fillRect(-4, -4, 9, 24); p.restore();
    p.fillStyle = moss; p.beginPath(); p.moveTo(-24 + lean, -42); p.quadraticCurveTo(-6 + lean, -62, 16 + lean, -50); p.quadraticCurveTo(4 + lean, -44, -24 + lean, -42); p.closePath(); p.fill();
    if (!f) {
      p.strokeStyle = '#202825'; p.lineWidth = 1.4; p.beginPath(); p.moveTo(-10, -30); p.lineTo(-4, -22); p.lineTo(-9, -16); p.stroke();
      p.beginPath(); p.moveTo(8, -40); p.lineTo(12, -30); p.stroke();
      p.fillStyle = w ? '#ff4d4d' : '#ffb04a'; p.fillRect(2 + lean, -40, 14, 3.5);
    }
    p.restore();
    if (!f) H.ajoute(cx + e.dir * (9 + lean), fy - 38, w ? 20 : 12, w ? [255, 70, 70] : C.ORA, w ? 0.7 : 0.4, D.OBJETS_HALO_AVANT);
  };

  // ---------- Objets ----------
  COA.dessinerEclat = function (p, H, tm, c) {
    const y = c.y + Math.sin(tm * 3 + c.ph) * 3, s = c.v > 1 ? 11 : 7;
    H.ajoute(c.x, y, s * 2.6, C.CY, c.v > 1 ? 0.55 : 0.35, D.OBJETS_HALO);
    p.fillStyle = '#4fd8ff'; p.beginPath(); p.moveTo(c.x, y - s); p.lineTo(c.x + s * 0.62, y); p.lineTo(c.x, y + s); p.lineTo(c.x - s * 0.62, y); p.closePath(); p.fill();
    p.fillStyle = '#d9f9ff'; p.beginPath(); p.moveTo(c.x, y - s); p.lineTo(c.x + s * 0.62, y); p.lineTo(c.x, y + s * 0.15); p.closePath(); p.fill();
  };

  COA.dessinerRune = function (p, H, tm, r) {
    const y = r.y + Math.sin(tm * 2.2) * 4; H.ajoute(r.x, y, 30, C.GOLD, r.old ? 0.3 : 0.6, D.OBJETS_HALO);
    p.save(); p.translate(r.x, y); p.rotate(Math.sin(tm) * 0.2); p.fillStyle = r.old ? '#9a8550' : '#ffd36e'; p.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 - Math.PI / 2; if (i === 0) p.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); else p.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); }
    p.closePath(); p.fill();
    p.strokeStyle = '#3a2a07'; p.lineWidth = 1.8; p.beginPath(); p.moveTo(0, -5); p.lineTo(0, 5); p.stroke(); p.beginPath(); p.moveTo(-4, -2); p.lineTo(4, 2); p.stroke(); p.restore();
  };

  COA.dessinerPanneau = function (p, H, tm, s) {
    const x = s.x, y = s.y; p.fillStyle = '#3b281a'; p.fillRect(x - 2, y - 22, 4, 22);
    p.fillStyle = '#5a3b24'; p.roundRect(x - 12, y - 32, 24, 15, 3); p.strokeStyle = '#2a1a10'; p.lineWidth = 1; p.strokeRoundRect(x - 12, y - 32, 24, 15, 3);
    p.fillStyle = '#7fe6ff'; p.fillRect(x - 1, y - 28, 2, 7); p.fillRect(x - 4, y - 25.5, 8, 2);
    H.ajoute(x, y - 25, 10, C.CY, 0.35 + Math.sin(tm * 3) * 0.1, D.DECOR_HALO);
  };

  COA.dessinerSauvegarde = function (p, H, tm, c) {
    const x = c.x, y = c.y; p.fillStyle = c.on ? '#2e4652' : '#26323a';
    p.beginPath(); p.moveTo(x - 8, y); p.lineTo(x - 6, y - 26); p.lineTo(x, y - 32); p.lineTo(x + 6, y - 26); p.lineTo(x + 8, y); p.closePath(); p.fill();
    p.strokeStyle = c.on ? '#8ff0ff' : '#4a5b63'; p.lineWidth = 1.6; p.beginPath(); p.moveTo(x, y - 26); p.lineTo(x, y - 8); p.stroke(); p.beginPath(); p.moveTo(x - 3, y - 20); p.lineTo(x + 3, y - 14); p.stroke();
    if (c.on) H.ajoute(x, y - 18, 26, C.CY, 0.45 + Math.sin(tm * 4) * 0.1, D.DECOR_HALO);
  };

  // Bout du ponton (chapitre 1, niveau 1) : pas de portail magique, une bitte d'amarrage en bois
  // et son cordage ; c'est là que Kaïren s'attache à la corde et plonge (scène c1_quai:apres)
  COA.dessinerBoutPonton = function (g, fx, H, tm, P) {
    const x = P.x + 22, y = P.y;
    H.ajoute(x, y - 16, 40, [255, 214, 150], 0.18, D.DECOR_HALO);
    g.fillStyle(0x2c1d12, 1); g.fillRect(x - 7, y - 30, 14, 30);
    g.fillStyle(0x7a5332, 1); g.fillRect(x - 6, y - 29, 12, 29);
    g.fillStyle(0xa47a4e, 1); g.fillRect(x - 6, y - 29, 3, 29);
    g.fillStyle(0x4a3220, 1); g.fillRect(x - 8, y - 33, 16, 5);
    g.lineStyle(2, 0xaa8858, 1);                      // cordage enroulé autour de la bitte
    for (let i = 0; i < 3; i++) g.strokeEllipse(x, y - 12 - i * 4, 18, 5);
    g.lineStyle(2, 0xaa8858, 1); g.beginPath(); g.moveTo(x - 8, y - 10); g.lineTo(x - 26, y - 1); g.strokePath();
  };

  // Portail : g = Graphics normal, fx = Pinceau en mode lumière
  COA.dessinerPortail = function (g, fx, H, tm, P) {
    const x = P.x, y = P.y - 36;
    H.ajoute(x, y, 70, C.CY, 0.35, D.DECOR_HALO); H.ajoute(x, y, 34, C.CW, 0.45, D.DECOR_HALO);
    g.fillRadialGradient(x, y, 4, 34, [{ color: 0xe6faff, alpha: 0.95 }, { color: 0x4fbeff, alpha: 0.5, offset: 0.5 }, { color: 0x143c5a, alpha: 0.2, offset: 1 }]);
    g.fillEllipse(x, y, 66 * 0.66, 66);
    g.fillStyle(0x2a3a44, 1); g.fillRoundedRect(x - 30, y + 30, 60, 7, 3);
    fx.save(); fx.translate(x, y); fx.scale(0.66, 1);
    for (let i = 0; i < 4; i++) { fx.strokeStyle = i % 2 ? 'rgba(160,230,255,.8)' : 'rgba(79,190,255,.7)'; fx.lineWidth = 2.5; fx.beginPath(); const a = tm * (1.4 + i * 0.4) * (i % 2 ? -1 : 1) + i; fx.arc(0, 0, 36 + i * 2, a, a + 2.2); fx.stroke(); }
    fx.restore();
  };
})();

/* Insert de l'E01 (script séq. 1, vidéo 1:46) : la boussole d'Elya dans la main gantée de Kaïren,
   « E. Sol » gravé dessus. Pixel art 64 px dessiné une fois, rendu en image (data URL). */
(function () {
  let url = null;
  COA.vignetteBoussole = function () {
    if (url) return url;
    const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // planches du ponton
    for (let y = 0; y < N; y += 8) { R(0, y, N, 8, (y / 8) % 2 ? '#a5835c' : '#9a7852'); R(0, y + 7, N, 1, '#6e5236'); }
    for (let i = 0; i < 9; i++) R((i * 23) % 60, (i * 13) % 56 + 3, 3, 1, '#7d6142');
    // main gantée (cuir sombre), doigts autour du boîtier
    const disque = (cx, cy, r, col) => { g.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r)); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } };
    disque(30, 44, 20, '#2b211c'); disque(30, 44, 18, '#3d2f27');
    R(8, 50, 14, 12, '#3d2f27'); R(48, 30, 8, 16, '#3d2f27'); R(50, 32, 5, 12, '#4c3a30');
    // boîtier en laiton
    disque(31, 36, 17, '#4a3410'); disque(31, 36, 16, '#a07a30'); disque(31, 36, 14, '#c99a44'); disque(29, 33, 9, '#d8ae58');
    R(28, 17, 7, 3, '#4a3410'); R(29, 15, 5, 3, '#a07a30'); R(30, 13, 3, 3, '#4a3410'); R(31, 14, 1, 1, '#c99a44');   // bélière
    // gravure « E. SOL »
    const t = document.createElement('canvas'); t.width = 40; t.height = 12; const tg = t.getContext('2d');
    tg.fillStyle = '#000'; tg.font = 'bold 9px Georgia, serif'; tg.textAlign = 'center'; tg.textBaseline = 'middle'; tg.fillText('E. SOL', 20, 6.5);
    const d = tg.getImageData(0, 0, 40, 12).data;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 40; x++) if (d[(y * 40 + x) * 4 + 3] > 110) { R(11 + x, 31 + y, 1, 1, '#6a4a18'); if (y < 11) R(11 + x, 32 + y, 1, 1, '#e8c47a'); }
    for (let y = 0; y < 12; y++) for (let x = 0; x < 40; x++) if (d[(y * 40 + x) * 4 + 3] > 110) R(11 + x, 31 + y, 1, 1, '#6a4a18');
    // pouce par-dessus le bord
    R(44, 44, 9, 6, '#2b211c'); R(45, 45, 7, 4, '#3d2f27'); R(50, 45, 3, 3, '#d9a37e');
    return (url = c.toDataURL());
  };
})();
