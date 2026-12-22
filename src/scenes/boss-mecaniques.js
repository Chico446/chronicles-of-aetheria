/* =====================================================================
   MÉCANIQUES COMPLÈTES DES BOSS 3 À 11 (bêta 0.9)
   Chaque boss garde son moteur commun (boss-mondes.js) et gagne ici
   une mécanique d'arène qui lui est propre, surtout à partir de la phase 2 :
     Reine Crapaude   : marée de vase après ses sauts (Kaïren ralenti) + vraie langue
     Ver de Cristal   : plante des cristaux tranchants quand il jaillit
     Pharaon-Scarabée : les sables mouvants s'étendent et t'enlisent
     Mère-Champignon  : l'arène plonge dans le noir, seules les lueurs éclairent
     Léviathan        : courants marins qui changent de sens
     Yéti des Glaces  : boules de neige qui roulent (et peuvent l'assommer)
     Roi Spectral     : copies fantômes quand il se téléporte
     Seigneur de Magma: la lave monte, il faut grimper
     Horloger         : ralentit le temps de Kaïren (le dash y échappe)
   Les chiffres se règlent dans COA.R.BOSS_MECA ci-dessous.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, clamp = COA.clamp, ov = COA.ov, $ = id => document.getElementById(id);
  const BM = COA.R.BOSS_MECA = {
    VASE: { DUREE: [0, 3, 4.5], H: 18 },                       // durée de la vase par phase (s), hauteur (px)
    CRISTAL: { NB: [0, 2, 3], VIE: 7, MAX: 5, H: 40 },
    SABLE: { ELARGIT: [0, 2, 3], ENLISE: 1.6 },                // tuiles ajoutées de chaque côté, temps avant d'être enlisé (s)
    NUIT: { BOSS: 120, BOSS_EPUISE: 170, SPORE: 46, SOL: 30, CHAMPI: 110, CHAMPI_T: 4, SBIRE: 34 },
    COURANT: { FORCE: [0, 0.7, 0.9], CALME: 2.2, ANNONCE: 1.2, POUSSE: 3.4 },
    BOULE: { V: 300, R0: 14, R1: 28, NB: [0, 1, 2], DEGATS: 3 },
    COPIES: [0, 1, 2],
    LAVE: { GRONDE: 1.2, MONTE: 1.2, RESTE: [0, 3.5, 4.5], DESCEND: 1.0, H: 46, TIR: [0, 1.1, 0.75] },
    RALENTI: { F: 0.45, DUREE: [0, 2.8, 3.4] }
  };
  const B = COA.BOSS_MONDES;

  /* ---------- Les fiches gagnent leurs nouvelles attaques et un conseil ---------- */
  const ajoute = (id, conseil, cycles) => {
    const D = B[id]; if (!D) return;
    if (!D.conseils.includes(conseil)) D.conseils.push(conseil);
    if (cycles) cycles.forEach((c, i) => { if (c) D.cycles[i] = c; });
  };
  ajoute('reine_crapaude', 'Enragée, ses sauts font déborder <b>la vase</b> : tu y es ralenti, réfugie-toi sur les nénuphars.');
  ajoute('ver_cristal', 'Quand il jaillit, il plante des <b>cristaux tranchants</b> : casse-les à l\'épée ou saute par-dessus.');
  ajoute('pharaon', 'Les <b>sables mouvants</b> s\'étendent à chaque phase : ne reste pas planté dedans, tu t\'enlises !');
  ajoute('mere_champignon', 'Blessée, elle plonge l\'arène dans <b>le noir</b> : les spores et les champignons rebondissants éclairent.');
  ajoute('leviathan', 'Blessé, il soulève des <b>courants</b> qui changent de sens : les bulles montrent d\'où ça va pousser.');
  ajoute('yeti', 'Quand il percute un mur, une <b>boule de neige</b> dévale : saute-la… ou laisse-la l\'assommer !');
  ajoute('roi_spectral', 'Il se dédouble en <b>copies fantômes</b> : le vrai a une ombre au sol. Frapper une copie libère une âme.');
  ajoute('seigneur_magma', 'Il fait <b>monter la lave</b> : grimpe sur les plates-formes (double saut) et esquive ses boules de feu.',
    [null, ['lave', 'saut', 'tir', 'saut'], ['lave', 'saut', 'saut', 'pluie', 'tir', 'invoque']]);
  ajoute('horloger', 'Il <b>ralentit le temps</b> autour de toi : ton dash, lui, y échappe.',
    [null, ['ralenti', 'balayage', 'invoque', 'teleport', 'midi'], ['ralenti', 'balayage', 'balayage', 'tir', 'teleport', 'midi']]);

  function bip(f, d, type, vol) {
    const A = COA.audio && COA.audio(); if (!A || COA.muted) return;
    const o = A.ac.createOscillator(), g = A.ac.createGain(), t = A.ac.currentTime;
    o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + d + 0.02);
  }
  function hud(txt, alerte) {
    const e = $('sig'); if (!e || !txt) return;
    e.classList.remove('hide'); if (e.textContent !== txt) e.textContent = txt; e.classList.toggle('alerte', !!alerte);
  }
  const box = k => ({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 });
  const actif = sc => sc.boss && sc.boss.gen && sc.bm && sc.boss.st !== 'vaincu';
  const astuce = (sc, cle, txt) => { sc.astucesBM = sc.astucesBM || {}; if (!sc.astucesBM[cle]) { sc.astucesBM[cle] = true; COA.ui.toast(txt, true); } };

  /* ---------- Création / remise à zéro ---------- */
  const creer0 = P.creerBossMonde;
  P.creerBossMonde = function (o) {
    creer0.call(this, o);
    (this.bm && this.bm.copies || []).forEach(c => c.spr && c.spr.destroy());
    this.bm = { vase: 0, cristaux: [], boules: [], copies: [], lave: null, laveY: null, cour: { t: 0, dir: 1, f: 0 }, enlise: 0, ralenti: 0, phaseVue: 0, lumi: [], champi: {} };
    this.ralenti = 0; this.bossVent = 0;
  };

  /* ---------- Effets sur Kaïren ---------- */
  // vase (ralentit comme le sable) et courants
  const zones0 = P.zonesKairo;
  P.zonesKairo = function (k) {
    const r = zones0 ? zones0.call(this, k) : { fx: 0, fy: 0 };
    if (!actif(this)) return r;
    const b = this.boss;
    if (this.bm.vase > 0 && k.y + k.h >= b.sol - 4) r.sable = true;
    if (this.bossVent) r.fx += this.bossVent;
    return r;
  };
  // Temps ralenti : Kaïren vit à F × la vitesse normale (sauf pendant un dash)
  const updPlayer0 = P.updPlayer;
  P.updPlayer = function (k, dt) {
    const body = this.kZone && this.kZone.body;
    if (!body || k.dead) return updPlayer0.call(this, k, dt);
    const fAvant = k.fRal || 1;
    if (fAvant !== 1) { body.velocity.x /= fAvant; body.velocity.y /= fAvant; }
    const f = this.ralenti > 0 && actif(this) && !(k.dashT > 0) ? BM.RALENTI.F : 1;
    updPlayer0.call(this, k, dt * f);
    if (f !== 1) { body.velocity.x *= f; body.velocity.y *= f; }
    k.fRal = f;
  };

  /* ---------- Nouvelles attaques : lave (Magma) et ralenti (Horloger) ---------- */
  const lancer0 = P.lancerAttaque;
  P.lancerAttaque = function (b) {
    if (b.att === 'lave') {
      b.st = 'lave'; b.stT = 99; this.bm.lave = { t: 0, tir: 0 };
      astuce(this, 'lave', 'La lave monte : grimpe sur une plate-forme !');
      COA.SFX.grognement(); this.shake(5); return;
    }
    if (b.att === 'ralenti') {
      b.st = 'ralenti'; b.stT = 0.7; this.ralenti = BM.RALENTI.DUREE[b.phase - 1] || 2.8;
      astuce(this, 'ralenti', 'Le temps ralentit… ton dash y échappe !');
      COA.SFX.impact(b.kind); bip(220, 0.6, 'triangle', 0.1); return;
    }
    return lancer0.call(this, b);
  };

  const upd0 = P.updBossMonde;
  P.updBossMonde = function (dt) {
    const b = this.boss, bm = this.bm;
    if (b.st === 'lave' || b.st === 'ralenti') {
      b.t += dt; b.flash = Math.max(0, b.flash - dt); b.stT -= dt; b.y = b.sol - b.h; b.vy = 0;
      const k = this.pl; b.dir = k.x + k.w / 2 < b.x + b.w / 2 ? -1 : 1;
      if (b.st === 'lave') this.updLave(b, dt);
      else if (b.stT <= 0) this.finAttaque(b);
      this.updOndes(dt); this.updChutes(dt);
    } else upd0.call(this, dt);
    if (bm) this.updMecaBoss(b, dt);
  };

  P.updLave = function (b, dt) {
    const L = BM.LAVE, lv = this.bm.lave, k = this.pl, ph = b.phase - 1, reste = L.RESTE[ph] || 3.5;
    lv.t += dt;
    const t1 = L.GRONDE, t2 = t1 + L.MONTE, t3 = t2 + reste, t4 = t3 + L.DESCEND, haut = b.sol - L.H;
    if (lv.t < t1) { this.bm.laveY = b.sol; if (Math.random() < 0.5) this.part({ x: b.minX + Math.random() * (b.maxX - b.minX), y: b.sol - 2, vy: -80 - Math.random() * 80, life: 0.5, s: 3, c: [255, 160, 60], g: 300 }); if (Math.random() < 0.08) this.shake(2); }
    else if (lv.t < t2) this.bm.laveY = b.sol - (b.sol - haut) * ((lv.t - t1) / L.MONTE);
    else if (lv.t < t3) {
      this.bm.laveY = haut; lv.tir -= dt;
      if (lv.tir <= 0 && !k.dead) {    // boules de feu sur Kaïren réfugié en hauteur
        lv.tir = L.TIR[ph] || 1;
        const cx = b.x + b.w / 2, oy = b.y + b.h * 0.3, an = Math.atan2(k.y + k.h / 2 - oy, k.x + k.w / 2 - cx), v = 230;
        (this.projs = this.projs || []).push({ x: cx, y: oy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0, nom: b.D.proj, dir: Math.cos(an) < 0 ? -1 : 1 });
        COA.SFX.swing(1);
      }
    } else if (lv.t < t4) this.bm.laveY = haut + (b.sol - haut) * ((lv.t - t3) / L.DESCEND);
    else { this.bm.laveY = null; this.bm.lave = null; this.finAttaque(b); }
  };

  /* ---------- Mécaniques permanentes, selon le boss et la phase ---------- */
  P.updMecaBoss = function (b, dt) {
    const bm = this.bm, k = this.pl, kind = b.kind, ph = b.phase, kx = k.x + k.w / 2;
    if (b.st === 'vaincu') { this.ralenti = 0; this.bossVent = 0; bm.vase = 0; bm.laveY = null; bm.copies.forEach(c => c.fini = true); this.nettoyerCopies(); return; }
    const nouvellePhase = bm.phaseVue !== ph; bm.phaseVue = ph;
    bm.lumi = [];
    this.ralenti = Math.max(0, this.ralenti - dt);
    bm.vase = Math.max(0, bm.vase - dt);

    // Fin d'attaque : déclencheurs propres à chaque boss
    const st = b.st, avant = bm.stAvant; bm.stAvant = st;
    if (avant && avant !== st) {
      if (kind === 'reine_crapaude' && avant === 'saut' && ph >= 2) { bm.vase = BM.VASE.DUREE[ph - 1]; astuce(this, 'vase', 'La vase déborde : tu es ralenti au sol !'); this.burst(b.x + b.w / 2, b.sol, 30, [110, 130, 60], 200); }
      if (kind === 'ver_cristal' && avant === 'creuse' && ph >= 2) this.planterCristaux(b);
      if (kind === 'yeti' && avant === 'charge' && st === 'epuise' && ph >= 2 && (b.x <= b.minX + 1 || b.x + b.w >= b.maxX - 1)) this.lancerBoules(b);
      if (kind === 'roi_spectral' && st === 'pause') { bm.copies.forEach(c => c.fini = true); }
    }
    // Lave : brûle Kaïren
    if (bm.laveY !== null && bm.laveY < b.sol - 2 && !k.dead && k.y + k.h > bm.laveY + 6) {
      if (k.inv <= 0 && k.dashT <= 0) { this.causeCoup = 'Lave'; this.hurt(k, kx, -700); }
      else k.vy = -620;
      this.kZone.body.setVelocity(k.vx, k.vy);
    }
    // Ver de Cristal : cristaux
    for (const c of bm.cristaux) {
      c.t += dt; c.h = Math.min(BM.CRISTAL.H, c.t * 160);
      if (c.t > BM.CRISTAL.VIE) { c.fini = true; this.burst(c.x, b.sol - 10, 12, b.D.coul, 140); continue; }
      if (!k.dead && c.h > 12 && ov(box(k), { x: c.x - 10, y: b.sol - c.h, w: 20, h: c.h })) { this.causeCoup = 'Cristal'; this.hurt(k, c.x, -420); }
    }
    bm.cristaux = bm.cristaux.filter(c => !c.fini);
    // Pharaon : sables qui s'étendent + enlisement
    if (kind === 'pharaon') {
      if (nouvellePhase) this.etendreSables(b);
      const Z = this.zonesKairo(k);
      if (ph >= 2 && Z.sable && k.onGround && !k.dead) {
        bm.enlise += dt;
        if (Math.random() < 0.4) this.part({ x: kx + (Math.random() - .5) * 20, y: k.y + k.h - 2, vy: -30, life: 0.4, s: 2, c: [230, 200, 120], g: 200 });
        if (bm.enlise > 0.5) hud('⏳ Sables mouvants : saute !', true);
        if (bm.enlise > BM.SABLE.ENLISE) { bm.enlise = 0; this.causeCoup = 'Sables mouvants'; this.hurt(k, kx, -620); this.kZone.body.setVelocity(k.vx, k.vy); }
      } else bm.enlise = Math.max(0, bm.enlise - dt * 2);
      if (ph >= 2) astuce(this, 'sable', 'Les sables s\'étendent : ne reste pas planté dedans !');
    }
    // Mère-Champignon : noir + lueurs
    if (kind === 'mere_champignon' && ph >= 2) {
      this.nuitCible = 1; astuce(this, 'nuit', 'Il fait noir : suis les lueurs !');
      const N = BM.NUIT;
      bm.lumi.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, r: b.st === 'epuise' ? N.BOSS_EPUISE : N.BOSS });
      for (const c of this.chutes) { bm.lumi.push({ x: c.x, y: b.sol - 4, r: N.SOL }); if (c.t >= c.av) bm.lumi.push({ x: c.x, y: c.y, r: N.SPORE }); }
      for (const p of this.projs || []) bm.lumi.push({ x: p.x, y: p.y, r: N.SPORE });
      for (const e of this.enemies) if (!e.dead && e.invoque) bm.lumi.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, r: N.SBIRE });
      for (const p of this.plats || []) if (p.mode === 'rebond') {
        const id = p.x0 | 0; if (p.ecrase > 0) bm.champi[id] = N.CHAMPI_T;
        bm.champi[id] = Math.max(0, (bm.champi[id] || 0) - dt);
        bm.lumi.push({ x: p.x + p.w / 2, y: p.y - 6, r: bm.champi[id] > 0 ? N.CHAMPI : 40 });
      }
    }
    // Léviathan : courants alternés
    if (kind === 'leviathan') {
      const C = BM.COURANT, cr = bm.cour;
      if (ph < 2) { this.bossVent = 0; }
      else {
        cr.t += dt; const cyc = C.CALME + C.ANNONCE + C.POUSSE, u = cr.t % cyc;
        if (u < dt) cr.dir = kx < (b.minX + b.maxX) / 2 ? -1 : 1;     // pousse vers le mur le plus proche
        const fl = cr.dir > 0 ? '→' : '←';
        if (u < C.CALME) this.bossVent = 0;
        else if (u < C.CALME + C.ANNONCE) {
          this.bossVent = 0; hud('🌊 Courant ' + fl, true);
          if (Math.random() < 0.6) this.part({ x: cr.dir > 0 ? b.minX + 8 : b.maxX - 8, y: b.sol - 20 - Math.random() * 300, vx: cr.dir * 260, vy: -20, life: 0.9, s: 3, c: [200, 235, 255], dr: 0.98 });
        } else {
          this.bossVent = cr.dir * (C.FORCE[ph - 1] || 0.8); hud('🌊 Courant ' + fl + ' : résiste !', true);
          astuce(this, 'courant', 'Les courants te poussent vers le mur : résiste !');
          for (let i = 0; i < 2; i++) this.part({ x: this.cam.x + (cr.dir > 0 ? -10 : this.W + 10), y: this.cam.y + Math.random() * this.H, vx: cr.dir * 520, life: 1.4, s: 2, c: [200, 235, 255], glow: false, dr: 1 });
        }
      }
    }
    // Yéti : boules de neige
    for (const o of bm.boules) {
      o.t += dt; if (o.t < o.av) continue;
      if (o.chute) { o.vy += 1500 * dt; o.y += o.vy * dt; if (o.y + o.r >= b.sol) { o.y = b.sol - o.r; o.chute = false; this.shake(4); this.burst(o.x, b.sol, 14, [240, 248, 255], 160); } continue; }
      o.x += o.dir * BM.BOULE.V * dt; o.r = Math.min(BM.BOULE.R1, o.r + dt * 8); o.y = b.sol - o.r; o.rot += o.dir * BM.BOULE.V * dt / o.r;
      if (Math.random() < 0.5) this.part({ x: o.x - o.dir * o.r, y: b.sol - 3, vy: -40, vx: -o.dir * 40, life: 0.4, s: 2, c: [240, 248, 255], glow: false });
      if (!k.dead && ov(box(k), { x: o.x - o.r + 4, y: o.y - o.r + 4, w: o.r * 2 - 8, h: o.r * 2 - 4 })) { this.causeCoup = 'Boule de neige'; this.hurt(k, o.x, -420); }
      const touche = ov({ x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2 }, b);
      if (touche || o.x < b.minX + o.r - 2 || o.x > b.maxX - o.r + 2) {
        o.fini = true; this.burst(o.x, o.y, 30, [240, 248, 255], 240); this.shake(6);
        if (touche && b.st === 'epuise') { COA.ui.toast('La boule de neige l\'assomme !', true); this.blesserBossMonde(BM.BOULE.DEGATS); }
      }
    }
    bm.boules = bm.boules.filter(o => !o.fini);
    // Roi Spectral : copies à la réapparition
    if (kind === 'roi_spectral') {
      if (b.st === 'teleport' && b.reapparu && !bm.copiesFaites) { bm.copiesFaites = true; this.creerCopies(b); }
      if (b.st !== 'teleport') bm.copiesFaites = false;
      for (const c of bm.copies) { c.t += dt; c.dir = kx < c.x ? -1 : 1; if (c.t > 5) c.fini = true; }
      this.nettoyerCopies();
    }
    // Horloger : temps ralenti
    if (kind === 'horloger' && this.ralenti > 0) {
      hud('⏳ Temps ralenti · ' + this.ralenti.toFixed(1) + ' s', true);
      bm.tic = (bm.tic || 0) - dt; if (bm.tic <= 0) { bm.tic = 0.5; bip(1500, 0.05, 'square', 0.05); }
    }
  };

  P.blesserBossMonde = function (n) {
    const b = this.boss; if (b.st === 'vaincu') return;
    b.pv = Math.max(0, b.pv - n); b.flash = 0.15; COA.SFX.coeur(); COA.ui.majBarreBoss(b);
    if (b.pv <= 0) return this.vaincreBossMonde();
    if (b.phase === 1 && b.pv <= b.max * 2 / 3) { b.phase = 2; b.suite = 0; COA.ui.toast(b.D.phases[0], true); }
    else if (b.phase === 2 && b.pv <= b.max / 3) { b.phase = 3; b.suite = 0; COA.ui.toast(b.D.phases[1], true); this.shake(8); }
  };

  P.planterCristaux = function (b) {
    const n = BM.CRISTAL.NB[b.phase - 1] || 2, cx = b.x + b.w / 2, k = this.pl;
    const xs = [cx - b.w / 2 - 34, cx + b.w / 2 + 34];
    if (n >= 3) xs.push(clamp(k.x + k.w / 2 + (k.x < cx ? -90 : 90), b.minX + 30, b.maxX - 30));
    for (const x of xs.slice(0, n)) if (x > b.minX + 20 && x < b.maxX - 20) this.bm.cristaux.push({ x, t: 0, h: 0 });
    while (this.bm.cristaux.length > BM.CRISTAL.MAX) this.bm.cristaux.shift();
    astuce(this, 'cristal', 'Des cristaux jaillissent : casse-les à l\'épée !');
    COA.SFX.impact(b.kind);
  };
  P.etendreSables = function (b) {
    const e = (BM.SABLE.ELARGIT[b.phase - 1] || 0) * COA.R.TUILE;
    for (const z of this.zones || []) {
      if (z.type !== 'sable') continue;
      if (z.x0 === undefined) { z.x0 = z.x; z.w0 = z.w; }
      z.x = Math.max(b.minX, z.x0 - e); z.w = Math.min(b.maxX, z.x0 + z.w0 + e) - z.x;
      if (e) this.burst(z.x + z.w / 2, b.sol - 4, 24, [230, 200, 120], 200);
    }
  };
  P.lancerBoules = function (b) {
    const n = BM.BOULE.NB[b.phase - 1] || 1, cx = b.x + b.w / 2, dir = cx < (b.minX + b.maxX) / 2 ? -1 : 1, k = this.pl;
    // la boule tombe du plafond côté opposé à Kaïren… et dévale vers le Yéti
    for (let i = 0; i < n; i++) {
      const x = clamp(k.x + k.w / 2 - dir * (70 + i * 160), b.minX + 30, b.maxX - 30);
      this.bm.boules.push({ x, y: b.sol - 330, vy: 0, r: BM.BOULE.R0, dir, t: 0, av: 0.3 + i * 0.7, chute: true, rot: 0 });
    }
    astuce(this, 'boule', 'Une boule de neige dévale : saute… ou laisse-la le percuter !');
  };
  P.creerCopies = function (b) {
    const n = BM.COPIES[b.phase - 1] || 0, k = this.pl, kx = k.x + k.w / 2;
    for (let i = 0; i < n; i++) {
      let x, essai = 0;
      do { x = b.minX + 40 + Math.random() * (b.maxX - b.minX - 80 - b.w); essai++; }
      while (essai < 20 && (Math.abs(x - b.x) < 110 || Math.abs(x + b.w / 2 - kx) < 60 || this.bm.copies.some(c => Math.abs(c.x - b.w / 2 - x) < 100)));
      this.bm.copies.push({ x: x + b.w / 2, t: 0, dir: kx < x ? -1 : 1 });
      this.burst(x + b.w / 2, b.sol - b.h / 2, 20, b.D.coul, 180);
    }
    if (n) astuce(this, 'copies', 'Des copies ! Le vrai Roi a une ombre au sol.');
  };
  P.nettoyerCopies = function () {
    const bm = this.bm;
    for (const c of bm.copies) if (c.fini) { if (c.spr) c.spr.destroy(); c.spr = null; }
    bm.copies = bm.copies.filter(c => !c.fini);
  };

  /* ---------- Coups de Kaïren : cristaux, boules, copies ---------- */
  const frapper0 = P.frapperBossMonde;
  P.frapperBossMonde = function (k, hb, big) {
    const b = this.boss, bm = this.bm;
    if (bm) {
      for (const c of bm.cristaux) if (!k.hit.has(c) && c.h > 12 && ov(hb, { x: c.x - 10, y: b.sol - c.h, w: 20, h: c.h })) {
        k.hit.add(c); c.fini = true; this.burst(c.x, b.sol - c.h / 2, 18, b.D.coul, 200); COA.SFX.hit();
        for (let i = 0; i < 2; i++) this.orbs.push({ x: c.x, y: b.sol - 20, vx: (Math.random() - .5) * 200, vy: -150 - Math.random() * 120, t: 0 });
      }
      for (const o of bm.boules) if (!o.chute && !k.hit.has(o) && ov(hb, { x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2 })) {
        k.hit.add(o); o.r -= big ? 99 : 9; this.burst(o.x, o.y, 14, [240, 248, 255], 160); COA.SFX.hit();
        if (o.r < BM.BOULE.R0) o.fini = true;
      }
      for (const c of bm.copies) if (!k.hit.has(c) && ov(hb, { x: c.x - b.w / 2, y: b.sol - b.h, w: b.w, h: b.h })) {
        k.hit.add(c); c.fini = true; this.burst(c.x, b.sol - b.h / 2, 26, [180, 220, 255], 200); COA.SFX.armure();
        const oy = b.sol - b.h * 0.6, an = Math.atan2(k.y + k.h / 2 - oy, k.x + k.w / 2 - c.x);
        (this.projs = this.projs || []).push({ x: c.x, y: oy, vx: Math.cos(an) * 190, vy: Math.sin(an) * 190, t: 0, nom: b.D.proj, dir: Math.cos(an) < 0 ? -1 : 1 });
        astuce(this, 'copie', 'Une copie ! Son âme s\'échappe : le vrai a une ombre.');
      }
      this.nettoyerCopies();
    }
    return frapper0.call(this, k, hb, big);
  };

  /* ---------- Dessin ---------- */
  const dessBoss0 = P.dessinerBoss;
  P.dessinerBoss = function (Hl, enJeu) {
    if (this.gBM && !this.gBM.scene) this.gBM = null;
    if (!this.gBM) this.gBM = this.add.graphics().setDepth(COA.PROF.OBJETS + 0.3);
    this.gBM.clear(); this.lumiTemp = null;
    const r = dessBoss0.call(this, Hl, enJeu);
    if (this.boss && this.boss.gen && this.bm) this.dessinerMecaBoss(Hl);
    return r;
  };
  P.dessinerMecaBoss = function (Hl) {
    const g = this.gBM, b = this.boss, bm = this.bm, tm = this.tm, D = COA.PROF, cx = b.x + b.w / 2, W = b.maxX - b.minX;
    this.lumiTemp = b.kind === 'mere_champignon' ? bm.lumi : null;
    // Vase
    if (bm.vase > 0) {
      const a = Math.min(1, bm.vase * 2), y = b.sol - BM.VASE.H;
      g.fillStyle(0x4a5a26, 0.85 * a); g.fillRect(b.minX, y, W, BM.VASE.H);
      g.fillStyle(0x7d8f3a, 0.9 * a); for (let x = b.minX; x < b.maxX; x += 8) g.fillRect(x, y - 1 + Math.sin(tm * 4 + x * 0.15) * 1.5, 8, 3);
      if (Math.random() < 0.3) this.part({ x: b.minX + Math.random() * W, y: y + 2, vy: -30, life: 0.5, s: 2, c: [140, 160, 70], glow: false });
    }
    // Langue de la Reine pendant l'aspiration
    if (b.kind === 'reine_crapaude' && b.st === 'aspire') {
      const k = this.pl, mx = cx + b.dir * b.w * 0.35, my = b.y + b.h * 0.55, dx = k.x + k.w / 2 - mx, dy = k.y + k.h / 2 - my, d = Math.hypot(dx, dy) || 1;
      const L = Math.min(d, 90 + 170 * Math.abs(Math.sin(tm * 5))), ex = mx + dx / d * L, ey = my + dy / d * L;
      g.lineStyle(7, 0xd2486e, 1); g.lineBetween(mx, my, ex, ey); g.fillStyle(0xff7aa0, 1); g.fillCircle(ex, ey, 7);
    }
    // Cristaux
    for (const c of bm.cristaux) {
      const h = c.h, y = b.sol, clign = c.t > BM.CRISTAL.VIE - 1.2 && Math.sin(tm * 30) > 0 ? 0.4 : 1;
      g.fillStyle(0xff78b4, clign); g.fillTriangle(c.x - 10, y, c.x, y - h, c.x + 10, y);
      g.fillStyle(0xffd2e8, clign); g.fillTriangle(c.x - 3, y - 4, c.x, y - h + 6, c.x + 2, y - 4);
      g.fillStyle(0xd04c8c, clign); g.fillTriangle(c.x + 6, y, c.x + 12, y - h * 0.5, c.x + 16, y);
      Hl.ajoute(c.x, y - h / 2, 26, [255, 120, 180], 0.35, D.OBJETS_HALO_AVANT);
    }
    // Lave
    if (bm.laveY !== null && bm.laveY !== undefined) {
      const y = bm.laveY;
      if (y < b.sol - 1) {
        g.fillStyle(0xd2461a, 0.95); g.fillRect(b.minX, y, W, b.sol - y + 4);
        g.fillStyle(0xffb43c, 1); for (let x = b.minX; x < b.maxX; x += 8) g.fillRect(x, y - 1 + Math.sin(tm * 5 + x * 0.2) * 2, 8, 3);
        for (let i = 0; i < 5; i++) Hl.ajoute(b.minX + (i + 0.5) * W / 5, y, 80, [255, 150, 50], 0.35, D.OBJETS_HALO);
        if (Math.random() < 0.4) this.part({ x: b.minX + Math.random() * W, y, vy: -60 - Math.random() * 80, life: 0.6, s: 2, c: [255, 200, 80] });
      } else if (bm.lave) {   // grondement : le sol rougeoie
        const a = 0.25 + 0.25 * Math.sin(tm * 18);
        g.fillStyle(0xff6a20, a); g.fillRect(b.minX, b.sol - 4, W, 4);
      }
    }
    // Boules de neige
    for (const o of bm.boules) {
      if (o.t < o.av) { g.fillStyle(0xff5a5a, 0.3 + 0.3 * Math.sin(tm * 24)); g.fillRect(o.x - 14, b.sol - 3, 28, 3); continue; }
      g.fillStyle(0xeef6ff, 1); g.fillCircle(o.x, o.y, o.r);
      g.fillStyle(0xbcd4ec, 1); g.fillCircle(o.x + Math.cos(o.rot) * o.r * 0.5, o.y + Math.sin(o.rot) * o.r * 0.5, o.r * 0.25);
      g.fillCircle(o.x + Math.cos(o.rot + 2.4) * o.r * 0.55, o.y + Math.sin(o.rot + 2.4) * o.r * 0.55, o.r * 0.18);
      g.lineStyle(2, 0x9bb8d8, 1); g.strokeCircle(o.x, o.y, o.r);
    }
    // Copies spectrales : même image, translucides et bleutées ; le vrai a une ombre
    if (b.kind === 'roi_spectral') {
      const key = 'px-' + b.kind, fr = b.spr ? b.spr.frame.name : 0;
      for (const c of bm.copies) {
        if (!c.spr || !c.spr.scene) { c.spr = this.add.sprite(0, 0, key, 0).setOrigin(0.5, 94 / 96).setDepth(D.OBJETS - 0.1).setTint(0x9ccfff); }
        c.spr.setFrame(fr).setPosition(Math.round(c.x + Math.sin(tm * 9 + c.x) * 1.5), Math.round(b.sol)).setFlipX(c.dir < 0).setAlpha(0.55 + 0.15 * Math.sin(tm * 7 + c.x));
      }
      if (bm.copies.length && b.vis) { g.fillStyle(0x000000, 0.45); g.fillEllipse(cx, b.sol - 2, b.w * 0.9, 9); }
    }
    // Horloger : voile sépia et aiguilles géantes pendant le temps ralenti
    if (this.ralenti > 0) {
      const a = Math.min(1, this.ralenti * 2) * 0.16, ox = this.cam.x, oy = this.cam.y, mx = ox + this.W / 2, my = oy + this.H / 2;
      g.fillStyle(0xd9b36a, a); g.fillRect(ox, oy, this.W, this.H);
      g.lineStyle(6, 0x6a4a1e, a * 2); g.strokeCircle(mx, my, 120);
      const an = tm * 0.8;
      g.lineBetween(mx, my, mx + Math.cos(an) * 95, my + Math.sin(an) * 95); g.lineBetween(mx, my, mx + Math.cos(an / 12) * 60, my + Math.sin(an / 12) * 60);
    }
  };
})();
