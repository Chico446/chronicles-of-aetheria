/* =====================================================================
   ENNEMIS DES MONDES (niveaux 2 et suivants)
   Chaque type d'ennemi = un comportement (k) + un sprite pixel art du monde.
   Comportements :
     s  marcheur (fait demi-tour au bord)      b  marcheur à bouclier (pare de face)
     n  marcheur chargé (crépite à intervalle : le frapper à ce moment fait mal)
     h  sauteur (bondit vers Kaïren)            w  volant (vol ondulé, fonce vers Kaïren)
     p  plongeur (patrouille puis pique)       t  tourelle (tire des projectiles)
     g  chargeur (gratte le sol puis charge, comme le golem)
   Dans Tiled : un objet dont le type est le nom de l'ennemi (ex. « piaf »), posé au sol
   (ou à sa hauteur de vol pour les volants).
   ===================================================================== */
(function () {
  const C = COA.C, approach = COA.approach, clamp = COA.clamp, ov = COA.ov;
  const P = COA.SceneJeu.prototype;

  // nom : { k comportement, w/h boîte de collision, pv, halo (couleur des yeux), proj (tourelles) }
  COA.TYPES_ENNEMIS = {
    // Brèche-Lune (chapitre 1) : REF_VALIDEES/noye_base
    noye: { k: 's', w: 20, h: 34, pv: 3, nom: 'Noyé' },
    // Chapitre 3 : les gardes de Fennick (script S1E03), des humains : on les esquive, sans cloche
    homme_de_main: { k: 's', w: 20, h: 34, pv: 3, nom: 'Homme de main', ronde: 3 },
    // Chapitre 10 : les Veilleurs de garde du poste de Salvaire (script S1E10) : « des gardes, pas des monstres », on les esquive
    veilleur_garde: { k: 's', w: 20, h: 34, pv: 3, nom: 'Veilleur de garde', ronde: 3 },
    // Îles Célestes
    nuageon: { k: 'n', w: 26, h: 22, pv: 2, nom: 'Nuageon' },
    piaf: { k: 'p', w: 24, h: 18, pv: 1, nom: 'Piaf-tempête' },
    gargouille: { k: 't', w: 26, h: 34, pv: 3, proj: 'rafale', nom: 'Gargouille céleste' },
    belier: { k: 'g', w: 46, h: 40, pv: 7, nom: 'Bélier des cimes' },
    // Marais des Brumes
    crapaud: { k: 'h', w: 24, h: 20, pv: 2, nom: 'Crapaud des brumes' },
    libellule: { k: 'w', w: 26, h: 16, pv: 1, nom: 'Libellule' },
    tortue: { k: 'b', w: 30, h: 24, pv: 3, nom: 'Tortue des marais' },
    // Mines de Cristal
    gobelin_mineur: { k: 's', w: 20, h: 28, pv: 2, nom: 'Gobelin mineur' },
    araignee: { k: 'h', w: 26, h: 18, pv: 2, nom: 'Araignée de cristal' },
    golem_cristal: { k: 'g', w: 46, h: 54, pv: 8, nom: 'Golem de cristal' },
    // Temple des Sables
    scarabee: { k: 'b', w: 30, h: 22, pv: 3, nom: 'Scarabée doré' },
    momie: { k: 's', w: 20, h: 30, pv: 3, nom: 'Momie' },
    serpent: { k: 't', w: 24, h: 34, pv: 3, proj: 'dard', nom: 'Statue-serpent' },
    // Bois des Lueurs
    champi: { k: 'h', w: 22, h: 22, pv: 2, nom: 'Champi sauteur' },
    phalene: { k: 'w', w: 26, h: 18, pv: 1, nom: 'Phalène' },
    feu_spore: { k: 'n', w: 24, h: 24, pv: 2, nom: 'Spore luisante' },
    // Cité Engloutie
    crabe: { k: 'b', w: 32, h: 22, pv: 3, nom: 'Crabe-cuirasse' },
    lanterne: { k: 'p', w: 26, h: 20, pv: 2, nom: 'Poisson-lanterne' },
    meduse: { k: 'n', w: 24, h: 26, pv: 2, nom: 'Méduse' },
    // Pics Gelés
    loup: { k: 'g', w: 42, h: 32, pv: 7, nom: 'Loup de givre' },
    esprit_neige: { k: 'w', w: 24, h: 22, pv: 1, nom: 'Esprit de neige' },
    lutin: { k: 't', w: 22, h: 26, pv: 2, proj: 'glacon', nom: 'Lutin des glaces' },
    // Nécropole Hantée
    squelette: { k: 's', w: 20, h: 30, pv: 3, nom: 'Squelette' },
    fantome: { k: 'w', w: 24, h: 26, pv: 2, nom: 'Fantôme' },
    chevalier: { k: 'b', w: 24, h: 34, pv: 4, nom: 'Chevalier spectral' },
    // Cœur du Volcan
    salamandre: { k: 's', w: 30, h: 18, pv: 3, nom: 'Salamandre' },
    braisillon: { k: 'p', w: 24, h: 20, pv: 2, nom: 'Braisillon' },
    diablotin: { k: 't', w: 22, h: 26, pv: 3, proj: 'boule_feu', nom: 'Diablotin' },
    golem_magma: { k: 'g', w: 46, h: 54, pv: 9, nom: 'Golem de magma' },
    // Tour de l'Horloger
    automate: { k: 'b', w: 24, h: 32, pv: 4, nom: 'Automate' },
    rouage: { k: 'w', w: 24, h: 24, pv: 2, nom: 'Rouage volant' },
    coucou: { k: 'p', w: 24, h: 20, pv: 2, nom: 'Coucou mécanique' },
    canon: { k: 't', w: 28, h: 26, pv: 4, proj: 'boulet', nom: 'Canon à vapeur' }
  };
  const R = () => COA.R;
  // Sprite d'un ennemi des mondes (src/art/mondes/*.js)
  function defSprite(nom) { for (const m of Object.values(COA.MONDES_PX || {})) if (m.ennemis[nom]) return m.ennemis[nom]; return null; }
  COA.defSpriteEnnemi = defSprite;

  /* ---------- Création (appelée par resetWorld pour les types inconnus du niveau 1) ---------- */
  P.creerEnnemiType = function (o) {
    const T = COA.TYPES_ENNEMIS[o.type]; if (!T) return null;
    const h2 = COA.h2, nv = (COA.infoNiveau(this.niv.cle) || {}).n || 0, base = { nom: o.type, def: T, hp: T.pv + Math.max(0, Math.floor((nv - 2) / 3)) + COA.diff().ennemis, w: T.w, h: T.h, t: h2(o.x, 1) * 5, dir: -1 };
    if ('sbnhg'.includes(T.k)) {
      const e = Object.assign(base, { k: T.k, x: o.x - T.w / 2, y: o.y - T.h, vx: 0, vy: 0, garde: 0, saut: 1 + h2(o.x, 3) });
      if (T.k === 'g') Object.assign(e, { st: 'walk', stT: 2.2, minX: COA.prop(o.o, 'zone_min', o.x - 300), maxX: COA.prop(o.o, 'zone_max', o.x + 300) });
      return this.creerEnnemi(e);
    }
    if (T.k === 'w' || T.k === 'p') return Object.assign(base, { k: T.k, ax: o.x, ay: o.y, x: o.x - T.w / 2, y: o.y - T.h / 2, flash: 0, dead: false, ox: 0, oy: 0, st: 'vol', stT: 1 + h2(o.x, 4) * 2 });
    if (T.k === 't') return Object.assign(base, { k: 't', x: o.x - T.w / 2, y: o.y - T.h, flash: 0, dead: false, st: 'dort', stT: 0, tir: 0 });
    return null;
  };

  /* ---------- Comportements propres aux nouveaux types (appelé par updEnemies) ---------- */
  P.updEnnemiType = function (e, dt) {
    const k = this.pl, at = this.niv.at, T = COA.R.TUILE;
    const px = k.x + k.w / 2, py = k.y + k.h / 2, ex = e.x + e.w / 2, ey = e.y + e.h / 2;
    if (e.k === 'n') {           // marche comme un gobelin, se charge toutes les 3,2 s pendant 1,1 s
      e.cyc = (e.cyc || e.t) + dt; e.charge = (e.cyc % 3.2) > 2.1;
      if (e.charge && Math.random() < 0.15) this.part({ x: ex + (Math.random() - .5) * e.w, y: ey + (Math.random() - .5) * e.h, life: 0.15, bolt: 1, ang: Math.random() * 6.28, len: 8 + Math.random() * 8, c: C.GOLD });
      return false;              // false : la marche normale continue (gobelin)
    }
    if (e.k === 'h') {           // sauteur : marche lentement, bondit vers Kaïren quand il est proche
      const b = e.zone.body; e.saut -= dt;
      if (e.onGround && e.saut <= 0 && !k.dead && Math.abs(px - ex) < 220 && Math.abs(py - ey) < 120) {
        e.dir = px < ex ? -1 : 1; e.vx = e.dir * 150; e.vy = -470; e.saut = 1.4 + Math.random() * 0.9; b.setVelocity(e.vx, e.vy); this.dust(ex, e.y + e.h, 4);
        return true;
      }
      if (!e.onGround) { e.vy = Math.min(e.vy + 1700 * dt, 700); b.setVelocity(e.vx, e.vy); return true; }
      return false;
    }
    if (e.k === 'p') {           // plongeur
      e.stT -= dt;
      if (e.st === 'vol') {
        e.x = e.ax + Math.sin(e.t * 1.1) * 50 - e.w / 2; e.y = e.ay + Math.sin(e.t * 2.3) * 10 - e.h / 2; e.dir = Math.cos(e.t * 1.1) >= 0 ? 1 : -1;
        if (e.stT <= 0 && !k.dead && Math.abs(px - ex) < 170 && py > ey + 10 && py - ey < 260) { e.st = 'vise'; e.stT = 0.4; e.dir = px < ex ? -1 : 1; e.cible = { x: px, y: py }; }
      } else if (e.st === 'vise') {
        e.x += (Math.random() - .5) * 2; if (e.stT <= 0) { e.st = 'pique'; e.stT = 1.2; const dx = e.cible.x - ex, dy = e.cible.y - ey, d = Math.hypot(dx, dy) || 1; e.pvx = dx / d * 340; e.pvy = dy / d * 340; }
      } else if (e.st === 'pique') {
        e.x += e.pvx * dt; e.y += e.pvy * dt;
        if (Math.random() < 0.5) this.part({ x: ex, y: ey, life: 0.25, s: 2, c: C.CW, dr: 0.9 });
        const sol = at(Math.floor(ex / T), Math.floor((e.y + e.h + 2) / T));
        if (e.stT <= 0 || sol === 1 || e.y > this.MAPH) { e.st = 'remonte'; e.stT = 3; }
      } else {                   // remonte vers son point de départ
        const tx = e.ax + Math.sin(e.t * 1.1) * 50, ty = e.ay, dx = tx - ex, dy = ty - ey, d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * Math.min(d, 130 * dt); e.y += dy / d * Math.min(d, 130 * dt); e.dir = dx < 0 ? -1 : 1;
        if (d < 4) { e.st = 'vol'; e.stT = 1.5; }
      }
      return true;
    }
    if (e.k === 't') {           // tourelle : se réveille et tire vers Kaïren
      e.tir = Math.max(0, e.tir - dt);
      const pres = !k.dead && Math.abs(px - ex) < 320 && Math.abs(py - ey) < 140;
      if (e.st === 'dort') { if (pres) { e.st = 'eveil'; e.stT = 0.7; e.dir = px < ex ? -1 : 1; this.burst(ex, e.y + 10, 8, C.ORA, 90); } }
      else {
        e.dir = px < ex ? -1 : 1; e.stT -= dt;
        if (e.stT <= 0) {
          if (pres) { this.tirer(e); e.tir = 0.35; e.stT = 2.3; } else { e.st = 'dort'; }
        }
      }
      return true;
    }
    return false;
  };

  /* ---------- Projectiles des tourelles ---------- */
  P.tirer = function (e) {
    const T = e.def, ex = e.x + e.w / 2 + e.dir * (e.w / 2 + 4), ey = e.y + Math.min(14, e.h / 2);
    (this.projs = this.projs || []).push({ x: ex, y: ey, vx: e.dir * 170, vy: 0, t: 0, nom: T.proj, dir: e.dir, recul: T.proj === 'rafale' });
    COA.SFX.swing(1);
  };
  P.updProjs = function (dt) {
    const k = this.pl, at = this.niv.at, T = COA.R.TUILE;
    for (const p of this.projs || []) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t > 4 || at(Math.floor(p.x / T), Math.floor(p.y / T)) === 1) { p.fini = true; this.burst(p.x, p.y, 6, C.CW, 80); continue; }
      const box = { x: p.x - 6, y: p.y - 6, w: 12, h: 12 };
      // l'épée de Kaïren détruit les projectiles
      if (k.atkT > 0) { const big = k.combo === 3, w = big ? 46 : 36, hb = { x: k.face > 0 ? k.x + k.w - 4 : k.x - w + 4, y: k.y - 2, w, h: 34 }; if (ov(hb, box)) { p.fini = true; this.burst(p.x, p.y, 10, C.CY, 140); COA.SFX.hit(); continue; } }
      if (!k.dead && ov({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 }, box)) {
        p.fini = true;
        if (k.inv <= 0 && k.dashT <= 0) { this.causeCoup = 'Tir ennemi'; this.hurt(k, p.x - p.dir * 20, -260); if (p.recul) { k.vx = p.dir * 420; this.kZone.body.setVelocity(k.vx, k.vy); } }
      }
    }
    this.projs = (this.projs || []).filter(p => !p.fini);
  };

  /* ---------- Coups portés à un ennemi chargé : c'est Kaïren qui prend le choc ---------- */
  P.ennemiProtege = function (e) {
    if (e.k === 'n' && e.charge) { const k = this.pl; this.causeCoup = COA.nomEnnemi(e); this.hurt(k, e.x + e.w / 2, -320); if (!this.astuceCharge) { this.astuceCharge = true; COA.ui.toast('Il crépite ! Attends qu\'il redevienne calme'); } return true; }
    return false;
  };

  /* ---------- Affichage ---------- */
  function flash(sp, f) { if (f && !COA.calme()) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else if (f) sp.setTint(0xff9a9a).setTintMode(Phaser.TintModes.MULTIPLY); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); }
  P.spriteMonde = function (e, nom) {
    const S = defSprite(nom), key = 'px-' + nom;
    if (!S || !this.textures.exists(key)) return null;
    if (!e.spr || !e.spr.scene || e.spr.texture.key !== key) {
      if (e.spr && e.spr.scene) e.spr.destroy();
      const vol = e.k === 'w' || e.k === 'p';
      e.spr = this.add.sprite(0, 0, key, 0).setOrigin(0.5, vol ? (S.piedY + 0.5) / S.taille : (S.piedY + 1) / S.taille).setDepth(COA.PROF.OBJETS);
      this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    return S;
  };
  const im = (S, anim, t, v) => { const a = S.anims[anim] || S.anims.marche || S.anims.vol || Object.values(S.anims)[0]; return a[Math.floor(t * v) % a.length]; };
  P.dessinerEnnemiMonde = function (Hl, e) {
    const S = this.spriteMonde(e, e.nom); if (!S) return false;
    const D = COA.PROF, cx = e.x + e.w / 2, f = e.flash > 0, vol = e.k === 'w' || e.k === 'p';
    let a = 'marche', v = 8, rouge = false;
    if (e.k === 'w') a = 'vol';
    else if (e.k === 'p') { a = e.st === 'pique' || e.st === 'vise' ? 'pique' : 'vol'; rouge = e.st === 'vise'; }
    else if (e.k === 't') { a = e.st === 'dort' ? 'dort' : e.tir > 0 ? 'tir' : 'eveil'; }
    else if (e.k === 'g') { a = e.st === 'wind' ? 'prepare' : e.st === 'lunge' ? 'charge' : 'marche'; v = 5; rouge = e.st === 'wind'; }
    else if (e.k === 'n' && e.charge) { a = 'charge'; v = 14; }
    else if (e.k === 'b' && e.garde > 0) a = 'parade';
    else if (e.k === 'h' && !e.onGround) a = 'saut';
    const y = vol ? e.y + e.h / 2 : e.y + e.h, tr = e.k === 'g' && e.st === 'wind' ? Math.round((Math.random() - .5) * 2) : 0;
    e.spr.setVisible(true).setPosition(Math.round(cx + tr), Math.round(y)).setFrame(im(S, a, e.t, v)).setFlipX(e.dir < 0);
    flash(e.spr, f);
    if (!f) Hl.ajoute(cx + e.dir * 6, e.y + Math.min(10, e.h / 3), rouge ? 16 : 9, rouge ? [255, 70, 70] : C.ORA, rouge ? 0.6 : 0.25, D.OBJETS_HALO_AVANT);
    if (e.k === 'n' && e.charge) Hl.ajoute(cx, e.y + e.h / 2, 30, C.GOLD, 0.35, D.OBJETS_HALO);
    return true;
  };
  P.dessinerProjs = function (Hl) {
    const D = COA.PROF;
    this.sprProjs = this.sprProjs || [];
    const L = this.projs || [];
    while (this.sprProjs.length < L.length) this.sprProjs.push(null);
    this.sprProjs.forEach((s, i) => { if (s && !L[i]) s.setVisible(false); });
    L.forEach((p, i) => {
      const S = defSprite(p.nom), key = 'px-' + p.nom;
      if (!S || !this.textures.exists(key)) { Hl.ajoute(p.x, p.y, 10, C.CW, 0.8, D.PARTICULES_HALO); return; }
      let s = this.sprProjs[i];
      if (!s || !s.scene || s.texture.key !== key) { if (s && s.scene) s.destroy(); s = this.sprProjs[i] = this.add.sprite(0, 0, key, 0).setDepth(D.OBJETS + 0.1); this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST); }
      s.setVisible(true).setPosition(Math.round(p.x), Math.round(p.y)).setFrame(im(S, 'vol', p.t, 12)).setFlipX(p.dir < 0);
      Hl.ajoute(p.x, p.y, 12, p.nom === 'boule_feu' ? C.ORA : C.CW, 0.4, D.OBJETS_HALO);
    });
  };
})();
