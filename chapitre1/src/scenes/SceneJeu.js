/* =====================================================================
   SCÈNE DE JEU (Phaser)
   - Phaser gère : la boucle de jeu, la caméra, l'affichage (WebGL),
     la carte Tiled et les collisions (Arcade Physics).
   - Ce fichier contient les règles : Kaïren, ennemis, éclats, runes,
     points de sauvegarde, portail.
   ===================================================================== */
(function () {
  const R = COA.R, C = COA.C, T = R.TUILE, clamp = COA.clamp, approach = COA.approach, ov = COA.ov;

  class SceneJeu extends Phaser.Scene {
    constructor() { super('Jeu'); }

    // Sprites pixel art (ennemis + tuiles), intégrés en base64 : marche aussi en double-clic
    preload() {
      const S = COA.SPRITES_PX; if (!S) return;
      for (const n of ['gobelin', 'gobelin_bouclier', 'golem', 'chauve_souris'])
        this.load.spritesheet('px-' + n, S[n].png, { frameWidth: S[n].taille, frameHeight: S[n].taille });
      this.load.image('px-tuiles', S.tuiles.png);
      // Fond de la forêt en pixel art (src/art/foret-fond.js) ; sinon il est dessiné par code (decor.js)
      if (COA.FOND_FORET) for (const k of ['collines', 'sapins', 'troncs']) this.load.image('fond-' + k, COA.FOND_FORET[k]);
      // Mondes des niveaux 2 et suivants : tuiles, fonds, ennemis (src/art/mondes/*.js)
      for (const [id, M] of Object.entries(COA.MONDES_PX || {})) {
        this.load.spritesheet('tuiles-' + id, M.tuiles, { frameWidth: 32, frameHeight: 32 });
        M.fonds.forEach((f, i) => this.load.image('fond-' + id + '-' + i, f));
        for (const [n, E] of Object.entries(M.ennemis)) this.load.spritesheet('px-' + n, E.png, { frameWidth: E.taille, frameHeight: E.taille });
      }
      const B = COA.SPRITES_BOSS; if (!B) return;   // boss : voir src/scenes/boss.js
      this.load.spritesheet('px-geolier', B.geolier.png, { frameWidth: B.geolier.l, frameHeight: B.geolier.h });
      this.load.spritesheet('px-ronce', B.ronce.png, { frameWidth: B.ronce.l, frameHeight: B.ronce.h });
    }

    create() {
      COA.jeu = this;
      this.W = R.LARGEUR; this.H = R.HAUTEUR;
      this.tm = 0; this.etat = 'title'; this.hitstop = 0; this.shakeA = 0; this.attract = 0;
      this.cam = { x: 0, y: 0 };
      this.parts = []; this.orbs = [];

      COA.construireTexturesCommunes(this);
      COA.construireFond(this);
      this.creerCouchesAffichage();
      this.chargerNiveau(COA.NIVEAUX[0].cle);
      this.resetWorld();
      this.cameras.main.setBackgroundColor('#04101a');
      COA.surSceneprete(this);
    }

    /* ---------- Objets d'affichage (créés une fois) ---------- */
    creerCouchesAffichage() {
      const D = COA.PROF;
      const gr = (depth, add) => { const g = this.add.graphics().setDepth(depth); if (add) g.setBlendMode(Phaser.BlendModes.ADD); return g; };
      this.gCiel = gr(D.CIEL);
      this.gBrume = gr(D.BRUME, true);
      this.fonds = [['fond-collines', 0.12, 0.1], ['fond-sapins', 0.3, 0.25], ['fond-troncs', 0.62, 0.5]].map(([key, f, yf], i) => ({
        f, yf, a: this.add.image(0, 0, key).setOrigin(0).setDepth(D.FOND + i * 0.1), b: this.add.image(0, 0, key).setOrigin(0).setDepth(D.FOND + i * 0.1)
      }));
      this.pDecor = new COA.Pinceau(gr(D.DECOR));
      this.gPortail = gr(D.DECOR + 0.1);
      this.pObjets = new COA.Pinceau(gr(D.OBJETS));
      this.pKairo = new COA.Pinceau(gr(D.KAIRO));
      this.pFx = new COA.Pinceau(gr(D.KAIRO_FX, true));
      this.pParts = new COA.Pinceau(gr(D.PARTICULES));
      this.gBulle = gr(D.BULLE);
      this.texteBulle = this.add.text(0, 0, '', {
        fontFamily: '"Exo 2", system-ui, sans-serif', fontSize: '12px', fontStyle: '600', color: '#e6f6ff',
        wordWrap: { width: 210 }, lineSpacing: 4, resolution: 3
      }).setDepth(D.BULLE + 0.1).setVisible(false);
      this.vignette = this.add.image(0, 0, 'vignette').setOrigin(0).setDepth(D.VIGNETTE);
      this.fougeres = [];
      this.halos = new COA.Halos(this);
    }

    /* ---------- Chargement d'un niveau Tiled ---------- */
    chargerNiveau(cle) {
      const niv = this.niv = COA.lireNiveau(cle);
      // Monde (décor) du niveau : « foret » = décor du niveau 1, sinon src/art/mondes/<monde>.js
      const monde = this.monde = COA.infoNiveau(cle).monde || 'foret';
      if (COA.musique) COA.musique.jouer(COA.infoNiveau(cle).arene ? 'boss' : monde, monde, cle);
      const MP = (COA.MONDES_PX || {})[monde];
      this.mondeCfg = monde !== 'foret' && MP ? MP.config : null;
      this.cleTuiles = this.mondeCfg ? 'tuiles-' + monde : 'px-tuiles';
      this.fonds.forEach((f, i) => {
        const key = this.mondeCfg ? 'fond-' + monde + '-' + i : ['fond-collines', 'fond-sapins', 'fond-troncs'][i];
        const ok = this.textures.exists(key); f.a.setTexture(ok ? key : '__MISSING').setVisible(ok); f.b.setTexture(ok ? key : '__MISSING').setVisible(ok); f.ok = ok;
      });
      this.MAPW = niv.COLS * T; this.MAPH = niv.ROWS * T;

      // 1) Carte Tiled dans Phaser (sert aux collisions)
      if (!this.cache.tilemap.exists(cle)) this.cache.tilemap.add(cle, { format: Phaser.Tilemaps.Formats.TILED_JSON, data: niv.carte });
      if (this.calque) { this.calque.destroy(); this.carte.destroy(); }
      this.carte = this.make.tilemap({ key: cle });
      const ts = this.carte.addTilesetImage(niv.carte.tilesets[0].name, 'tuiles-foret');
      this.calque = this.carte.createLayer('Terrain', ts, 0, 0).setDepth(COA.PROF.TERRAIN - 0.5);
      this.calque.setVisible(false); // le décor dessiné par code le remplace pour l'instant
      this.calque.forEachTile(t => {
        const code = niv.grid[t.y * niv.COLS + t.x];
        if (code === 1) t.setCollision(true, true, true, true, false);          // sol : bloque de partout
        else if (code === 2) t.setCollision(false, false, true, false, false);  // plateforme : seulement par le dessus
      });
      this.calque.calculateFacesWithin(0, 0, niv.COLS, niv.ROWS);

      // 2) Décor dessiné
      (this.tranches || []).forEach(im => im.destroy());
      this.tranches = COA.construireTerrain(this, niv).map(c => this.add.image(c.x, 0, c.key).setOrigin(0).setDisplaySize(c.w, c.h).setDepth(COA.PROF.TERRAIN));
      (this.secrets || []).forEach(z => z.img.destroy());
      // Passages secrets : chaque groupe de faux murs s'efface séparément
      this.secrets = COA.construireFauxMurs(this, niv).map(B => ({ B, rev: false, a: 1,
        img: this.add.image(B.x, B.y, B.key).setOrigin(0).setDisplaySize(B.w, B.h).setDepth(COA.PROF.FAUX_MUR) }));
      if (COA.libererTerrains) { COA.libererTerrains(this, [niv.cle, this.nivPrecedent].filter(Boolean)); }
      this.nivPrecedent = niv.cle;

      // 3) Monde physique : murs à gauche/droite, vide en bas
      this.physics.world.setBounds(0, -2000, this.MAPW, this.MAPH + 4000);
      this.physics.world.setBoundsCollision(true, true, false, false);

      // 4) Lucioles (ou flocons, braises, bulles… selon le monde) et fougères décoratives
      const h2 = COA.h2, pc = this.mondeCfg && this.mondeCfg.pcoul;
      this.lucioles = []; for (let i = 0; i < 110; i++) this.lucioles.push({ x: h2(i, 1) * this.MAPW, y: 40 + h2(i, 2) * (this.MAPH - 120), ph: h2(i, 3) * 6, c: pc || (h2(i, 4) < .7 ? C.GRN : C.CY) });
      this.fougeres.forEach(f => f.im.destroy()); this.fougeres = [];
      if (!this.mondeCfg) for (let x = 60; x < this.MAPW * 1.25; x += 170 + h2(x, 1) * 160) {
        const s = 0.7 + h2(x, 2) * 0.6;
        this.fougeres.push({ x, s, im: this.add.image(0, 0, 'fougere').setOrigin(0.5, 0.92).setDisplaySize(180 * s, 100 * s).setDepth(COA.PROF.PREMIER_PLAN).setFlipX(h2(x, 3) > 0.5) });
      }
      if (this.Wbase) this.redimensionner(this.Wbase, this.K);   // zoom de caméra selon le niveau
      this.cam.y = this.MAPH - this.H;
    }

    /* ---------- (Re)création des éléments du niveau ---------- */
    resetWorld() {
      const niv = this.niv, h2 = COA.h2;
      const parType = t => niv.objets.filter(o => o.type === t);
      this.crystals = parType('eclat').map(o => ({ x: o.x, y: o.y, v: COA.prop(o.o, 'valeur', 1), got: false, ph: h2(o.x, o.y) * 6 }));
      this.runes = parType('rune').map(o => { const id = COA.prop(o.o, 'id', 'rune'); return { x: o.x, y: o.y, id, got: false, old: COA.PG.runes.includes(id) }; });
      this.cps = parType('checkpoint').sort((a, b) => a.x - b.x).map((o, i) => ({ x: o.x, y: o.y, on: i === 0 }));
      const p = parType('portail')[0]; this.portail = p ? { x: p.x, y: p.y } : null;
      this.panneaux = parType('panneau').map(o => ({ x: o.x, y: o.y, t: COA.prop(o.o, COA.isTouch ? 'texte_tactile' : 'texte_clavier', '') }));

      (this.enemies || []).forEach(e => { if (e.zone) e.zone.destroy(); if (e.spr) e.spr.destroy(); });
      this.enemies = [];
      for (const o of niv.objets) {
        const t = o.type;
        // « spore » et « feu_follet » : anciens noms, gardés pour les vieilles cartes
        if (t === 'gobelin' || t === 'spore') this.enemies.push(this.creerEnnemi({ k: 's', x: o.x - 10, y: o.y - 28, w: 20, h: 28, vx: 0, vy: 0, dir: -1, hp: 2, t: h2(o.x, 1) * 5 }));
        else if (t === 'gobelin_bouclier') this.enemies.push(this.creerEnnemi({ k: 'b', x: o.x - 11, y: o.y - 30, w: 22, h: 30, vx: 0, vy: 0, dir: -1, hp: 3, t: h2(o.x, 1) * 5, garde: 0 }));
        else if (t === 'chauve_souris' || t === 'feu_follet') this.enemies.push({ k: 'w', ax: o.x, ay: o.y, x: o.x - 13, y: o.y - 10, w: 26, h: 20, hp: 1, flash: 0, dead: false, t: h2(o.x, 2) * 6, ox: 0, oy: 0 });
        else if (t === 'golem') this.enemies.push(this.creerEnnemi({ k: 'g', x: o.x - 23, y: o.y - 54, w: 46, h: 54, vx: 0, vy: 0, dir: -1, hp: 7, t: 0, st: 'walk', stT: 2.2, minX: COA.prop(o.o, 'zone_min', o.x - 300), maxX: COA.prop(o.o, 'zone_max', o.x + 300) }));
        else if (COA.TYPES_ENNEMIS && COA.TYPES_ENNEMIS[t]) { const e = this.creerEnnemiType(o); if (e) this.enemies.push(e); }
      }
      this.projs = [];
      if (this.creerMecaniques) this.creerMecaniques();
      if (this.creerBoss) this.creerBoss();
      this.autel = COA.trouverAutel ? COA.trouverAutel(this) : null;
      const rp = this.repriseBoss; this.repriseBoss = null;
      if (rp && this.boss && rp.cle === this.niv.cle) {
        const b = this.boss; b.phase = rp.phase; b.suite = 0; b.pv = Math.ceil(b.max * (rp.phase === 2 ? 2 / 3 : 1 / 3));
        COA.ui.majBarreBoss(b); this.time.delayedCall(300, () => COA.ui.toast('Tu reprends le combat à la phase ' + rp.phase, true));
      }
      this.orbs = []; this.parts = []; this.cpIdx = 0;
      this.secrets.forEach(z => { z.rev = false; z.a = 1; });
      this.run = { cr: 0, runes: 0, kills: 0, time: 0 };
      this.spawnPlayer();
    }

    // Les ennemis qui marchent ont un corps physique Arcade qui entre en collision avec la carte
    creerEnnemi(e) {
      e.flash = 0; e.dead = false; e.onGround = false;
      e.zone = this.add.zone(e.x + e.w / 2, e.y + e.h / 2, e.w, e.h);
      this.physics.add.existing(e.zone);
      e.zone.body.setAllowGravity(false);
      this.physics.add.collider(e.zone, this.calque);
      return e;
    }

    spawnPlayer() {
      const c = this.cps[this.cpIdx];
      const k = this.pl = {
        x: c.x - 9, y: c.y - 30, w: 18, h: 30, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, buf: 0, air: 0,
        dashT: 0, dashCD: 0, airDash: 1, dashDir: 1, atkT: 0, atkDur: R.COUP_DUREE, combo: 0, atkQ: false, atkIdle: 0,
        hit: new Set(), hp: COA.maxHp(), inv: 1, toucheT: 0, flashT: 0, en: COA.maxEnergie(), runT: 0, sq: 1, ghosts: [], scarf: null, dead: false, vyAvant: 0
      };
      if (!this.kZone) {
        this.kZone = this.add.zone(0, 0, k.w, k.h);
        this.physics.add.existing(this.kZone);
        this.kZone.body.setAllowGravity(false).setCollideWorldBounds(true);
      }
      // Collision Kaïren / carte (recréée quand on change de niveau)
      if (this.kZoneCalque !== this.calque) {
        if (this.kCol) this.physics.world.removeCollider(this.kCol);
        this.kCol = this.physics.add.collider(this.kZone, this.calque); this.kZoneCalque = this.calque;
      }
      this.kZone.body.enable = true;
      this.kZone.body.reset(k.x + k.w / 2, k.y + k.h / 2);
      this.snapCam();
    }
    snapCam() { const k = this.pl; this.cam.x = clamp(k.x - this.W * 0.42, 0, this.MAPW - this.W); this.cam.y = clamp(k.y + k.h - this.H * 0.62, 0, this.MAPH - this.H); }

    /* ---------- Particules ---------- */
    part(o) { this.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 0.5, t: 0, s: 2, c: C.CY, glow: true, dr: 0.92 }, o)); }
    burst(x, y, n, c, sp, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.3 + Math.random() * 0.7); this.part(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + Math.random() * 0.4, s: 1.5 + Math.random() * 2.5, c }, o || {})); } }
    dust(x, y, n) { for (let i = 0; i < n; i++) this.part({ x: x + (Math.random() - .5) * 14, y, vx: (Math.random() - .5) * 80, vy: -Math.random() * 60, life: 0.35, s: 2 + Math.random() * 2, c: [150, 170, 160], glow: false, g: 120 }); }
    shake(a) { if (COA.calme()) a *= 0.12; this.shakeA = Math.max(this.shakeA, a); }
    figer(t) { this.hitstop = Math.max(this.hitstop, t); this.physics.world.pause(); }

    /* ---------- Combat ---------- */
    startSwing(k, c) {
      k.combo = c; k.atkDur = k.atkT = c === 3 ? R.COUP_FINAL_DUREE : R.COUP_DUREE; k.hit.clear(); COA.SFX.swing(c);
      k.vx += k.face * (c === 3 ? 150 : 70); if (!k.onGround && k.vy > -60) k.vy = -90;
    }
    hurt(k, sx, knockY) {
      if (k.inv > 0 || k.dashT > 0 || k.dead) return;
      // Cause du coup (journal des morts)
      this.derniereCause = this.causeCoup || (this.boss && COA.BOSS_INFO && COA.BOSS_INFO[this.boss.kind] ? COA.BOSS_INFO[this.boss.kind].nom : 'Tir ou piège'); this.causeCoup = null;
      k.hp--; k.inv = R.INVULNERABLE_APRES_COUP; k.toucheT = R.TOUCHE_DUREE; k.flashT = COA.calme() ? 0 : R.TOUCHE_FLASH; k.vx = (k.x + k.w / 2 < sx ? -1 : 1) * 250; k.vy = knockY || -300; k.atkT = 0;
      this.figer(0.08); this.shake(6); COA.SFX.hurt(); this.burst(k.x + k.w / 2, k.y + k.h / 2, 14, [255, 80, 110], 160); COA.ui.majHUD();
      if (k.hp <= 0) this.die();
    }
    die() {
      const k = this.pl; k.dead = true; this.etat = 'dying';
      if (COA.noterMort) COA.noterMort(this, this.derniereCause || 'Inconnue'); this.kZone.body.stop(); this.kZone.body.enable = false;
      this.burst(k.x + k.w / 2, k.y + k.h / 2, 40, C.CY, 260); this.shake(8);
      this.time.delayedCall(900, () => { if (this.etat === 'dying') { this.etat = 'dead'; COA.ui.show('sDead'); } });
    }
    fallPit() {
      const k = this.pl; k.hp--; COA.SFX.hurt(); this.shake(5); this.derniereCause = 'Chute dans le vide';
      if (k.hp <= 0) { this.die(); return; }
      const hp = k.hp; this.spawnPlayer(); this.pl.hp = hp; this.pl.inv = 1.3; COA.ui.majHUD(); COA.ui.toast('Chute ! −1 point de vie');
    }
    hitEnemy(e, d, face, big) {
      if (this.ennemiProtege && this.ennemiProtege(e)) return;
      // Gobelin à bouclier : pare les coups portés de face (sauf le 3e coup du combo)
      if (e.k === 'b' && !big && face === -e.dir) {
        e.garde = 0.45; e.vx = face * 90;
        const k = this.pl; k.vx = -face * 200; this.kZone.body.setVelocity(k.vx, k.vy);
        this.figer(0.04); this.shake(2); COA.SFX.hit();
        const sx = e.x + e.w / 2 + e.dir * 10, sy = e.y + e.h / 2;
        this.burst(sx, sy, 10, C.ORA, 190);
        if (!this.astuceBouclier) { this.astuceBouclier = true; COA.ui.toast('Paré ! Frappe-le dans le dos ou finis ton combo'); }
        return;
      }
      if (e.k === 'b' && big) e.garde = 0;
      e.hp -= d; e.flash = 0.13;
      if ('sbnh'.includes(e.k)) { e.vx = face * (big ? 330 : 210); e.vy = -(big ? 260 : 150); }
      else if (e.k === 'w') e.ox += face * (big ? 44 : 26);
      else if (e.k === 'p') { e.x += face * (big ? 30 : 16); if (e.st === 'pique') { e.st = 'remonte'; e.stT = 3; } }
      else if (e.k === 't') { /* statue : ne bouge pas */ }
      else e.vx = face * (big ? 140 : 60);
      this.figer(big ? 0.09 : 0.05); this.shake(big ? 5 : 2.5); COA.SFX.hit();
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2; this.burst(cx, cy, big ? 18 : 9, C.CW, big ? 260 : 170);
      if (big) for (let i = 0; i < 3; i++) this.part({ x: cx, y: cy, life: 0.14, bolt: 1, ang: Math.random() * 6.28, len: 24 + Math.random() * 16, c: C.CY });
      if (e.hp <= 0) this.killEnemy(e);
    }
    killEnemy(e) {
      e.dead = true; this.run.kills++; COA.SFX.kill();
      if (e.zone) e.zone.body.enable = false;
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2, n = { s: 2, b: 4, w: 1, n: 3, h: 2, p: 2, t: 4 }[e.k] || 12;
      if (e.nom === 'noye') {
        // Canon (LIAISON vidéo 22/12) : un Noyé ne meurt pas, il se dissout en lumière et son âme monte, libérée
        this.burst(cx, cy, 26, [210, 250, 255], 90, { vy: -60 - Math.random() * 60, life: 0.7 + Math.random() * 0.5 });
        (this.ames = this.ames || []).push({ x: cx, y: cy, t: 0, ph: Math.random() * 6.283 });
      } else this.burst(cx, cy, e.k === 'g' ? 50 : 22, 'sbnht'.includes(e.k) ? C.ORA : e.k === 'w' || e.k === 'p' ? C.MAG : C.GRN, e.k === 'g' ? 280 : 200);
      for (let i = 0; i < n; i++) this.orbs.push({ x: cx, y: cy, vx: (Math.random() - .5) * 240, vy: -120 - Math.random() * 200, t: 0 });
      if (e.k === 'g') { this.shake(9); COA.ui.toast((e.def ? e.def.nom : 'Golem de mousse') + ' vaincu !', true); }
    }

    /* ---------- Pouvoirs de la cloche (Le Retour) ---------- */
    // Onde de choc : anneau cyan qui repousse et blesse les ennemis proches (rayon COA.R.ONDE_RAYON)
    ondeDeChoc(k) {
      const cx = k.x + k.w / 2, cy = k.y + k.h / 2, R0 = R.ONDE_RAYON;
      (this.ondesChoc = this.ondesChoc || []).push({ x: cx, y: cy, t: 0 });
      for (const e of this.enemies) {
        if (e.dead) continue;
        const dx = e.x + e.w / 2 - cx, dy = e.y + e.h / 2 - cy;
        if (dx * dx + dy * dy < R0 * R0) this.hitEnemy(e, R.ONDE_DEGATS, dx >= 0 ? 1 : -1, true);
      }
    }
    majPouvoirs(dt) {
      for (const L of [this.marchesOnde, this.ondesChoc, this.ames]) if (L) { for (const o of L) o.t += dt; }
      if (this.ames) this.ames = this.ames.filter(o => o.t < 1.8);
      if (this.marchesOnde) this.marchesOnde = this.marchesOnde.filter(o => o.t < 0.45);
      if (this.ondesChoc) this.ondesChoc = this.ondesChoc.filter(o => o.t < 0.4);
    }
    dessinerPouvoirs(g, Hl) {
      for (const m of this.marchesOnde || []) {
        const u = m.t / 0.45, a = 1 - u, w = 30 + u * 10;
        g.lineStyle(2, 0x63d9ea, a).strokeEllipse(m.x, m.y, w, 8 + u * 2);
        g.lineStyle(1, 0xd2faff, a * 0.8).strokeEllipse(m.x, m.y, w * 0.55, 4);
        g.fillStyle(0x63d9ea, a * 0.35).fillEllipse(m.x, m.y, w, 8);
        Hl.ajoute(m.x, m.y, 22, [99, 217, 234], a * 0.6, COA.PROF.PARTICULES_HALO);
      }
      for (const o of this.ames || []) {   // âme d'un Noyé libéré : une petite lumière qui monte en ondulant
        const u = o.t / 1.8, a = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85, x = o.x + Math.sin(o.ph + o.t * 4) * 5, y = o.y - o.t * 46;
        g.fillStyle(0xd2faff, a).fillCircle(x, y, 2.5); g.fillStyle(0x9fb8ff, a * 0.5).fillCircle(x, y + 4, 1.6);
        Hl.ajoute(x, y, 16, [180, 220, 255], a * 0.7, COA.PROF.PARTICULES_HALO);
      }
      for (const o of this.ondesChoc || []) {
        const u = o.t / 0.4, r = 14 + u * R.ONDE_RAYON;
        g.lineStyle(3 * (1 - u) + 1, 0x63d9ea, 1 - u).strokeCircle(o.x, o.y, r);
        g.lineStyle(1, 0xd2faff, (1 - u) * 0.7).strokeCircle(o.x, o.y, r * 0.7);
        Hl.ajoute(o.x, o.y, r, [99, 217, 234], (1 - u) * 0.35, COA.PROF.PARTICULES_HALO);
      }
    }

    /* ---------- Kaïren ---------- */
    updPlayer(k, dt) {
      this.majPouvoirs(dt);
      if (k.dead) return;
      const inp = COA.inp, b = this.kZone.body;
      // Ce que la physique Arcade vient de calculer
      const wasG = k.onGround;
      k.x = b.x; k.y = b.y; k.vx = b.velocity.x - (k.porteVx || 0); k.vy = b.velocity.y - (k.porteVy || 0); k.onGround = b.blocked.down || b.touching.down;
      // Plates-formes des mondes (mobiles, rebond…) et zones (courants, sable, glace)
      const plat = this.platSousKairo ? this.platSousKairo(k) : null, Z = this.zonesKairo ? this.zonesKairo(k) : { fx: 0, fy: 0 };
      if (plat) k.onGround = true;
      if (k.onGround) { k.coyote = R.TEMPS_COYOTE; k.air = 0; k.airDash = 1; if (!wasG && k.vyAvant > 300) { k.sq = 0.78; this.dust(k.x + k.w / 2, k.y + k.h, 8); } }

      const dir = (COA.droite() ? 1 : 0) - (COA.gauche() ? 1 : 0);
      k.inv = Math.max(0, k.inv - dt); k.toucheT = Math.max(0, k.toucheT - dt); k.flashT = Math.max(0, k.flashT - dt); k.en = Math.min(COA.maxEnergie(), k.en + dt / COA.rechargeEnergie()); k.dashCD = Math.max(0, k.dashCD - dt); k.coyote = Math.max(0, k.coyote - dt); k.buf = Math.max(0, k.buf - dt);
      if (inp.jp) { k.buf = R.TAMPON_SAUT; inp.jp = 0; }
      const pw = p => COA.pouvoir(this.niv.cle, p);   // pouvoirs de la cloche permis dans ce niveau (COA.NIVEAUX)
      if (inp.dp && !pw('onde')) inp.dp = 0;
      if (inp.ap && !pw('coup')) inp.ap = 0;
      if (inp.dp) {
        inp.dp = 0;
        if (k.dashCD <= 0 && !k.dashT && (k.onGround || k.airDash > 0) && k.en < R.ENERGIE_DASH) COA.ui.energieVide();
        if (k.dashCD <= 0 && !k.dashT && (k.onGround || k.airDash > 0) && k.en >= R.ENERGIE_DASH) {
          k.en -= R.ENERGIE_DASH;
          k.dashT = R.DASH_DUREE; k.dashDir = dir || k.face; k.face = k.dashDir; k.dashCD = R.DASH_ENTRE_DEUX + R.DASH_DUREE;
          if (!k.onGround) k.airDash = 0; k.atkT = 0; k.atkQ = false; COA.SFX.dash(); this.shake(2); this.burst(k.x + k.w / 2, k.y + k.h / 2, 12, C.CY, 140);
          this.ondeDeChoc(k);
        }
      }
      if (inp.ap) { inp.ap = 0; if (!k.dashT) { if (k.atkT <= 0) this.startSwing(k, k.atkIdle > 0 ? Math.min(k.combo + 1, 3) : 1); else if (k.atkT < 0.14) k.atkQ = true; } }
      if (k.dashT > 0) {
        k.dashT -= dt; k.vx = k.dashDir * R.DASH_VITESSE; k.vy = 0;
        if (Math.random() < 0.5) k.ghosts.push({ x: k.x + k.w / 2, y: k.y + k.h, face: k.face, a: 1 });
        if (Math.random() < 0.5) this.part({ x: k.x + k.w / 2, y: k.y + 4 + Math.random() * 24, vx: -k.dashDir * 60, life: 0.25, s: 2, c: C.CY });
        if (k.dashT <= 0) { k.dashT = 0; k.vx = k.dashDir * 240; }
      } else {
        const atk = k.atkT > 0 && k.onGround, target = dir * (atk ? R.VITESSE_COURSE_ATTAQUE : R.VITESSE_COURSE) * (Z.sable ? R.MECA.SABLE_VITESSE : 1);
        const accel = (k.onGround ? (dir ? R.ACCEL_SOL : R.FREIN_SOL) : (dir ? R.ACCEL_AIR : R.FREIN_AIR)) * (Z.glace && k.onGround ? R.MECA.GLACE_ACCEL : 1);
        k.vx = approach(k.vx, target, accel * dt);
        const g = k.vy > 0 ? R.GRAVITE_CHUTE : (COA.sautMaintenu() ? R.GRAVITE_MONTEE_MAINTENUE : R.GRAVITE_MONTEE);
        k.vy = Math.min(k.vy + g * dt, R.CHUTE_MAX);
        if (dir && k.atkT <= 0) k.face = dir;
      }
      if (k.buf > 0 && !k.dashT) {
        if (k.onGround || k.coyote > 0) { k.vy = -R.IMPULSION_SAUT * (Z.sable ? R.MECA.SABLE_SAUT : 1); k.buf = 0; k.coyote = 0; k.onGround = false; k.sq = 1.25; COA.SFX.jump(); this.dust(k.x + k.w / 2, k.y + k.h, 6); }
        else if (pw('marche') && k.air < COA.maxAir()) {
          k.vy = -R.IMPULSION_DOUBLE_SAUT; k.air++; k.buf = 0; k.sq = 1.2; COA.SFX.dj();
          (this.marchesOnde = this.marchesOnde || []).push({ x: k.x + k.w / 2, y: k.y + k.h + 2, t: 0 });   // Marche d'onde sous les pieds
          for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; this.part({ x: k.x + k.w / 2, y: k.y + k.h, vx: Math.cos(a) * 150, vy: Math.sin(a) * 40 + 40, life: 0.3, s: 2, c: C.CY }); }
        }
      }
      if (k.atkT > 0) { k.atkT -= dt; if (k.atkT <= 0) { k.atkT = 0; if (k.atkQ && k.combo < 3) this.startSwing(k, k.combo + 1); else k.atkIdle = R.FENETRE_COMBO; k.atkQ = false; } }
      else if (k.atkIdle > 0) { k.atkIdle -= dt; if (k.atkIdle <= 0) k.combo = 0; }

      if (this.appliquerCourants && !k.dashT) this.appliquerCourants(k, Z, dt);
      // Porté par une plate-forme qui bouge
      k.porteVx = plat && !k.dashT && k.vy >= 0 ? plat.vx : 0; k.porteVy = plat && k.vy >= 0 && plat.vy > 0 ? plat.vy : 0;
      // On renvoie la vitesse à la physique Arcade (elle gère les collisions avec la carte)
      b.setVelocity(k.vx + k.porteVx, k.vy + k.porteVy); k.vyAvant = k.vy;

      k.sq += (1 - k.sq) * Math.min(1, dt * 14);
      if (k.onGround && Math.abs(k.vx) > 20) k.runT += dt * Math.abs(k.vx) / 210;
      for (const g of k.ghosts) g.a -= dt * 3.2; k.ghosts = k.ghosts.filter(g => g.a > 0);
      this.updScarf(k, dt);

      // Coup d'épée : zone de frappe devant Kaïren
      if (k.atkT > 0 && (1 - k.atkT / k.atkDur) < 0.65) {
        const big = k.combo === 3, w = Math.round((big ? 46 : 36) * ((COA.persoActif && COA.persoActif().portee) || 1)), hb = { x: k.face > 0 ? k.x + k.w - 4 : k.x - w + 4, y: k.y - (big ? 8 : 2), w, h: big ? 42 : 32 };
        for (const e of this.enemies) if (!e.dead && !k.hit.has(e) && ov(hb, e)) { k.hit.add(e); this.hitEnemy(e, COA.dmgBase() + (big ? 1 : 0), k.face, big); }
        if (this.boss) this.frapperBoss(k, hb, big);
      }
      // Contacts : ennemis, ronces, faux murs
      const hb = { x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 };
      for (const e of this.enemies) if (!e.dead && ov(hb, e)) { this.causeCoup = COA.nomEnnemi(e); this.hurt(k, e.x + e.w / 2); break; }
      if (this.boss) this.contactBoss(k, hb);
      const at = this.niv.at, x1 = Math.floor(hb.x / T), x2 = Math.floor((hb.x + hb.w) / T), y1 = Math.floor(hb.y / T), y2 = Math.floor((hb.y + hb.h) / T);
      for (let tx = x1; tx <= x2; tx++) for (let ty = y1; ty <= y2; ty++) {
        const v = at(tx, ty);
        if (v === 3 && k.y + k.h > ty * T + 14) { this.causeCoup = 'Piques'; this.hurt(k, k.x + k.w / 2 - k.face * 8, -420); b.setVelocity(k.vx, k.vy); }
        if (v === 4) { const z = this.secrets.find(z => tx >= z.B.tx1 && tx <= z.B.tx2 && ty >= z.B.ty1 && ty <= z.B.ty2); if (z && !z.rev && !z.solide) { z.rev = true; COA.SFX.secret(); COA.ui.toast('Passage secret découvert !', true); } }
      }
      if (k.dead) return;
      b.setVelocity(k.vx + (k.porteVx || 0), k.vy + (k.porteVy || 0));
      if (k.y > this.MAPH + 40) this.fallPit();
    }
    updScarf(k, dt) {
      const ax = k.x + k.w / 2 - k.face * 3, ay = k.y + 8;
      if (!k.scarf) { k.scarf = []; for (let i = 0; i < 7; i++) k.scarf.push({ x: ax, y: ay }); }
      k.scarf[0].x = ax; k.scarf[0].y = ay;
      for (let i = 1; i < k.scarf.length; i++) {
        const a = k.scarf[i - 1], s = k.scarf[i], tx = a.x - k.face * 4.2 - k.vx * 0.006, ty = a.y + 0.9 + Math.sin(this.tm * 9 + i * 0.9) * 0.9 - (k.vy * 0.004);
        s.x += (tx - s.x) * Math.min(1, dt * 40); s.y += (ty - s.y) * Math.min(1, dt * 40);
      }
    }

    /* ---------- Ennemis ---------- */
    updEnemies(dt) {
      const k = this.pl, at = this.niv.at;
      for (const e of this.enemies) {
        if (e.dead) continue;
        e.t += dt; e.flash = Math.max(0, e.flash - dt);
        if (e.zone) { const b = e.zone.body; e.x = b.x; e.y = b.y; e.vx = b.velocity.x; e.vy = b.velocity.y; e.onGround = b.blocked.down; e.hitWall = b.blocked.left || b.blocked.right; }
        if (e.def && this.updEnnemiType(e, dt)) continue;
        if ('sbnh'.includes(e.k)) { // Gobelins : marchent, font demi-tour au mur ou au bord du vide
          if (e.k === 'b') e.garde = Math.max(0, e.garde - dt);
          if (e.hitWall) e.dir = (e.zone.body.blocked.left ? 1 : -1);
          if (e.onGround) { const fx = e.dir > 0 ? e.x + e.w + 2 : e.x - 2, b = at(Math.floor(fx / T), Math.floor((e.y + e.h + 4) / T)); if (b !== 1 && b !== 2) e.dir *= -1; }
          // ronde (cases) : le garde ne s'éloigne pas de son poste, pour ne jamais attendre le joueur au bord d'un trou
          if (e.def && e.def.ronde) { if (e.x0 === undefined) e.x0 = e.x; if ((e.x - e.x0) * e.dir > e.def.ronde * T) e.dir *= -1; }
          e.vx = approach(e.vx, e.garde > 0 ? 0 : e.dir * (e.k === 'b' ? 35 : e.k === 'h' ? 30 : e.k === 'n' ? 40 : 55), 500 * dt); e.vy = Math.min(e.vy + 2000 * dt, 700);
          e.zone.body.setVelocity(e.vx, e.vy);
          if (e.y > this.MAPH + 60) { e.dead = true; e.zone.body.enable = false; }
        } else if (e.k === 'w') { // Chauve-souris : vole et fonce vers Kaïren
          const dx = k.x + k.w / 2 - (e.x + 10), dy = k.y + 12 - (e.y + 10), d = Math.hypot(dx, dy);
          if (d < 170 && !k.dead) { e.ox = approach(e.ox, clamp(dx * 0.6, -70, 70), 55 * dt); e.oy = approach(e.oy, clamp(dy * 0.6, -50, 60), 55 * dt); }
          else { e.ox = approach(e.ox, 0, 40 * dt); e.oy = approach(e.oy, 0, 40 * dt); }
          e.x = e.ax + Math.sin(e.t * 1.2) * 42 + e.ox - 13; e.y = e.ay + Math.sin(e.t * 2.1) * 16 + e.oy - 10; e.dir = Math.cos(e.t * 1.2) + e.ox * 0.02 >= 0 ? 1 : -1;
          
        } else {                  // Golem : marche, se prépare (yeux rouges), puis charge
          e.vy = Math.min(e.vy + 2000 * dt, 700);
          const px = k.x + k.w / 2, ex = e.x + e.w / 2, near = !k.dead && Math.abs(px - ex) < 330 && Math.abs(k.y - e.y) < 170;
          if (e.st === 'walk') { e.dir = px < ex ? -1 : 1; e.vx = approach(e.vx, near ? e.dir * 40 : 0, 300 * dt); e.stT -= dt; if (near && e.stT <= 0) { e.st = 'wind'; e.stT = 0.55; e.vx = 0; } }
          else if (e.st === 'wind') { e.vx = approach(e.vx, 0, 600 * dt); e.stT -= dt; if (e.stT <= 0) { e.st = 'lunge'; e.stT = 0.55; this.shake(3); this.dust(ex, e.y + e.h, 10); } }
          else { e.stT -= dt; e.vx = e.dir * 300; if (Math.random() < 0.4) this.dust(ex - e.dir * 20, e.y + e.h, 1); if (e.stT <= 0) { e.st = 'walk'; e.stT = 1.8 + Math.random(); } }
          const nx = e.x + e.vx * dt;
          if (nx < e.minX || nx + e.w > e.maxX) { e.vx = 0; if (e.st === 'lunge') { e.st = 'walk'; e.stT = 1.6; } }
          e.zone.body.setVelocity(e.vx, e.vy);
        }
      }
    }

    /* ---------- Objets à ramasser, sauvegardes, portail, panneaux ---------- */
    updPickups(dt) {
      const k = this.pl, pcx = k.x + k.w / 2, pcy = k.y + k.h / 2;
      for (const c of this.crystals) {
        if (c.got) continue; const dx = pcx - c.x, dy = pcy - c.y, d = Math.hypot(dx, dy) || 0.001;
        if (d < COA.porteeAimant() && !k.dead) { c.x += dx / d * Math.min(d, (260 + COA.porteeAimant() * 1.5) * dt); c.y += dy / d * Math.min(d, 320 * dt); }
        if (d < 16 && !k.dead) { c.got = true; this.run.cr += c.v; COA.SFX.coin(); this.burst(c.x, c.y, c.v > 1 ? 16 : 7, C.CY, 120); COA.ui.majHUD(); }
      }
      for (const r of this.runes) {
        if (r.got) continue;
        if (Math.hypot(pcx - r.x, pcy - r.y) < 22 && !k.dead) {
          r.got = true; this.run.runes++; if (!COA.PG.runes.includes(r.id)) { COA.PG.runes.push(r.id); COA.sauver(); }
          COA.SFX.secret(); this.burst(r.x, r.y, 30, C.GOLD, 200); COA.ui.toast('Fragment de mémoire trouvé !', true); COA.ui.majHUD();
          // Souvenir lié au fragment (COA.SCENES['souvenir:<id>'], vide tant que le projet vidéo ne l'a pas écrit)
          const cs = 'souvenir:' + r.id;
          if (COA.jouerScenes && COA.sceneAJouer(cs)) { this.etat = 'scene'; this.physics.world.pause(); COA.jouerScenes([cs], () => { if (this.etat === 'scene') { this.etat = 'play'; this.physics.world.resume(); } }); }
        }
      }
      // Rencontres pendant la course (COA.NIVEAUX[].rencontres : [{ x: case, scene: clé }]), comme dans la vidéo de l'E01
      const ren = (COA.infoNiveau(this.niv.cle) || {}).rencontres;
      if (ren && COA.jouerScenes && this.etat === 'play' && !k.dead) for (const rc of ren) {
        if (pcx >= rc.x * T && COA.sceneAJouer(rc.scene)) { this.etat = 'scene'; this.physics.world.pause(); k.vx = 0; COA.jouerScenes([rc.scene], () => { if (this.etat === 'scene') { this.etat = 'play'; this.physics.world.resume(); } }); break; }
      }
      for (const o of this.orbs) {
        o.t += dt;
        if (o.t < 0.35) { o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
        else { const dx = pcx - o.x, dy = pcy - o.y, d = Math.hypot(dx, dy) || 1, sp = 260 + o.t * 700; o.x += dx / d * Math.min(d, sp * dt); o.y += dy / d * Math.min(d, sp * dt); if (d < 12) { o.done = true; this.run.cr++; COA.SFX.coin(); COA.ui.majHUD(); } }
      }
      this.orbs = this.orbs.filter(o => !o.done);
      for (let i = this.cpIdx + 1; i < this.cps.length; i++) {
        const c = this.cps[i];
        if (k.x + k.w / 2 > c.x - 8 && Math.abs(k.y + k.h - c.y) < 90) {
          this.cpIdx = i; c.on = true; if (COA.diff().soin) k.hp = COA.maxHp(); COA.SFX.cp(); this.burst(c.x, c.y - 20, 24, C.CY, 150);
          COA.ui.toast('Point de sauvegarde · ' + ((COA.persoActif && COA.persoActif().nom) || 'Kaïren') + ' reprend des forces'); COA.ui.majHUD();
        }
      }
      const A = this.autel;
      if (A && !A.pris && !k.dead && Math.hypot(pcx - A.x, pcy - (A.y - 22)) < 24) COA.prendreAutel(this, A);
      if (this.portail && !k.dead && Math.hypot(pcx - this.portail.x, pcy - (this.portail.y - 34)) < 28) this.clearLevel();
      this.panneauActif = null;
      for (const s of this.panneaux) if (Math.abs(pcx - s.x) < 56 && Math.abs(k.y + k.h - s.y) < 70) { this.panneauActif = s; break; }
    }
    updParts(dt) {
      for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= Math.pow(p.dr, dt * 60); p.vy *= Math.pow(p.dr, dt * 60); if (p.toX !== undefined) { p.x += (p.toX - p.x) * Math.min(1, dt * 1.8); p.y += (p.toY - p.y) * Math.min(1, dt * 1.8); } }
      this.parts = this.parts.filter(p => p.t < p.life); if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500);
    }
    updCam(dt) {
      const k = this.pl, kx = k.x + k.w / 2;
      let tx = clamp(kx - this.W * 0.42 + k.face * 46, 0, this.MAPW - this.W);
      // Combat de boss : la caméra cadre Kaïren ET le boss (Kaïren reste à l'écran)
      const b = this.boss;
      if (b && b.st !== 'vaincu' && b.vis !== false) {
        const bx = b.x + b.w / 2, mid = kx * 0.55 + bx * 0.45;
        tx = clamp(clamp(mid - this.W / 2, kx - this.W * 0.82, kx - this.W * 0.18), 0, this.MAPW - this.W);
      }
      const ty = clamp(k.y + k.h - this.H * 0.62, 0, this.MAPH - this.H);
      this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 5); this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 4);
    }

    /* ---------- Boucle principale (appelée par Phaser à chaque image) ---------- */
    update(time, delta) {
      const dt = Math.min(0.05, delta / 1000);
      this.tm += dt;
      const e = this.etat;
      if (e === 'play') {
        if (this.hitstop > 0) { this.hitstop -= dt; if (this.hitstop <= 0) this.physics.world.resume(); }
        else {
          this.run.time += dt;
          if (this.updMecaniques) this.updMecaniques(dt);
          this.updPlayer(this.pl, dt); this.updEnemies(dt); if (this.updProjs) this.updProjs(dt); if (this.boss) this.updBoss(dt);
          if (this.etat === 'play' || this.etat === 'dying') { this.updPickups(dt); }
          this.updParts(dt); this.updCam(dt);
          for (const z of this.secrets) z.a = approach(z.a, z.rev ? 0 : 1, dt * 1.8);
          for (const c of this.cps) if (c.on && Math.random() < 0.08) this.part({ x: c.x + (Math.random() - .5) * 10, y: c.y - 24, vy: -40, life: 0.8, s: 1.6, c: C.CY, dr: 1 });
          if (this.portail && !(COA.infoNiveau(this.niv.cle) || {}).finPonton && Math.random() < 0.3) this.part({ x: this.portail.x + (Math.random() - .5) * 50, y: this.portail.y - 34 + (Math.random() - .5) * 70, life: 0.9, s: 1.6, c: C.CW, dr: 1, toX: this.portail.x, toY: this.portail.y - 34 });
        }
        COA.ui.majChrono(); COA.ui.majEnergie();
      } else if (e === 'dying') { this.updParts(dt); this.updEnemies(dt); if (this.boss) this.updBoss(dt); }
      else if (e === 'title' || e === 'select' || e === 'shop' || e === 'help') {
        this.attract += dt; this.cam.x = (Math.sin(this.attract * 0.035 - 1.4) * 0.5 + 0.5) * (this.MAPW - this.W); this.cam.y = this.MAPH - this.H; this.updParts(dt);
      }
      this.shakeA = Math.max(0, this.shakeA - dt * 28);
      this.dessiner();
    }

    /* ---------- États de partie ---------- */
    // cle = 'niveau1', 'arene'… ; sans cle : on rejoue le niveau en cours
    startLevel(cle) {
      this.physics.world.resume(); this.hitstop = 0;
      if (cle && cle !== this.niv.cle) this.chargerNiveau(cle);
      this.resetWorld(); this.etat = 'play'; COA.ui.debutNiveau(); COA.viderAppuis();
      if (this.boss) this.debutCombat();
    }
    pause() { if (this.etat !== 'play') return; this.etat = 'pause'; this.physics.world.pause(); COA.ui.show('sPause'); }
    resume() { this.etat = 'play'; if (this.hitstop <= 0) this.physics.world.resume(); COA.ui.show(null); COA.viderAppuis(); }
    reprendreSauvegarde() {
      // Boss : on reprend à la phase atteinte (sauvegarde à mi-combat)
      if (this.boss) { const b = this.boss; this.repriseBoss = b.phase >= 2 && b.st !== 'vaincu' ? { cle: this.niv.cle, phase: b.phase } : null; return this.startLevel(); }
      this.physics.world.resume(); this.spawnPlayer(); this.pl.hp = COA.maxHp(); this.etat = 'play'; COA.ui.show(null); COA.ui.majHUD(); }
    menu(etat) { this.etat = etat; this.physics.world.resume(); }
    clearLevel() {
      if (this.etat !== 'play') return;
      this.etat = 'clear'; this.physics.world.pause();
      const PG = COA.PG, run = this.run;
      PG.plays++; const notes = COA.finPartie(this.niv.cle, run); COA.sauver(); notes.forEach((n, i) => this.time.delayedCall(400 + i * 1800, () => COA.ui.toast(n, true)));
      COA.SFX.clear(); this.burst(this.portail.x, this.portail.y - 34, 60, C.CW, 300);
      // Niveau suivi d'une « suite » (réglée dans COA.NIVEAUX) : le portail y mène directement
      const suite = COA.infoNiveau(this.niv.cle).suite;
      if (suite) {
        const cam = this.cameras.main;
        const v = COA.calme() ? 0 : 255; // fondu noir si « réduire les flashs »
        // la scène '<niveau>:apres' se joue d'abord, sur le niveau encore visible (sinon elle s'affichait sur l'écran déjà
        // blanc du fondu), puis fondu et niveau suivant
        const fondu = () => {
          if (this.etat !== 'clear') return;
          cam.fadeOut(450, v, v, v);
          this.time.delayedCall(500, () => { if (this.etat !== 'clear') return; this.startLevel(suite); cam.fadeIn(500, v, v, v); });
        };
        this.time.delayedCall(450, () => { if (this.etat !== 'clear') return; COA.jouerScenes ? COA.jouerScenes([this.niv.cle + ':apres'], fondu) : fondu(); });
        return;
      }
      this.time.delayedCall(700, () => { if (this.etat === 'clear') COA.ui.ecranVictoire(run, this.runes.filter(r => r.got).length, this.runes.length, this.niv.cle); });
    }

    /* ---------- Taille de l'écran (appelée par main.js) ---------- */
    redimensionner(W, K) {
      // Zoom de caméra (réglage « Caméra ») : la vue montre moins de monde, en plus gros
      // (pas dans les arènes : le combat de boss a besoin de toute la largeur)
      this.Wbase = W;
      const z = this.niv && COA.infoNiveau(this.niv.cle).arene ? 1 : (COA.boutons.zoom || 100) / 100;
      this.W = W / z; this.H = R.HAUTEUR / z; this.K = K;
      const cam = this.cameras.main; cam.setSize(Math.round(W * K), Math.round(R.HAUTEUR * K)); cam.setZoom(K * z);
      this.vignette.setDisplaySize(W, this.H);
      if (this.pl && this.etat !== 'title') this.snapCam();
    }

    /* ---------- Affichage ---------- */
    dessiner() {
      const W = this.W, H = this.H, tm = this.tm, Hl = this.halos, D = COA.PROF;
      const enJeu = ['play', 'pause', 'dying', 'dead', 'clear', 'carte'].includes(this.etat);
      const sx = (Math.random() - .5) * this.shakeA, sy = (Math.random() - .5) * this.shakeA;
      const ox = this.cam.x + sx, oy = this.cam.y + sy;
      this.cameras.main.centerOn(ox + W / 2, oy + H / 2);
      Hl.debut();

      // Ciel, astre, brume (fixés à l'écran) : forêt = ciel de nuit et lune ; autres mondes : réglages de src/art/mondes/
      const g = this.gCiel; g.clear(); const M = this.mondeCfg;
      const vy = this.MAPH - H - this.cam.y, BW = COA.LARGEUR_FOND;
      let mx = ox + W * 0.78 - this.cam.x * 0.015, my = oy + 62;
      if (!M) {
        g.fillLinearGradient(ox, oy, ox, oy + H, [0x030d16, { color: 0x0a2532, offset: 0.55 }, 0x0f3540]); g.fillRect(ox - 2, oy - 2, W + 4, H + 4);
        Hl.ajoute(mx, my, 120, [120, 210, 230], 0.18, D.CIEL + 0.1); Hl.ajoute(mx, my, 40, [220, 245, 255], 0.35, D.CIEL + 0.1);
        g.fillStyle(0xd8f3fb, 1); g.fillCircle(mx, my, 17); g.fillStyle(0x96bec8, 0.35); g.fillCircle(mx - 5, my - 3, 4); g.fillCircle(mx + 6, my + 5, 3);
      } else {
        const c0 = parseInt(M.ciel[0].slice(1), 16), c1 = parseInt(M.ciel[1].slice(1), 16);
        g.fillLinearGradient(ox, oy, ox, oy + H, [c0, c1]); g.fillRect(ox - 2, oy - 2, W + 4, H + 4);
        if (M.astre) {
          const A = M.astre; mx = ox + W * A.x - this.cam.x * 0.015; my = oy + A.y * 0.55 + vy * 0.05;
          Hl.ajoute(mx, my, A.r * 5, A.c, 0.3, D.CIEL + 0.1); g.fillStyle(COA.rgb(A.c.map(v => Math.min(255, v + 40))), 1); g.fillCircle(mx, my, A.r);
        }
        if (M.aurore) for (let i = 0; i < 7; i++) Hl.ajoute(ox + (i * 140 - (this.cam.x * 0.05) % 140) , oy + 70 + Math.sin(tm * 0.3 + i) * 14, 90, [90, 255, 180], 0.08, D.CIEL + 0.1);
      }
      for (const f of this.fonds) { if (!f.ok) continue; const off = ((this.cam.x * f.f) % BW + BW) % BW, yy = oy + vy * f.yf - (R.HAUTEUR - H); f.a.setPosition(ox - off, yy).setDisplaySize(BW, R.HAUTEUR); f.b.setPosition(ox + BW - off, yy).setDisplaySize(BW, R.HAUTEUR); }
      const b = this.gBrume; b.clear();
      const brume = M ? M.brume : [140, 200, 210], bc = brume ? COA.rgb(brume) : 0;
      if (!M) { b.fillStyle(0x78c8dc, 0.035); b.beginPath(); b.moveTo(mx - 20, oy); b.lineTo(mx + 30, oy); b.lineTo(mx - 90, oy + H); b.lineTo(mx - 200, oy + H); b.closePath(); b.fillPath(); }
      if (brume) for (let i = 0; i < 2; i++) {
        const fy = oy + 210 + i * 70 + vy * 0.4;
        b.fillLinearGradient(0, fy - 30, 0, fy + 30, [{ color: bc, alpha: 0 }, { color: bc, alpha: M ? 0.12 : 0.07, offset: 0.5 }, { color: bc, alpha: 0 }]);
        b.fillRect(ox - 2, fy - 30, W + 4, 60);
      }
      // Voile coloré (sous l'eau…)
      if (!this.gVoile) this.gVoile = this.add.graphics().setDepth(D.VIGNETTE - 0.1);
      this.gVoile.clear(); if (M && M.voile) { this.gVoile.fillStyle(COA.rgb(M.voile), M.voile[3] / 255); this.gVoile.fillRect(ox - 2, oy - 2, W + 4, H + 4); }

      const inView = (x, m) => x > ox - m && x < ox + W + m;
      // Lucioles
      const pd = this.pDecor; pd.clear();
      const typeP = M ? M.particules : 'lucioles', MH = this.MAPH;
      // Position d'une particule d'ambiance selon le monde (flocons qui tombent, braises et bulles qui montent…)
      const posP = f => typeP === 'flocons' || typeP === 'plumes' ? [f.x + Math.sin(tm * 0.7 + f.ph) * 26, ((f.y + tm * (typeP === 'flocons' ? 34 : 14)) % MH + MH) % MH]
        : typeP === 'braises' || typeP === 'bulles' ? [f.x + Math.sin(tm * 1.3 + f.ph) * 10, ((f.y - tm * (typeP === 'braises' ? 40 : 26)) % MH + MH) % MH]
        : [f.x + Math.sin(tm * 0.5 + f.ph) * 30, f.y + Math.sin(tm * 0.8 + f.ph * 2) * 16];
      this.posP = posP;
      for (const f of this.lucioles) {
        const [x, y] = posP(f);
        if (x < ox - 20 || x > ox + W + 20 || y < oy - 20 || y > oy + H + 20) continue;
        if (typeP === 'lucioles' || typeP === 'braises') { const a = 0.35 + 0.35 * Math.sin(tm * 2.2 + f.ph * 3); Hl.ajoute(x, y, 7, f.c, a, D.LUCIOLES); }
      }
      // Décor du niveau
      for (const s of this.panneaux) if (inView(s.x, 40)) COA.dessinerPanneau(pd, Hl, tm, s);
      for (const c of this.cps) if (inView(c.x, 40)) COA.dessinerSauvegarde(pd, Hl, tm, c);
      this.gPortail.clear(); const fx = this.pFx; fx.clear();
      if (this.portail && inView(this.portail.x, 100)) ((COA.infoNiveau(this.niv.cle) || {}).finPonton && COA.dessinerBoutPonton ? COA.dessinerBoutPonton : COA.dessinerPortail)(this.gPortail, fx, Hl, tm, this.portail);
      const visSecret = (COA.infoNiveau(this.niv.cle) || {}).secretVisuel;   // chapitre 1 : objets du port, ni fond sombre ni halo cyan
      for (const z of this.secrets) {
        const B = z.B;
        if (inView(B.x, 200) && !visSecret && COA.R.SECRETS_OBJETS) { pd.fillStyle = 'rgba(12,8,6,.9)'; pd.fillRect(B.x, B.y, B.w, B.h); Hl.ajoute(B.x + B.w / 2, B.y + B.h - 20, 70, C.CY, 0.12, D.DECOR_HALO); }
        z.img.setAlpha(z.a).setVisible(z.a > 0.01);
      }

      // Objets et ennemis
      const po = this.pObjets; po.clear();
      for (const c of this.crystals) if (!c.got && inView(c.x, 30)) COA.dessinerEclat(po, Hl, tm, c);
      for (const r of this.runes) if (!r.got && inView(r.x, 40)) COA.dessinerRune(po, Hl, tm, r);
      if (this.autel && inView(this.autel.x, 40) && COA.dessinerAutel) COA.dessinerAutel(po, Hl, tm, this.autel);
      for (const e of this.enemies) { if (e.spr) e.spr.setVisible(false); if (e.dead || !inView(e.x, 80)) continue; if (e.def && this.dessinerEnnemiMonde(Hl, e)) continue; if (e.k === 's' || e.k === 'b') COA.dessinerGobelin(po, Hl, e); else if (e.k === 'w') COA.dessinerChauveSouris(po, Hl, e); else COA.dessinerGolem(po, Hl, e); }
      if (this.dessinerProjs) this.dessinerProjs(Hl);
      if (this.dessinerMecaniques) this.dessinerMecaniques(Hl, ox, oy);
      if (this.dessinerBoss) this.dessinerBoss(Hl, enJeu);

      // Kaïren
      const pk = this.pKairo; pk.clear();
      COA.cacherKairo(this);
      if (this.pl && enJeu) COA.dessinerKairo(pk, fx, Hl, tm, this.pl);

      // Orbes et particules
      const pp = this.pParts; pp.clear();
      for (const o of this.orbs) { Hl.ajoute(o.x, o.y, 8, C.CY, 0.7, D.PARTICULES_HALO); pp.fillStyle = '#d9f9ff'; pp.fillRect(o.x - 1.5, o.y - 1.5, 3, 3); }
      for (const p of this.parts) {
        const k = 1 - p.t / p.life;
        if (p.bolt) { COA.eclair(fx, p.x, p.y, p.x + Math.cos(p.ang) * p.len, p.y + Math.sin(p.ang) * p.len, 4, 7, '#cff6ff', 1.5, k); continue; }
        if (p.glow) Hl.ajoute(p.x, p.y, p.s * 3, p.c, k * 0.8, D.PARTICULES_HALO);
        pp.g.fillStyle(COA.rgb(p.c), p.glow ? k : k * 0.7); pp.g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      this.dessinerPouvoirs(pp.g, Hl);
      for (const f of this.lucioles) {
        const [x, y] = this.posP(f), tP = M ? M.particules : 'lucioles';
        if (x < ox - 20 || x > ox + W + 20 || y < oy - 20 || y > oy + H + 20) continue;
        if (tP === 'bulles') { pd.g.lineStyle(1, COA.rgb(f.c), 0.6); pd.g.strokeCircle(x, y, 1.5 + (f.ph % 2)); continue; }
        const s2 = tP === 'flocons' ? 2 : tP === 'plumes' ? 2.4 : 1.6;
        pd.g.fillStyle(COA.rgb(f.c), tP === 'lucioles' || tP === 'braises' ? 0.55 + 0.35 * Math.sin(tm * 2.2 + f.ph * 3) : 0.7); pd.g.fillRect(x - s2 / 2, y - s2 / 2, s2, s2);
      }

      // Bulle de texte des panneaux
      this.gBulle.clear();
      if (this.panneauActif && this.etat === 'play') {
        const s = this.panneauActif, t = this.texteBulle;
        if (t.text !== s.t) t.setText(s.t);
        const bw = Math.min(232, t.width + 22), bh = t.height + 14;
        const bx = clamp(s.x - bw / 2, ox + 6, ox + W - bw - 6), by = s.y - 48 - bh;
        this.gBulle.fillStyle(0x041018, 0.92).fillRoundedRect(bx, by, bw, bh, 8).lineStyle(1, 0x4fd1ff, 0.55).strokeRoundedRect(bx, by, bw, bh, 8);
        t.setPosition(bx + 11, by + 7).setVisible(true);
      } else this.texteBulle.setVisible(false);

      // Premier plan (fougères) et vignette
      for (const f of this.fougeres) {
        const x = f.x - this.cam.x * 1.2, vis = x > -120 && x < W + 120;
        f.im.setVisible(vis);
        // Premier plan accroché au sol : quand la caméra monte, les fougères descendent un peu plus vite que le décor (parallaxe 1.2)
        if (vis) f.im.setPosition(ox + x, oy + H + 8 - (this.cam.y - (this.MAPH - H)) * 1.2);
      }
      this.vignette.setPosition(ox, oy);
      Hl.fin();
    }
  }
  COA.SceneJeu = SceneJeu;
})();
