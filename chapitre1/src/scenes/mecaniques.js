/* =====================================================================
   MÉCANIQUES DES MONDES : ajoutées à la scène de jeu (SceneJeu).
   Objets Tiled reconnus (calque « Objets ») :
   - plateforme : propriété « mode » =
       mobile  (aller-retour : dx, dy en pixels, duree en s, phase 0..1, largeur en tuiles)
       fragile (s'effrite après le contact puis repousse)        largeur
       rebond  (champignon, ressort, bulle : propulse Kaïren)     largeur
       spectre (apparaît / disparaît en rythme : phase 0 ou 1)  largeur
       coule   (s'enfonce quand Kaïren est dessus : dy = profondeur max) largeur
       echo    (coquillages-échos, chapitre 2 : invisibles ; une Onde de choc proche les fait chanter,
                ils deviennent solides ECHO_DUREE s, comme le son qu'ils gardent)   largeur
   - courant : rectangle ; force_x, force_y (-1..1). Courant d'air ou marin.
   - sable / glace : rectangle posé sur le sol (sable mouvant, sol glissant).
   - geyser : point au sol ; hauteur (px), phase (0..1). Jaillit à intervalle.
   - tombe : point au plafond ; tombe quand Kaïren passe dessous (glaçon, stalactite…).
   Les chiffres se règlent dans src/reglages.js (COA.R.MECA).
   ===================================================================== */
