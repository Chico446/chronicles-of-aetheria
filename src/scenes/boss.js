/* =====================================================================
   BOSS FINAL : LE GEÔLIER DE CRISTAL
   Ajoute ses règles à la scène de jeu (SceneJeu).
   - Phase 1 : marche, prépare (yeux rouges), charge. S'il percute un mur :
     CHOC, il est étourdi et sa cage s'ouvre : son cœur est visible.
   - Phase 2 (2/3 des PV) : ajoute des vagues de ronces qui sortent du sol.
   - Phase 3 (1/3 des PV) : enragé, charge aller-retour, plus de ronces.
   Seuls les coups portés quand le cœur est visible font des dégâts.
   Les chiffres se règlent dans src/reglages.js (COA.R.BOSS).
   Dans Tiled : un objet de type « geolier » posé sur le sol.
   ===================================================================== */
(function () {
  const C = COA.C, approach = COA.approach, ov = COA.ov;
  const P = COA.SceneJeu.prototype;
  const RB = () => COA.R.BOSS;
  const ROSE = [255, 90, 140];

  // Ronce : durées de chaque étape (s)
  const POUSSE = 0.15, PLEINE = 0.6, FLETRIT = 0.3;

  // Carte d'annonce (nom, conseils, image) : lue par src/interface.js
  COA.BOSS_INFO = COA.BOSS_INFO || {};
  COA.BOSS_INFO.geolier = {
    nom: 'Geôlier de Cristal',
    conseils: ['Il <b>charge</b> : saute par-dessus ou traverse-le au dash.', 'Il fait <b>jaillir des ronces</b> : le sol craque juste avant.', 'Quand il percute un mur, il est sonné et <b>montre son cœur</b> : frappe-le !'],
    image: () => { const G = COA.SPRITES_BOSS && COA.SPRITES_BOSS.geolier; return G && { png: G.png, l: G.l, h: G.h, n: 9, i: G.prepare }; }
  };

  /* ---------- Création (appelée par resetWorld) ---------- */
  P.creerBoss = function () {
    const ancien = this.boss;
    if (ancien) { if (ancien.col) this.physics.world.removeCollider(ancien.col); if (ancien.zone) ancien.zone.destroy(); if (ancien.spr) ancien.spr.destroy(); (ancien.sprs || []).forEach(x => x.destroy()); }
    (this.ronces || []).forEach(r => r.spr && r.spr.destroy());
    (this.plumes || []).forEach(r => r.spr && r.spr.destroy());
    this.ronces = []; this.plumes = []; this.boss = null;
    const o = this.niv.objets.find(o => o.type === 'geolier');
    const g = !o && this.niv.objets.find(o => o.type === 'griffon');
    if (g && this.creerGriffon) { this.creerGriffon(g); COA.ui.barreBoss(this.boss); return; }
    (this.sprChutes || []).forEach(x => x && x.destroy()); this.sprChutes = []; this.ondes = []; this.chutes = [];
    const m = !o && COA.BOSS_MONDES && this.niv.objets.find(o => COA.BOSS_MONDES[o.type]);
    if (m) { this.creerBossMonde(m); COA.ui.barreBoss(this.boss); return; }
    if (!o) { COA.ui.barreBoss(null); return; }
    const b = this.boss = {
      kind: 'geolier', x: o.x - 28, y: o.y - 76, w: 56, h: 76, vx: 0, vy: 0, dir: -1, pv: COA.pvBoss(RB().PV), max: COA.pvBoss(RB().PV),
      t: 0, st: 'attente', stT: 99, flash: 0, phase: 1, prochain: 'charge', allers: 0, lance: false
    };
    b.zone = this.add.zone(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h);
    this.physics.add.existing(b.zone);
    b.zone.body.setAllowGravity(false);
    b.col = this.physics.add.collider(b.zone, this.calque);
    COA.ui.barreBoss(b);
  };

  /* ---------- Début du combat : carte d'annonce (la 1re fois) ---------- */
  P.debutCombat = function () {
    const b = this.boss; b.stT = 1.0;
    const info = COA.BOSS_INFO && COA.BOSS_INFO[b.kind], nb = document.querySelector('#bossbar b');
    if (info && nb) nb.textContent = info.nom;
    this.cartesVues = this.cartesVues || {};
    if (this.cartesVues[b.kind]) return;
    this.cartesVues[b.kind] = true;
    this.etat = 'carte'; this.physics.world.pause();
    COA.ui.carteBoss(() => { this.etat = 'play'; this.physics.world.resume(); COA.ui.show(null); COA.viderAppuis(); }, b.kind);
  };

  /* ---------- Comportement ---------- */
  P.updBoss = function (dt) {
    if (this.boss.gen) return this.updBossMonde(dt);
    if (this.boss.kind !== 'geolier') return this.updGriffon(dt);
    const b = this.boss, k = this.pl, R = RB(), body = b.zone.body;
    b.t += dt; b.flash = Math.max(0, b.flash - dt);
    b.x = body.x; b.y = body.y; b.vx = body.velocity.x; b.vy = body.velocity.y;
    b.vy = Math.min(b.vy + 2000 * dt, 800);
    const cx = b.x + b.w / 2, px = k.x + k.w / 2, enrage = b.phase === 3, pieds = b.y + b.h;
    b.stT -= dt;
    switch (b.st) {
      case 'attente':
        b.vx = 0;
        if (b.stT <= 0 && this.etat === 'play') { b.st = 'marche'; b.stT = R.MARCHE; COA.SFX.grognement(); this.shake(4); }
        break;
      case 'marche':
        b.dir = px < cx ? -1 : 1;
        b.vx = approach(b.vx, k.dead ? 0 : b.dir * R.VITESSE_MARCHE * (enrage ? 1.4 : 1), 400 * dt);
        if (b.stT <= 0 && !k.dead) {
          b.vx = 0;
          if (b.prochain === 'ronces' && b.phase >= 2) { b.st = 'ronces'; b.stT = 0.8; b.lance = false; }
          else { b.st = 'prepare'; b.stT = enrage ? R.PREPARE_ENRAGE : R.PREPARE; COA.SFX.grognement(); }
        }
        break;
      case 'prepare':
        b.vx = 0; b.dir = px < cx ? -1 : 1;
        if (Math.random() < 0.3) this.dust(cx - b.dir * 22, pieds, 1);
        if (b.stT <= 0) { b.st = 'charge'; b.stT = 4; if (!b.allers) b.allers = enrage ? 2 : 1; this.shake(4); this.dust(cx, pieds, 12); }
        break;
      case 'charge': {
        b.vx = b.dir * (enrage ? R.VITESSE_CHARGE_ENRAGE : R.VITESSE_CHARGE);
        if (Math.random() < 0.6) this.dust(cx - b.dir * 24, pieds, 1);
        const mur = (b.dir < 0 && body.blocked.left) || (b.dir > 0 && body.blocked.right);
        if (mur || b.stT <= 0) {
          b.allers--; this.shake(11); this.figer(0.07); COA.SFX.choc();
          const mx = b.dir > 0 ? b.x + b.w : b.x;
          this.burst(mx, b.y + 30, 26, ROSE, 260);
          this.burst(mx, b.y + 50, 14, [150, 140, 150], 200, { glow: false, g: 600 });
          if (b.allers > 0) { b.dir = -b.dir; b.st = 'prepare'; b.stT = 0.35; b.vx = 0; }
          else {
            // Il se cogne, recule en titubant et se retourne : la cage s'ouvre
            b.allers = 0; b.dir = -b.dir; b.st = 'choc'; b.stT = enrage ? R.ETOURDI_ENRAGE : R.ETOURDI; b.vx = b.dir * 110; b.prochain = 'ronces';
            if (!this.astuceCoeur) { this.astuceCoeur = true; COA.ui.toast('Son cœur est à découvert : frappe-le !', true); }
          }
        }
        break;
      }
      case 'choc':
        b.vx = approach(b.vx, 0, 400 * dt);
        if (b.stT <= 0) { b.st = 'releve'; b.stT = 0.45; }
        break;
      case 'releve':
        b.vx = 0;
        if (b.stT <= 0) { b.st = 'marche'; b.stT = b.phase >= 2 ? R.MARCHE * 0.7 : R.MARCHE; }
        break;
      case 'ronces':
        b.vx = 0;
        if (!b.lance && b.stT < 0.45) { b.lance = true; this.vagueRonces(b); this.shake(6); COA.SFX.choc(); this.dust(cx + b.dir * 30, pieds, 14); }
        if (b.stT <= 0) { b.st = 'marche'; b.stT = 0.9; b.prochain = 'charge'; }
        break;
      case 'vaincu':
        b.vx = approach(b.vx, 0, 600 * dt);
        if (Math.random() < 0.3) this.part({ x: cx + (Math.random() - .5) * 60, y: b.y + 20 + Math.random() * 50, vy: -50, life: 0.8, s: 2, c: ROSE, dr: 1 });
        break;
    }
    body.setVelocity(b.vx, b.vy);
    this.updRonces(dt);
  };

  /* ---------- Ronces qui jaillissent du sol, en vague vers Kaïren ---------- */
  P.vagueRonces = function (b) {
    const R = RB(), enrage = b.phase === 3, n = enrage ? R.RONCES_ENRAGE : R.RONCES;
    const esp = enrage ? 58 : 70, delai = enrage ? 0.16 : 0.24, x0 = b.x + b.w / 2 + b.dir * 76;
    for (let i = 0; i < n; i++) {
      const x = x0 + b.dir * i * esp;
      if (x < 48 || x > this.MAPW - 48) break;
      this.ronces.push({ x, y: b.y + b.h, t: -i * delai, av: enrage ? R.RONCE_AVERTISSEMENT * 0.75 : R.RONCE_AVERTISSEMENT, son: false });
    }
  };
  P.updRonces = function (dt) {
    for (const r of this.ronces) {
      r.t += dt;
      if (r.t > 0 && r.t < r.av && Math.random() < 0.25) this.part({ x: r.x + (Math.random() - .5) * 16, y: r.y - 1, vy: -40 - Math.random() * 40, vx: (Math.random() - .5) * 40, life: 0.3, s: 2, c: [120, 60, 50], glow: false, g: 300 });
      if (!r.son && r.t >= r.av) { r.son = true; COA.SFX.ronce(); this.dust(r.x, r.y, 4); }
      if (r.t > r.av + POUSSE + PLEINE + FLETRIT) { r.fini = true; if (r.spr) r.spr.destroy(); }
    }
    this.ronces = this.ronces.filter(r => !r.fini);
  };
  // Hauteur dangereuse d'une ronce (0 = inoffensive)
  function hauteurRonce(r) {
    const t = r.t - r.av;
    if (t < 0) return 0;
    if (t < POUSSE) return 26;
    if (t < POUSSE + PLEINE) return 56;
    return 0;
  }

  /* ---------- Coups de Kaïren ---------- */
  P.frapperBoss = function (k, hb, big) {
    if (this.boss.gen) return this.frapperBossMonde(k, hb, big);
    if (this.boss.kind !== 'geolier') return this.frapperGriffon(k, hb, big);
    const b = this.boss;
    if (b.st === 'vaincu' || b.st === 'attente' || k.hit.has(b)) return;
    if (b.st === 'choc' || b.st === 'releve') {
      // Cage ouverte : tout coup qui touche le Geôlier atteint son cœur
      const hx = b.x + b.w / 2 - 8 * b.dir, hy = b.y + b.h - 41;
      if (ov(hb, b)) { k.hit.add(b); this.blesserBoss(COA.dmgBase() + (big ? 1 : 0), big, hx, hy); return; }
    }
    if (ov(hb, b)) {
      // Armure : aucun dégât, étincelles et Kaïren rebondit
      k.hit.add(b); COA.SFX.armure(); this.figer(0.03);
      k.vx = -k.face * 220; this.kZone.body.setVelocity(k.vx, k.vy);
      this.burst(k.face > 0 ? b.x : b.x + b.w, k.y + 12, 8, C.GOLD, 180);
      if (!this.astuceArmure) { this.astuceArmure = true; COA.ui.toast('Son armure est trop dure : fais-le foncer dans un mur !'); }
    }
  };
  P.blesserBoss = function (d, big, hx, hy) {
    const b = this.boss, R = RB();
    b.pv = Math.max(0, b.pv - d); b.flash = 0.12;
    this.figer(big ? 0.1 : 0.06); this.shake(big ? 6 : 3); COA.SFX.coeur();
    this.burst(hx, hy, big ? 22 : 12, C.ORA, big ? 260 : 180);
    if (big) for (let i = 0; i < 3; i++) this.part({ x: hx, y: hy, life: 0.14, bolt: 1, ang: Math.random() * 6.28, len: 24 + Math.random() * 16, c: C.CY });
    COA.ui.majBarreBoss(b);
    if (b.pv <= 0) return this.vaincreBoss();
    if (b.phase === 1 && b.pv <= b.max * 2 / 3) { b.phase = 2; COA.ui.toast('Les ronces se réveillent !', true); }
    else if (b.phase === 2 && b.pv <= b.max / 3) { b.phase = 3; COA.ui.toast('Le Geôlier enrage !', true); this.shake(8); }
  };
  P.vaincreBoss = function () {
    const b = this.boss, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    b.st = 'vaincu'; b.vx = 0; this.run.kills++;
    this.ronces.forEach(r => { r.fini = true; if (r.spr) r.spr.destroy(); }); this.ronces = [];
    COA.SFX.kill(); COA.SFX.defaite('geolier'); this.shake(14); this.figer(0.25);
    this.burst(cx, cy, 70, ROSE, 320); this.burst(cx, cy, 30, C.ORA, 220);
    for (let i = 0; i < 25; i++) this.orbs.push({ x: cx, y: cy, vx: (Math.random() - .5) * 320, vy: -160 - Math.random() * 260, t: 0 });
    COA.ui.toast('Le Geôlier de Cristal est vaincu !', true);
    this.time.delayedCall(2600, () => this.victoireBoss());
  };
  P.victoireBoss = function () {
    if (this.etat !== 'play') return;
    this.etat = 'clear'; this.physics.world.pause();
    const PG = COA.PG, run = this.run;
    COA.finPartie(this.niv.cle, run); COA.sauver();
    COA.SFX.triomphe();
    COA.ui.ecranVictoire(run, 0, 0, this.niv.cle);
  };

  /* ---------- Contacts qui blessent Kaïren ---------- */
  P.contactBoss = function (k, hb) {
    if (this.boss.gen) return this.contactBossMonde(k, hb);
    if (this.boss.kind !== 'geolier') return this.contactGriffon(k, hb);
    const b = this.boss;
    if (!['choc', 'releve', 'vaincu', 'attente'].includes(b.st) && ov(hb, { x: b.x + 6, y: b.y + 8, w: b.w - 12, h: b.h - 8 })) this.hurt(k, b.x + b.w / 2);
    for (const r of this.ronces) {
      const h = hauteurRonce(r);
      if (h && ov(hb, { x: r.x - 9, y: r.y - h, w: 18, h })) { this.hurt(k, r.x, -420); break; }
    }
  };

  /* ---------- Affichage ---------- */
  function flash(sp, f) { if (f && !COA.calme()) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else if (f) sp.setTint(0xff9a9a).setTintMode(Phaser.TintModes.MULTIPLY); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); }
  P.dessinerBoss = function (Hl) {
    if (this.boss && this.boss.gen) return this.dessinerBossMonde(Hl);
    if (this.boss && this.boss.kind !== 'geolier') return this.dessinerGriffon(Hl);
    const b = this.boss, S = COA.SPRITES_BOSS, D = COA.PROF;
    if (!b || !S || !this.textures.exists('px-geolier')) return;
    if (!b.spr || !b.spr.scene) {
      b.spr = this.add.sprite(0, 0, 'px-geolier', 0).setOrigin(0.5, (S.geolier.piedY + 1) / S.geolier.h).setDepth(D.OBJETS);
      this.textures.get('px-geolier').setFilter(Phaser.Textures.FilterMode.NEAREST);
      this.textures.get('px-ronce').setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const G = S.geolier, cx = b.x + b.w / 2, pieds = b.y + b.h, st = b.st;
    const im = st === 'prepare' ? G.prepare : st === 'charge' ? G.charge : (st === 'choc' || st === 'releve') ? G.choc
      : st === 'ronces' ? (b.stT > 0.45 ? G.prepare : G.ronces) : st === 'vaincu' ? G.vaincu
      : Math.abs(b.vx) > 5 ? G.marche[Math.floor(b.t * 4) % 4] : G.marche[0];
    const tremble = st === 'prepare' ? Math.round((Math.random() - .5) * 2) : 0;
    b.spr.setVisible(true).setFrame(im).setPosition(Math.round(cx + tremble), Math.round(pieds)).setFlipX(b.dir < 0);
    flash(b.spr, b.flash > 0);
    // Lueurs : yeux, cristaux, cœur
    const d = b.dir, rouge = st === 'prepare' || st === 'charge';
    if (st !== 'vaincu' && st !== 'choc' && st !== 'releve') Hl.ajoute(cx + d * 19, pieds - 68, rouge ? 18 : 10, rouge ? [255, 70, 70] : C.ORA, rouge ? 0.75 : 0.4, D.OBJETS_HALO_AVANT);
    if (st !== 'vaincu') Hl.ajoute(cx - d * 12, pieds - 64, 44, b.phase === 3 ? [255, 40, 70] : ROSE, (b.phase === 3 ? 0.32 : 0.16) + (rouge ? 0.15 : 0), D.OBJETS_HALO);
    if (st === 'choc' || st === 'releve') {
      const hx = cx - 8 * d, hy = pieds - 41, p = 0.6 + 0.3 * Math.sin(this.tm * 14);
      Hl.ajoute(hx, hy, 30, C.ORA, p, D.OBJETS_HALO_AVANT); Hl.ajoute(hx, hy, 10, [255, 236, 170], 0.8, D.OBJETS_HALO_AVANT);
    }
    // Ronces
    const RS = S.ronce;
    for (const r of this.ronces) {
      if (r.t < 0) { if (r.spr) r.spr.setVisible(false); continue; }
      if (!r.spr) r.spr = this.add.sprite(0, 0, 'px-ronce', 0).setOrigin(0.5, (RS.piedY + 1) / RS.h).setDepth(D.OBJETS + 0.05);
      const t = r.t - r.av;
      const f = t < 0 ? RS.craque : t < POUSSE ? RS.pousse : t < POUSSE + PLEINE ? RS.pleine : RS.fletrit;
      r.spr.setVisible(true).setFrame(f).setPosition(Math.round(r.x), Math.round(r.y));
      if (t < 0) Hl.ajoute(r.x, r.y - 2, 14, ROSE, 0.35 + 0.3 * Math.sin(this.tm * 30), D.OBJETS_HALO_AVANT);
      else if (hauteurRonce(r)) Hl.ajoute(r.x, r.y - 26, 24, ROSE, 0.22, D.OBJETS_HALO);
    }
  };
})();
