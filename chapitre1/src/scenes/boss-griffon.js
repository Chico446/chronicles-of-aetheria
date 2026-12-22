/* =====================================================================
   BOSS DES ÎLES CÉLESTES : LE GRIFFON D'ORAGE
   Arène : 3 îles au-dessus du vide (niveaux/arene2.tmj, objet Tiled « griffon »).
   - Il vole hors de portée, puis enchaîne : PLONGEON sur Kaïren, rafale de PLUMES,
     SOUFFLE (ses ailes poussent Kaïren vers le vide).
   - Après un plongeon réussi au sol, il reste planté, épuisé : sa plume-cœur
     brille, c'est le moment de frapper. Sinon, les coups ne l'atteignent pas.
   - Phase 2 (2/3 des PV) : souffles plus fréquents, 5 plumes.
   - Phase 3 (1/3 des PV) : double plongeon, plus rapide.
   Chiffres : COA.R.GRIFFON (src/reglages.js).
   ===================================================================== */
(function () {
  const C = COA.C, approach = COA.approach, clamp = COA.clamp, ov = COA.ov;
  const P = COA.SceneJeu.prototype;
  const ORAGE = [255, 220, 90], CIEL = [170, 220, 255];
  COA.R.GRIFFON = COA.R.GRIFFON || {
    PV: 40,
    VOL: 2.0,               // temps de vol avant l'attaque suivante (s)
    VISE: 0.65,             // il vise (yeux rouges) avant de plonger (s)
    VITESSE_PLONGEON: 430, VITESSE_PLONGEON_ENRAGE: 520,
    EPUISE: 2.4, EPUISE_ENRAGE: 1.9,   // au sol, vulnérable (s)
    PLUMES: 3, PLUMES_ENRAGE: 5, VITESSE_PLUME: 230,
    SOUFFLE: 2.2, SOUFFLE_FORCE: 300   // durée (s) et poussée (px/s)
  };
  const RG = () => COA.R.GRIFFON;

  COA.BOSS_INFO = COA.BOSS_INFO || {};
  COA.BOSS_INFO.griffon = {
    nom: "Griffon d'Orage",
    conseils: ['Il <b>plonge</b> sur toi : ses yeux rougissent juste avant, écarte-toi au dash.',
      'Ses <b>plumes</b> volent vers toi : saute ou frappe-les avec l\'épée.',
      'Quand il <b>bat des ailes</b>, le vent te pousse vers le vide : avance contre le vent.',
      'Après un plongeon, il reste <b>planté au sol, épuisé</b> : frappe sa plume-cœur !'],
    image: () => { const G = COA.defSpriteEnnemi && COA.defSpriteEnnemi('griffon'); return G && { png: G.png, l: 96, h: 96, n: 10, i: 4 }; }
  };

  P.creerGriffon = function (o) {
    this.boss = {
      kind: 'griffon', x: o.x - 30, y: o.y - 120, w: 60, h: 44, dir: -1, pv: COA.pvBoss(RG().PV), max: COA.pvBoss(RG().PV),
      t: 0, st: 'attente', stT: 99, flash: 0, phase: 1, suite: 0, plongeons: 0, sol: o.y, cx0: o.x
    };
    this.plumes = [];
  };

  const ATTAQUES = [['plongeon', 'plumes', 'plongeon', 'plumes'], ['plongeon', 'souffle', 'plumes', 'plongeon', 'souffle'], ['plongeon', 'plumes', 'souffle', 'plongeon']];

  P.updGriffon = function (dt) {
    const b = this.boss, k = this.pl, R = RG(), T = COA.R.TUILE, at = this.niv.at;
    b.t += dt; b.flash = Math.max(0, b.flash - dt); b.stT -= dt;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, px = k.x + k.w / 2, py = k.y + k.h / 2, enrage = b.phase === 3;
    const hautVol = 70 + Math.sin(b.t * 1.7) * 14;
    const versHaut = (tx, v) => { const dx = tx - cx, dy = hautVol - cy, d = Math.hypot(dx, dy) || 1; b.x += dx / d * Math.min(d, v * dt); b.y += dy / d * Math.min(d, v * dt); };
    switch (b.st) {
      case 'attente':
        if (this.etat === 'play' && b.stT <= 0) { b.st = 'vol'; b.stT = 1.2; COA.SFX.grognement(); }
        versHaut(this.MAPW / 2, 120);
        break;
      case 'vol': {
        const tx = clamp(px + Math.sin(b.t * 0.9) * 120, 80, this.MAPW - 80);
        versHaut(tx, 150); b.dir = px < cx ? -1 : 1;
        if (b.stT <= 0 && !k.dead) {
          const L = ATTAQUES[b.phase - 1], a = L[b.suite % L.length]; b.suite++;
          if (a === 'plongeon') { b.st = 'vise'; b.stT = enrage ? R.VISE * 0.75 : R.VISE; b.plongeons = enrage ? 2 : 1; COA.SFX.cri('griffon'); }
          else if (a === 'plumes') { b.st = 'plumes'; b.stT = 0.9; b.lance = false; }
          else { b.st = 'souffle'; b.stT = R.SOUFFLE; b.dir = px < this.MAPW / 2 ? -1 : 1; b.cote = b.dir < 0 ? this.MAPW - 90 : 90; }
        }
        break;
      }
      case 'vise':
        b.dir = px < cx ? -1 : 1; b.x += (px - cx) * Math.min(1, dt * 2) * 0.5;
        if (b.stT <= 0) {
          b.st = 'plongeon'; b.stT = 1.6;
          const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1, v = enrage ? R.VITESSE_PLONGEON_ENRAGE : R.VITESSE_PLONGEON;
          b.vx = dx / d * v; b.vy = Math.max(0.35, dy / d) * v; this.shake(3);
        }
        break;
      case 'plongeon': {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (Math.random() < 0.7) this.part({ x: cx - b.vx * 0.04, y: cy - b.vy * 0.04, life: 0.3, s: 2.5, c: CIEL, dr: 0.9 });
        const pied = b.y + b.h, tx = Math.floor(cx / T), ty = Math.floor((pied + 2) / T);
        if (at(tx, ty) === 1 || at(tx, ty) === 2) {
          // il se plante dans l'île : épuisé
          b.y = ty * T - b.h; b.plongeons--; this.shake(10); this.figer(0.06); COA.SFX.choc(); this.dust(cx, ty * T, 18);
          this.burst(cx + b.dir * 20, ty * T, 16, ORAGE, 220);
          if (b.plongeons > 0) { b.st = 'remonte'; b.stT = 0.5; }
          else { b.st = 'pose'; b.stT = enrage ? R.EPUISE_ENRAGE : R.EPUISE; if (!this.astuceGriffon) { this.astuceGriffon = true; COA.ui.toast('Il est épuisé : frappe sa plume-cœur !', true); } }
        } else if (b.stT <= 0 || pied > this.MAPH - 10) { b.st = 'remonte'; b.stT = 1.5; }
        break;
      }
      case 'remonte':
        versHaut(cx, 260);
        if (b.stT <= 0 || cy < hautVol + 10) {
          if (b.plongeons > 0) { b.st = 'vise'; b.stT = RG().VISE * 0.6; } else { b.st = 'vol'; b.stT = R.VOL * (enrage ? 0.7 : 1); }
        }
        break;
      case 'pose':
        if (Math.random() < 0.08) this.part({ x: cx + (Math.random() - .5) * 40, y: b.y + 4, vy: -30, life: 0.6, s: 2, c: [230, 230, 240], glow: false, dr: 1 });
        if (b.stT <= 0) { b.st = 'envol'; b.stT = 0.45; COA.SFX.dj(); this.burst(cx, b.y + b.h, 14, CIEL, 160); }
        break;
      case 'envol':
        b.y -= 160 * dt;
        if (b.stT <= 0) { b.st = 'vol'; b.stT = R.VOL * (enrage ? 0.7 : 1); }
        break;
      case 'plumes':
        versHaut(cx, 60); b.dir = px < cx ? -1 : 1;
        if (!b.lance && b.stT < 0.5) {
          b.lance = true; const n = b.phase >= 2 ? R.PLUMES_ENRAGE : R.PLUMES, base = Math.atan2(py - cy, px - cx);
          for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.22; this.plumes.push({ x: cx + b.dir * 20, y: cy, vx: Math.cos(a) * R.VITESSE_PLUME, vy: Math.sin(a) * R.VITESSE_PLUME, t: 0 }); }
          COA.SFX.swing(3);
        }
        if (b.stT <= 0) { b.st = 'vol'; b.stT = R.VOL * 0.8; }
        break;
      case 'souffle': {
        // il se place sur un côté et bat des ailes : vent horizontal vers l'autre côté
        const dx = b.cote - cx; b.x += clamp(dx, -200 * dt, 200 * dt); b.y += (110 - cy) * Math.min(1, dt * 3);
        b.dir = b.cote < this.MAPW / 2 ? 1 : -1;
        if (Math.abs(dx) < 10) {
          if (!k.dead && !k.dashT) { k.vx += b.dir * R.SOUFFLE_FORCE * dt * 6; k.vx = clamp(k.vx, -460, 460); this.kZone.body.setVelocity(k.vx, k.vy); }
          if (Math.random() < 0.9) this.part({ x: b.dir > 0 ? this.cam.x : this.cam.x + this.W, y: this.cam.y + Math.random() * this.H, vx: b.dir * (380 + Math.random() * 200), life: 1.2, s: 2, c: [235, 245, 255], glow: false, dr: 1 });
          if (!this.astuceSouffle) { this.astuceSouffle = true; COA.ui.toast('Le vent te pousse : avance contre lui !'); }
        } else b.stT += dt;  // le souffle commence quand il est en place
        if (b.stT <= 0) { b.st = 'vol'; b.stT = R.VOL; }
        break;
      }
      case 'vaincu':
        b.y = Math.min(b.y + 120 * dt, b.sol - b.h);
        if (Math.random() < 0.3) this.part({ x: cx + (Math.random() - .5) * 60, y: b.y + Math.random() * 40, vy: -50, life: 0.8, s: 2, c: ORAGE, dr: 1 });
        break;
    }
    // plumes (projectiles)
    for (const p of this.plumes) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t > 4 || at(Math.floor(p.x / T), Math.floor(p.y / T)) === 1) p.fini = true;
      if (k.atkT > 0) { const big = k.combo === 3, w = big ? 46 : 36, hb = { x: k.face > 0 ? k.x + k.w - 4 : k.x - w + 4, y: k.y - 2, w, h: 34 }; if (ov(hb, { x: p.x - 6, y: p.y - 6, w: 12, h: 12 })) { p.fini = true; this.burst(p.x, p.y, 8, C.CY, 140); } }
    }
    this.plumes = this.plumes.filter(p => { if (p.fini && p.spr) p.spr.destroy(); return !p.fini; });
  };

  P.frapperGriffon = function (k, hb, big) {
    const b = this.boss;
    if (b.st === 'vaincu' || k.hit.has(b) || !ov(hb, b)) return;
    k.hit.add(b);
    if (b.st === 'pose') {
      b.pv = Math.max(0, b.pv - (COA.dmgBase() + (big ? 1 : 0))); b.flash = 0.12;
      const hx = b.x + b.w / 2, hy = b.y + b.h / 2;
      this.figer(big ? 0.1 : 0.06); this.shake(big ? 6 : 3); COA.SFX.coeur(); this.burst(hx, hy, big ? 22 : 12, ORAGE, big ? 260 : 180);
      COA.ui.majBarreBoss(b);
      if (b.pv <= 0) return this.vaincreGriffon();
      if (b.phase === 1 && b.pv <= b.max * 2 / 3) { b.phase = 2; b.suite = 0; COA.ui.toast("Le ciel s'assombrit…", true); }
      else if (b.phase === 2 && b.pv <= b.max / 3) { b.phase = 3; b.suite = 0; COA.ui.toast("Le Griffon d'Orage enrage !", true); this.shake(8); }
    } else {
      COA.SFX.armure(); this.burst(k.face > 0 ? b.x : b.x + b.w, k.y + 12, 8, CIEL, 160);
      if (!this.astuceGriffon2) { this.astuceGriffon2 = true; COA.ui.toast('Il esquive en vol : attends qu\'il se plante au sol'); }
    }
  };

  P.vaincreGriffon = function () {
    const b = this.boss, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    b.st = 'vaincu'; this.run.kills++;
    this.plumes.forEach(p => p.spr && p.spr.destroy()); this.plumes = [];
    COA.SFX.kill(); COA.SFX.defaite('griffon'); this.shake(14); this.figer(0.25);
    this.burst(cx, cy, 70, ORAGE, 320); this.burst(cx, cy, 30, CIEL, 220);
    for (let i = 0; i < 25; i++) this.orbs.push({ x: cx, y: cy, vx: (Math.random() - .5) * 320, vy: -160 - Math.random() * 260, t: 0 });
    COA.ui.toast("Le Griffon d'Orage est vaincu !", true);
    this.time.delayedCall(2600, () => this.victoireBoss());
  };

  P.contactGriffon = function (k, hb) {
    const b = this.boss;
    if (['plongeon', 'vise', 'vol', 'remonte'].includes(b.st) && ov(hb, { x: b.x + 8, y: b.y + 6, w: b.w - 16, h: b.h - 8 })) this.hurt(k, b.x + b.w / 2);
    for (const p of this.plumes) if (!p.fini && ov(hb, { x: p.x - 5, y: p.y - 5, w: 10, h: 10 })) { p.fini = true; this.hurt(k, p.x, -260); break; }
  };

  function flash(sp, f) { if (f && !COA.calme()) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else if (f) sp.setTint(0xff9a9a).setTintMode(Phaser.TintModes.MULTIPLY); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); }
  P.dessinerGriffon = function (Hl) {
    const b = this.boss, D = COA.PROF, S = COA.defSpriteEnnemi('griffon');
    if (!b || !S || !this.textures.exists('px-griffon')) return;
    if (!b.spr || !b.spr.scene) { b.spr = this.add.sprite(0, 0, 'px-griffon', 0).setOrigin(0.5, 0.5).setDepth(D.OBJETS); this.textures.get('px-griffon').setFilter(Phaser.Textures.FilterMode.NEAREST); }
    const A = S.anims, st = b.st, cx = b.x + b.w / 2;
    const f = st === 'vise' ? A.vise[0] : st === 'plongeon' ? A.plongeon[0] : st === 'souffle' ? A.souffle[0] : st === 'plumes' ? A.plumes[0]
      : st === 'pose' ? A.pose[0] : st === 'vaincu' ? A.vaincu[0] : A.vol[Math.floor(b.t * (st === 'souffle' ? 16 : 9)) % 4];
    // posé : le bas du dessin (y = 92 dans le cadre de 96) sur le sol ; en vol : centré sur la boîte
    const y = st === 'pose' || st === 'vaincu' ? b.y + b.h - 44 : b.y + b.h / 2;
    const flip = st === 'plongeon' ? b.vx < 0 : b.dir < 0;
    b.spr.setVisible(true).setFrame(f).setPosition(Math.round(cx), Math.round(y)).setFlipX(flip);
    if (st === 'souffle') b.spr.setFrame(Math.floor(b.t * 10) % 2 ? A.souffle[0] : A.vol[0]);
    flash(b.spr, b.flash > 0);
    if (st === 'vise') Hl.ajoute(cx + b.dir * 22, b.y + 2, 16, [255, 70, 70], 0.7, D.OBJETS_HALO_AVANT);
    if (st === 'pose') { const p = 0.5 + 0.35 * Math.sin(this.tm * 12); Hl.ajoute(cx + (flip ? -8 : 8), b.y + b.h - 18, 26, ORAGE, p, D.OBJETS_HALO_AVANT); }
    Hl.ajoute(cx, b.y + b.h / 2, 60, b.phase === 3 ? [255, 200, 60] : CIEL, b.phase === 3 ? 0.22 : 0.12, D.OBJETS_HALO);
    // plumes
    const SP = COA.defSpriteEnnemi('plume');
    for (const p of this.plumes) {
      if (!p.spr) { p.spr = this.add.sprite(0, 0, 'px-plume', 0).setDepth(D.OBJETS + 0.1); this.textures.get('px-plume').setFilter(Phaser.Textures.FilterMode.NEAREST); }
      p.spr.setPosition(Math.round(p.x), Math.round(p.y)).setFrame(Math.floor(p.t * 12) % 4);
      Hl.ajoute(p.x, p.y, 10, CIEL, 0.4, D.OBJETS_HALO);
    }
  };
})();