(function () {
  const C = COA.C, approach = COA.approach, clamp = COA.clamp, ov = COA.ov;
  const P = COA.SceneJeu.prototype, T = () => COA.R.TUILE, M = () => COA.R.MECA;
  // Images de la feuille de tuiles du monde (voir assets/mondes/source/mondes.py)
  const IM = { FRAG: 22, FRAG_CASSE: 23, MOB_G: 24, MOB: 25, MOB_D: 26, REB: 27, REB_ECRASE: 28, TOMBE: 29, ZONE: 30 };

  /* ---------- Création (appelée par resetWorld) ---------- */
  P.creerMecaniques = function () {
    (this.plats || []).forEach(p => { p.zone.destroy(); p.sprs.forEach(s => s.destroy()); });
    (this.tombes || []).forEach(t => t.spr && t.spr.destroy());
    (this.zonesSpr || []).forEach(s => s.destroy());
    if (this.platCol) { this.physics.world.removeCollider(this.platCol); this.platCol = null; }
    this.plats = []; this.zones = []; this.geysers = []; this.tombes = []; this.zonesSpr = [];
    const tt = T(), prop = COA.prop;
    for (const o of this.niv.objets) {
      if (o.type === 'plateforme') {
        const mode = prop(o.o, 'mode', 'mobile'), n = prop(o.o, 'largeur', mode === 'mobile' || mode === 'coule' ? 2 : 1);
        const x = Math.round(o.x / tt) * tt - (n * tt) / 2 + (n % 2 ? tt / 2 : 0), y = Math.round(o.y / tt) * tt;
        const p = { mode, n, x0: x, y0: y, x, y, w: n * tt, h: 12, dx: prop(o.o, 'dx', 0), dy: prop(o.o, 'dy', 0), duree: prop(o.o, 'duree', 3), phase: prop(o.o, 'phase', 0), vx: 0, vy: 0, t: 0, etat: 'ok', etatT: 0, ecrase: 0, sprs: [] };
        p.zone = this.add.zone(x + p.w / 2, y + p.h / 2, p.w, p.h);
        this.physics.add.existing(p.zone);
        const b = p.zone.body; b.setAllowGravity(false).setImmovable(true);
        if (mode === 'echo') { p.etat = 'cachee'; p.echoT = 0; p.echoAttente = 0; b.enable = false; }
        b.checkCollision.down = false; b.checkCollision.left = false; b.checkCollision.right = false;
        this.plats.push(p);
      } else if (o.type === 'courant' || o.type === 'sable' || o.type === 'glace') {
        const w = o.o.width || tt * 3, h = o.o.height || tt * 3;
        this.zones.push({ type: o.type, x: o.x, y: o.y, w, h, fx: prop(o.o, 'force_x', 0), fy: prop(o.o, 'force_y', o.type === 'courant' ? -1 : 0), ph: Math.random() * 10 });
      } else if (o.type === 'geyser') {
        this.geysers.push({ x: o.x, y: o.y, hauteur: prop(o.o, 'hauteur', 150), phase: prop(o.o, 'phase', 0), h: 0 });
      } else if (o.type === 'tombe') {
        this.tombes.push({ x0: o.x, y0: o.y, x: o.x, y: o.y, vy: 0, etat: 'accroche', etatT: 0 });
      }
    }
    if (this.plats.length && this.kZone) this.platCol = this.physics.add.collider(this.kZone, this.plats.map(p => p.zone));
    this.colPlatsAttente = !this.kZone && this.plats.length > 0;
  };

  // Kaïren est-il posé sur cette plate-forme ?
  function surPlat(k, p) { return p.etat !== 'cachee' && p.etat !== 'tombee' && Math.abs(k.y + k.h - p.y) < 3 && k.x + k.w > p.x + 2 && k.x < p.x + p.w - 2 && k.vy >= -1; }
  P.platSousKairo = function (k) { for (const p of this.plats || []) if (surPlat(k, p)) return p; return null; };

  /* ---------- Mise à jour (appelée à chaque image, avant Kaïren) ---------- */
  P.updMecaniques = function (dt) {
    const k = this.pl, R = M(), tt = T();
    if (this.colPlatsAttente && this.kZone) { this.platCol = this.physics.add.collider(this.kZone, this.plats.map(p => p.zone)); this.colPlatsAttente = false; }
    for (const p of this.plats) {
      p.t += dt; p.ecrase = Math.max(0, p.ecrase - dt);
      const b = p.zone.body, sur = !k.dead && surPlat(k, p);
      let nx = p.x, ny = p.y;
      if (p.mode === 'mobile') {
        const s = (1 - Math.cos((p.t / p.duree + p.phase * 2) * Math.PI)) / 2;
        nx = p.x0 + p.dx * s; ny = p.y0 + p.dy * s;
      } else if (p.mode === 'coule') {
        const prof = p.dy || 64;
        ny = sur ? Math.min(p.y0 + prof, p.y + 38 * dt) : Math.max(p.y0, p.y - 55 * dt);
      } else if (p.mode === 'fragile') {
        if (p.etat === 'ok' && sur) { p.etat = 'craque'; p.etatT = R.FRAGILE_AVANT; COA.SFX.secret && 0; }
        else if (p.etat === 'craque') { p.etatT -= dt; if (Math.random() < 0.3) this.dust(p.x + Math.random() * p.w, p.y + 6, 1); if (p.etatT <= 0) { p.etat = 'tombee'; p.etatT = R.FRAGILE_RETOUR; b.enable = false; this.burst(p.x + p.w / 2, p.y + 6, 12, [230, 230, 240], 120, { glow: false, g: 500 }); } }
        else if (p.etat === 'tombee') { p.etatT -= dt; if (p.etatT <= 0 && !ov({ x: k.x, y: k.y, w: k.w, h: k.h }, { x: p.x, y: p.y - 4, w: p.w, h: p.h + 8 })) { p.etat = 'ok'; b.enable = true; } }
      } else if (p.mode === 'spectre') {
        const per = R.SPECTRE_PERIODE, c = ((p.t + p.phase * per) % (2 * per)), vis = c < per;
        p.alerte = vis && c > per - 0.7;
        if (vis && p.etat === 'cachee' && !ov({ x: k.x, y: k.y, w: k.w, h: k.h }, { x: p.x, y: p.y - 4, w: p.w, h: p.h + 8 })) { p.etat = 'ok'; b.enable = true; }
        else if (!vis && p.etat !== 'cachee') { p.etat = 'cachee'; b.enable = false; }
      } else if (p.mode === 'rebond') {
        if (sur && k.vyAvant >= 0) { p.ecrase = 0.15; this.rebondir(k, p); }
      } else if (p.mode === 'echo') {
        if (p.echoAttente > 0) {   // le son revient un peu plus tard, comme dans l'abri des échos
          p.echoAttente -= dt;
          if (p.echoAttente <= 0) { p.echoT = R.ECHO_DUREE; if (p.etat === 'cachee') { p.etat = 'ok'; b.enable = true; } this.burst(p.x + p.w / 2, p.y + 4, 14, [210, 250, 255], 120, { g: 0 }); if (COA.SFX.echo) COA.SFX.echo(); }
        } else if (p.echoT > 0) {
          p.echoT -= dt; p.alerte = p.echoT < 0.9;
          if (p.echoT <= 0) { p.etat = 'cachee'; b.enable = false; this.burst(p.x + p.w / 2, p.y + 4, 8, [150, 220, 235], 80, { g: 200 }); }
        }
      }
      // vitesse du corps = déplacement voulu (pour des collisions propres)
      if (b.enable) b.setVelocity((nx - p.x) / dt, (ny - p.y) / dt);
      p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt;
      p.x = nx; p.y = ny;
      if (!b.enable) b.reset(p.x + p.w / 2, p.y + p.h / 2);
    }
    // Geysers
    for (const g of this.geysers) {
      const per = R.GEYSER_PERIODE, c = ((this.tm + g.phase * per) % per);
      g.actif = c < R.GEYSER_ACTIF; g.alerte = !g.actif && c > per - 0.7;
      g.h = g.actif ? Math.min(g.hauteur, g.h + 900 * dt) : Math.max(0, g.h - 600 * dt);
      if (g.alerte && Math.random() < 0.4) this.part({ x: g.x + (Math.random() - .5) * 18, y: g.y - 2, vy: -60 - Math.random() * 60, life: 0.4, s: 2, c: this.couleurDanger(), g: 100 });
      if (g.h > 10 && !k.dead && ov({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 }, { x: g.x - 12, y: g.y - g.h, w: 24, h: g.h })) { if (COA.aCapacite && COA.aCapacite('braise')) { if (!k.dashT) { k.vy = -COA.R.CAPA.BRAISE; k.air = 0; k.airDash = 1; this.kZone.body.setVelocity(k.vx, k.vy); } } else { this.causeCoup = 'Geyser'; this.hurt(k, g.x, -520); } }
      if (g.h > 10 && Math.random() < 0.6) this.part({ x: g.x + (Math.random() - .5) * 20, y: g.y - g.h + Math.random() * 20, vy: -80, vx: (Math.random() - .5) * 60, life: 0.35, s: 3, c: this.couleurDanger(), g: 300 });
    }
    // Objets qui tombent
    for (const o of this.tombes) {
      if (o.etat === 'accroche') { if (!k.dead && Math.abs(k.x + k.w / 2 - o.x) < 26 && k.y > o.y && k.y - o.y < 330) { o.etat = 'tremble'; o.etatT = R.TOMBE_DELAI; } }
      else if (o.etat === 'tremble') { o.etatT -= dt; if (o.etatT <= 0) { o.etat = 'chute'; o.vy = 0; } }
      else if (o.etat === 'chute') {
        o.vy = Math.min(o.vy + 1800 * dt, 800); o.y += o.vy * dt;
        if (!k.dead && ov({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 }, { x: o.x - 7, y: o.y + 4, w: 14, h: 22 })) { this.hurt(k, o.x, -300); o.etat = 'casse'; o.etatT = R.TOMBE_RETOUR; this.burst(o.x, o.y + 20, 10, [220, 230, 240], 140, { glow: false, g: 500 }); }
        else if (this.niv.at(Math.floor(o.x / tt), Math.floor((o.y + 28) / tt)) === 1 || o.y > this.MAPH) { o.etat = 'casse'; o.etatT = R.TOMBE_RETOUR; this.burst(o.x, o.y + 24, 10, [220, 230, 240], 140, { glow: false, g: 500 }); this.shake(2); }
      } else { o.etatT -= dt; if (o.etatT <= 0) { o.etat = 'accroche'; o.y = o.y0; } }
    }
  };
  // Onde de choc près des coquillages-échos : ils chantent, puis gardent le son en marche solide (COA.R.MECA.ECHO_*)
  const onde0 = P.ondeDeChoc;
  P.ondeDeChoc = function (k) {
    onde0.call(this, k);
    const R = M(), cx = k.x + k.w / 2, cy = k.y + k.h / 2;
    for (const p of this.plats || []) if (p.mode === 'echo' && Math.hypot(p.x + p.w / 2 - cx, p.y - cy) < R.ECHO_RAYON) { if (p.echoT > 0) p.echoT = R.ECHO_DUREE; else p.echoAttente = R.ECHO_DELAI; }
  };
  P.couleurDanger = function () { const c = this.mondeCfg && this.mondeCfg.lueur_danger; return c || [255, 140, 60]; };

  P.rebondir = function (k, p) {
    k.vy = -M().REBOND; k.air = 0; k.airDash = 1; k.coyote = 0; k.onGround = false; k.sq = 1.35;
    this.kZone.body.setVelocity(k.vx, k.vy); COA.SFX.dj(); this.burst(p.x + p.w / 2, p.y, 14, C.CW, 160);
    if (!this.astuceRebond) { this.astuceRebond = true; COA.ui.toast('Rebond ! Maintiens SAUT pour aller plus haut'); }
  };

  /* ---------- Effets sur Kaïren (appelé par updPlayer) ---------- */
  // Zones où se trouve Kaïren : { sable, glace, courant: {fx, fy} }
  P.zonesKairo = function (k) {
    const r = { sable: false, glace: false, fx: 0, fy: 0 }, box = { x: k.x, y: k.y, w: k.w, h: k.h + 2 };
    for (const z of this.zones || []) if (ov(box, z)) { if (z.type === 'courant') { r.fx += z.fx; r.fy += z.fy; } else r[z.type] = true; }
    return r;
  };
  P.appliquerCourants = function (k, z, dt) {
    const R = M();
    if (z.fy) { k.vy = clamp(k.vy + z.fy * R.COURANT * dt, -R.COURANT_MAX, COA.R.CHUTE_MAX); if (z.fy < 0) { k.airDash = 1; } }
    if (z.fx) k.vx = clamp(k.vx + z.fx * R.COURANT * 0.5 * dt, -R.COURANT_MAX, R.COURANT_MAX);
  };

  /* ---------- Affichage ---------- */
  P.dessinerMecaniques = function (Hl, ox, oy) {
    const D = COA.PROF, key = this.cleTuiles, tex = key && this.textures.exists(key), W = this.W, H = this.H, tm = this.tm;
    const inView = (x, w) => x + w > ox - 40 && x < ox + W + 40;
    if (!this.gEcho) this.gEcho = this.add.graphics().setDepth(D.TERRAIN + 0.3);
    this.gEcho.clear();
    for (const p of this.plats) {
      const vis = p.etat !== 'tombee' && (p.etat !== 'cachee');
      while (p.sprs.length < p.n) p.sprs.push(tex ? this.add.sprite(0, 0, key, IM.MOB).setOrigin(0, 0).setDepth(D.TERRAIN + 0.2) : this.add.rectangle(0, 0, 32, 12, 0xcccccc).setOrigin(0, 0).setDepth(D.TERRAIN + 0.2));
      const montre = inView(p.x, p.w);
      p.sprs.forEach((s, i) => {
        if (!montre) { s.setVisible(false); return; }
        let f = IM.MOB, a = 1, dy = -2;
        if (p.mode === 'mobile' || p.mode === 'coule') f = p.n === 1 ? IM.MOB : i === 0 ? IM.MOB_G : i === p.n - 1 ? IM.MOB_D : IM.MOB;
        else if (p.mode === 'fragile') { f = p.etat === 'craque' ? IM.FRAG_CASSE : IM.FRAG; }
        else if (p.mode === 'spectre') { f = IM.FRAG; a = p.etat === 'cachee' ? 0.12 : p.alerte ? (Math.sin(tm * 30) > 0 ? 0.9 : 0.3) : 0.9; }
        else if (p.mode === 'rebond') { f = p.ecrase > 0 ? IM.REB_ECRASE : IM.REB; dy = p.h - 32; }
        else if (p.mode === 'echo') { f = IM.FRAG; a = p.etat === 'cachee' ? 0.16 + 0.06 * Math.sin(tm * 3 + p.x) : p.alerte ? (Math.sin(tm * 30) > 0 ? 1 : 0.35) : 1; }
        const tr = p.mode === 'fragile' && p.etat === 'craque' ? Math.round((Math.random() - .5) * 2) : 0;
        if (s.setFrame && tex) s.setFrame(f);
        s.setVisible(vis || p.mode === 'spectre' || p.mode === 'echo').setPosition(Math.round(p.x + i * 32 + tr), Math.round(p.y + dy)).setAlpha(a);
      });
      if (montre && (p.mode === 'mobile' || p.mode === 'coule')) Hl.ajoute(p.x + p.w / 2, p.y + 10, 16, C.CY, 0.15 + 0.1 * Math.sin(tm * 4), D.DECOR_HALO);
      if (montre && p.mode === 'spectre' && p.etat !== 'cachee') Hl.ajoute(p.x + p.w / 2, p.y + 4, p.w * 0.7, [140, 255, 210], 0.18, D.DECOR_HALO);
      if (montre && p.mode === 'echo') {   // coquillages : petite lueur quand ils gardent le son, à peine visible sinon
        Hl.ajoute(p.x + p.w / 2, p.y + 4, p.w * 0.7, [99, 217, 234], p.etat === 'cachee' ? 0.06 : 0.28, D.DECOR_HALO);
        if (this.gEcho) for (let i = 0; i < p.n * 2; i++) { const sx = p.x + 8 + i * 16, sy = p.y - 3, al = p.etat === 'cachee' ? 0.35 : 0.95; this.gEcho.fillStyle(0xf0e2cf, al).fillEllipse(sx, sy, 7, 4).fillStyle(0xd9a89a, al).fillRect(sx - 1, sy - 3, 2, 2); }
      }
    }
    // Zones : courants (traînées), sable et glace (surface)
    const pp = this.pDecor;
    let zi = 0;
    for (const z of this.zones) {
      if (!inView(z.x, z.w)) continue;
      if (z.type === 'courant') {
        for (let i = 0; i < Math.ceil(z.w * z.h / 2500); i++) {
          const h2 = COA.h2(i, z.x | 0), u = (h2 + tm * 0.6 * (z.fy ? 1 : 0.8)) % 1;
          const x = z.x + (z.fx ? ((COA.h2(i * 3, 7) + tm * 0.5 * Math.sign(z.fx)) % 1 + 1) % 1 * z.w : COA.h2(i * 5, z.y | 0) * z.w);
          const y = z.fy ? (z.fy < 0 ? z.y + z.h - u * z.h : z.y + u * z.h) : z.y + h2 * z.h;
          const lx = z.fx ? Math.sign(z.fx) * 12 : 0, ly = z.fy ? Math.sign(z.fy) * 12 : 0;
          pp.g.lineStyle(1.5, 0xe8f6ff, 0.45 * Math.sin(u * Math.PI)); pp.g.lineBetween(x, y, x + lx, y + ly);
        }
      } else if (tex) {
        for (let x = z.x; x < z.x + z.w; x += 32) {
          let s = this.zonesSpr[zi]; if (!s) s = this.zonesSpr[zi] = this.add.sprite(0, 0, key, IM.ZONE).setOrigin(0, 0);
          s.setTexture(key, IM.ZONE).setVisible(true).setDepth(z.type === 'sable' ? D.KAIRO + 0.05 : D.TERRAIN + 0.1)
            .setPosition(x, z.type === 'sable' ? z.y + z.h - 14 : z.y + z.h - 2).setCrop(0, 0, Math.min(32, z.x + z.w - x), 32);
          zi++;
        }
      }
    }
    for (; zi < this.zonesSpr.length; zi++) this.zonesSpr[zi].setVisible(false);
    // Geysers
    const fx = this.pFx, col = this.couleurDanger();
    for (const g of this.geysers) {
      if (!inView(g.x - 20, 40)) continue;
      if (g.alerte) Hl.ajoute(g.x, g.y - 4, 18, col, 0.4 + 0.3 * Math.sin(tm * 25), D.OBJETS_HALO);
      if (g.h > 2) {
        fx.g.fillStyle(COA.rgb(col), 0.75); fx.g.fillRect(g.x - 9 + Math.sin(tm * 30) * 1.5, g.y - g.h, 18, g.h);
        fx.g.fillStyle(0xffffff, 0.5); fx.g.fillRect(g.x - 3, g.y - g.h, 6, g.h);
        Hl.ajoute(g.x, g.y - g.h / 2, g.h / 2 + 20, col, 0.35, D.OBJETS_HALO);
      }
    }
    // Objets qui tombent
    for (const o of this.tombes) {
      if (!inView(o.x - 16, 32)) { if (o.spr) o.spr.setVisible(false); continue; }
      if (!o.spr && tex) o.spr = this.add.sprite(0, 0, key, IM.TOMBE).setOrigin(0.5, 0).setDepth(D.OBJETS);
      if (o.spr) o.spr.setVisible(o.etat !== 'casse').setPosition(Math.round(o.x + (o.etat === 'tremble' ? (Math.random() - .5) * 3 : 0)), Math.round(o.y));
    }
  };
})();
