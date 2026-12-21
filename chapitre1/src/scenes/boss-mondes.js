/* =====================================================================
   BOSS DES NIVEAUX 3 À 11 : un moteur commun, une fiche par boss
   Chaque boss enchaîne des ATTAQUES (liste par phase) : il les annonce
   (yeux rouges), les lance, puis après certaines d'entre elles il est
   ÉPUISÉ : son point faible brille, seuls ces coups-là comptent.
   Attaques possibles :
     charge     fonce jusqu'au mur            saut      bondit sur Kaïren + ondes au sol
     tir        éventail de projectiles       pluie     objets qui tombent du plafond
     invoque    appelle des ennemis du monde  aspire    attire Kaïren vers lui
     plongeon   (volant) fonce sur Kaïren      teleport  disparaît, réapparaît près de Kaïren
     creuse     passe sous terre et jaillit   balayage  une lame balaie le sol (sauter)
   Dans Tiled : un objet dont le type est l'identifiant du boss (ex. reine_crapaude).
   Les chiffres de chaque boss se règlent dans COA.BOSS_MONDES ci-dessous.
   ===================================================================== */
(function () {
  const C = COA.C, approach = COA.approach, clamp = COA.clamp, ov = COA.ov;
  const P = COA.SceneJeu.prototype;

  COA.BOSS_MONDES = {
    // Chapitre 1 : phases de la bible (1 Réveil : balayage des chaînes ; 2 Pression : coup au sol, débris ;
    // 3 Rupture : noyau visible après une attaque lourde, plus rapide ; 4 Libération = scène de fin).
    collecteur: {
      nom: 'Le Collecteur', pv: 36, w: 62, h: 96, coul: [141, 122, 215], proj: null, sbire: 'noye', chute: true,
      cycles: [['balayage', 'saut'], ['saut', 'pluie', 'balayage', 'saut'], ['balayage', 'saut', 'pluie', 'invoque', 'saut']],
      vuln: { saut: 2.6 }, phases: ['Les épaves tremblent…', 'Le noyau du Collecteur se fissure !'],
      conseils: ['Ses <b>chaînes</b> balaient le sable : saute au bon moment (ou monte sur une planche).',
        'Il <b>frappe le sol</b> : des ondes filent au ras du sable et des débris tombent, regarde les ombres.',
        'Après un coup au sol, il reste <b>à genoux</b> : son noyau bleu brille, frappe-le avec la cloche !'],
      astuce: 'Son corps d\'épaves encaisse tout : attends qu\'il pose un genou à terre'
    },
    reine_crapaude: {
      nom: 'La Reine Crapaude', pv: 40, w: 66, h: 46, coul: [140, 220, 110], proj: null, sbire: 'crapaud', chute: false,
      cycles: [['saut', 'aspire', 'saut'], ['saut', 'invoque', 'aspire', 'saut'], ['saut', 'saut', 'aspire', 'invoque']],
      vuln: { aspire: 2.6 }, phases: ['Les nénuphars tremblent…', 'La Reine Crapaude enrage !'],
      conseils: ['Elle <b>bondit</b> sur toi : à l\'atterrissage, des ondes filent au sol, saute par-dessus.',
        'Elle <b>tire la langue</b> et t\'aspire : cours dans l\'autre sens ou dashe.',
        'Après sa langue, elle <b>s\'étouffe</b> : son ventre brille, frappe-le !'],
      astuce: 'Sa peau est trop glissante : attends qu\'elle s\'étouffe'
    },
    ver_cristal: {
      nom: 'Le Ver de Cristal', pv: 44, w: 70, h: 50, coul: [255, 120, 180], proj: null, sbire: 'araignee', chute: true,
      cycles: [['creuse', 'pluie'], ['creuse', 'pluie', 'invoque'], ['creuse', 'creuse', 'pluie']],
      vuln: { creuse: 2.4 }, phases: ['Les stalactites se détachent…', 'Le Ver de Cristal enrage !'],
      conseils: ['Il <b>creuse</b> sous l\'arène : une traînée de poussière te suit, puis il jaillit sous tes pieds. Dashe dès qu\'il tremble !',
        'Quand il frappe la paroi, des <b>stalactites</b> tombent : regarde les ombres au sol.',
        'Après avoir jailli, il reste <b>coincé</b> : son cristal-cœur brille, frappe-le !'],
      astuce: 'Ses cristaux te renvoient : frappe-le quand il est coincé après avoir jailli'
    },
    pharaon: {
      nom: 'Le Pharaon-Scarabée', pv: 50, w: 58, h: 74, coul: [255, 210, 100], proj: 'dard', sbire: 'scarabee', chute: false,
      cycles: [['tir', 'charge'], ['tir', 'invoque', 'charge'], ['tir', 'charge', 'tir', 'invoque']],
      vuln: { charge: 2.4 }, phases: ['Le sable se met à couler…', 'Le Pharaon-Scarabée enrage !'],
      conseils: ['Son sceptre lance des <b>dards</b> en éventail : saute entre eux ou coupe-les à l\'épée.',
        'Il <b>fonce</b> d\'un bout à l\'autre : laisse-le percuter le mur.',
        'Sonné, il <b>ouvre son masque</b> : frappe ce qui brille dedans !'],
      astuce: 'Sa carapace d\'or est trop dure : fais-le foncer dans un mur'
    },
    mere_champignon: {
      nom: 'La Mère-Champignon', pv: 56, w: 70, h: 70, coul: [120, 255, 220], proj: 'spore', sbire: 'champi', chute: true, fixe: true,
      cycles: [['pluie', 'tir', 'repos'], ['pluie', 'invoque', 'tir', 'repos'], ['tir', 'pluie', 'invoque', 'repos']],
      vuln: { repos: 2.6 }, phases: ['Les spores s\'épaississent…', 'La Mère-Champignon enrage !'],
      conseils: ['Elle lâche des <b>spores</b> qui retombent du ciel : surveille les lueurs au sol.',
        'Ses <b>enfants champignons</b> sautent partout : tu peux rebondir sur les champignons de l\'arène.',
        'Quand elle <b>reprend son souffle</b>, son chapeau s\'affaisse et brille : frappe-le !'],
      astuce: 'Elle est trop spongieuse : attends qu\'elle reprenne son souffle'
    },
    leviathan: {
      nom: 'Le Léviathan-Lanterne', pv: 62, w: 76, h: 50, coul: [255, 240, 140], proj: 'bulle', sbire: 'meduse', chute: false, vol: true,
      cycles: [['plongeon', 'tir', 'aspire'], ['aspire', 'plongeon', 'tir', 'invoque'], ['plongeon', 'plongeon', 'aspire', 'tir']],
      vuln: { plongeon: 2.4 }, phases: ['Les courants se renforcent…', 'Le Léviathan enrage !'],
      conseils: ['Il nage au-dessus de toi puis <b>fonce</b> : son appât s\'allume juste avant, écarte-toi.',
        'Il <b>aspire</b> l\'eau et toi avec : nage dans l\'autre sens.',
        'Quand il s\'écrase au fond, il est <b>sonné</b> : frappe son appât qui brille !'],
      astuce: 'Il est trop rapide : attends qu\'il s\'écrase au fond'
    },
    yeti: {
      nom: 'Le Yéti des Glaces', pv: 68, w: 62, h: 74, coul: [170, 220, 250], proj: 'glacon', sbire: 'esprit_neige', chute: true,
      cycles: [['charge', 'tir'], ['charge', 'tir', 'pluie'], ['charge', 'pluie', 'charge', 'tir']],
      vuln: { charge: 2.4 }, phases: ['La glace craque au plafond…', 'Le Yéti des Glaces enrage !'],
      conseils: ['Il <b>glisse</b> d\'un bout à l\'autre de l\'arène gelée : saute par-dessus.',
        'Il lance des <b>blocs de glace</b> : coupe-les à l\'épée.',
        'Quand il percute un mur, il est <b>étourdi</b> : frappe son cœur qui brille !'],
      astuce: 'Sa fourrure est trop épaisse : fais-le glisser jusqu\'au mur'
    },
    roi_spectral: {
      nom: 'Le Roi Spectral', pv: 74, w: 48, h: 80, coul: [140, 240, 200], proj: 'ame', sbire: 'squelette', chute: false,
      cycles: [['teleport', 'tir', 'invoque'], ['teleport', 'tir', 'teleport', 'invoque'], ['teleport', 'tir', 'teleport', 'tir', 'invoque']],
      vuln: { teleport: 1.9 }, phases: ['Les morts se relèvent…', 'Le Roi Spectral enrage !'],
      conseils: ['Il <b>disparaît</b> et réapparaît près de toi, épée levée.',
        'Il lance des <b>âmes</b> qui volent vers toi et <b>relève des squelettes</b>.',
        'Juste après être réapparu, il est <b>solide</b> un instant : sa couronne brille, frappe !'],
      astuce: 'Tes coups le traversent : frappe-le juste après qu\'il réapparaît'
    },
    seigneur_magma: {
      nom: 'Le Seigneur de Magma', pv: 82, w: 66, h: 78, coul: [255, 130, 50], proj: 'boule_feu', sbire: 'braisillon', chute: true,
      cycles: [['saut', 'tir'], ['saut', 'pluie', 'tir'], ['saut', 'saut', 'pluie', 'invoque']],
      vuln: { saut: 2.2 }, phases: ['La lave gronde…', 'Le Seigneur de Magma enrage !'],
      conseils: ['Il <b>bondit</b> et fait trembler le sol : saute par-dessus les ondes de lave.',
        'Il lance des <b>boules de feu</b> et fait pleuvoir des roches.',
        'Après un saut, il <b>refroidit</b> et devient gris : frappe son cœur qui brille !'],
      astuce: 'Il est trop brûlant : attends qu\'il refroidisse après un saut'
    },
    horloger: {
      nom: "L'Horloger", pv: 90, w: 50, h: 84, coul: [240, 200, 120], proj: 'boulet', sbire: 'rouage', chute: false,
      cycles: [['balayage', 'tir', 'midi'], ['balayage', 'invoque', 'teleport', 'midi'], ['balayage', 'balayage', 'tir', 'teleport', 'midi']],
      vuln: { midi: 2.6 }, phases: ['Les rouages s\'emballent…', "L'Horloger enrage !"],
      conseils: ['Ses <b>aiguilles</b> balaient le sol : saute au bon moment.',
        'Il tire des <b>boulets</b> et lâche des <b>rouages volants</b>.',
        'Quand il <b>sonne midi</b>, son cadran s\'ouvre et brille : frappe !'],
      astuce: 'Son boîtier est trop solide : attends qu\'il sonne midi'
    }
  };

  COA.BOSS_INFO = COA.BOSS_INFO || {};
  for (const [id, D] of Object.entries(COA.BOSS_MONDES)) {
    COA.BOSS_INFO[id] = {
      nom: D.nom, conseils: D.conseils,
      image: () => { const G = COA.defSpriteEnnemi && COA.defSpriteEnnemi(id); return G && { png: G.png, l: G.taille || 96, h: G.taille || 96, n: 6, i: 2 }; }
    };
  }

  const GRAV = 1500, ANNONCE = 0.6;
  const DUREES = { charge: 2.2, saut: 1.6, tir: 0.9, pluie: 1.0, invoque: 0.8, aspire: 2.2, plongeon: 1.6, teleport: 1.0, creuse: 2.6, balayage: 0.8, repos: 0.1, midi: 0.6 };

  /* ---------- Création ---------- */
  P.creerBossMonde = function (o) {
    const D = COA.BOSS_MONDES[o.type], T = COA.R.TUILE, at = this.niv.at;
    // bornes de l'arène : murs à gauche et à droite au niveau du sol
    const ty = Math.floor((o.y - 8) / T); let gx = Math.floor(o.x / T), dx = gx;
    while (gx > 0 && at(gx - 1, ty) !== 1) gx--;
    while (dx < this.niv.COLS - 1 && at(dx + 1, ty) !== 1) dx++;
    const b = this.boss = {
      kind: o.type, gen: true, D, x: o.x - D.w / 2, y: o.y - D.h, w: D.w, h: D.h, vx: 0, vy: 0, dir: -1, pv: COA.pvBoss(D.pv), max: COA.pvBoss(D.pv),
      t: 0, st: 'attente', stT: 99, flash: 0, phase: 1, suite: 0, sol: o.y, minX: gx * T, maxX: (dx + 1) * T,
      vis: true, x0: o.x
    };
    this.ondes = []; this.chutes = [];
  };

  const pause = (b) => [1.5, 1.2, 0.9][b.phase - 1];

  P.updBossMonde = function (dt) {
    const b = this.boss, D = b.D, k = this.pl;
    b.t += dt; b.flash = Math.max(0, b.flash - dt); b.stT -= dt;
    const cx = b.x + b.w / 2, px = k.x + k.w / 2, py = k.y + k.h / 2, enrage = b.phase === 3;
    const auSol = () => { b.y = b.sol - b.h; b.vy = 0; };
    const borne = () => { b.x = clamp(b.x, b.minX, b.maxX - b.w); };
    const hautVol = b.sol - b.h - 150 + Math.sin(b.t * 1.6) * 14;
    switch (b.st) {
      case 'attente':
        if (D.vol) b.y = approach(b.y, hautVol, 120 * dt); else auSol();
        if (this.etat === 'play' && b.stT <= 0) { b.st = 'pause'; b.stT = 1.0; COA.SFX.grognement(); }
        break;
      case 'pause': {
        b.dir = px < cx ? -1 : 1;
        if (D.vol) { b.x += clamp(px - cx, -1, 1) * 90 * dt; b.y = approach(b.y, hautVol, 160 * dt); }
        else if (!D.fixe) { b.x += b.dir * (enrage ? 70 : 45) * dt; auSol(); }
        borne();
        if (b.stT <= 0 && !k.dead) {
          const L = D.cycles[b.phase - 1]; b.att = L[b.suite % L.length]; b.suite++;
          if (b.att !== 'repos' && (b.suite % 2 === 1 || b.phase === 3)) COA.SFX.cri(b.kind);
          b.st = 'annonce'; b.stT = b.att === 'repos' ? 0.05 : ANNONCE * (enrage ? 0.8 : 1);
          if (b.att === 'creuse' || b.att === 'teleport') b.stT = 0.4;
        }
        break;
      }
      case 'annonce':
        if (b.stT <= 0) this.lancerAttaque(b);
        break;
      case 'charge': {
        const v = (enrage ? 460 : 380);
        b.x += b.dir * v * dt; auSol();
        if (Math.random() < 0.6) this.part({ x: cx - b.dir * b.w / 2, y: b.sol - 4, life: 0.4, s: 3, c: D.coul, dr: 0.9 });
        if (b.x <= b.minX || b.x + b.w >= b.maxX) { borne(); this.shake(10); COA.SFX.impact(b.kind); this.burst(b.dir > 0 ? b.maxX : b.minX, b.sol - b.h / 2, 24, D.coul, 220); if (D.chute && b.phase >= 2) this.pluie(b, 4); this.finAttaque(b); }
        else if (b.stT <= 0) this.finAttaque(b);
        break;
      }
      case 'saut': {
        b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; borne();
        if (b.vy > 0 && b.y + b.h >= b.sol) {
          auSol(); this.shake(9); COA.SFX.impact(b.kind);
          this.burst(cx, b.sol, 26, D.coul, 220);
          this.ondes.push({ x: cx, dir: -1, v: 280, t: 0, h: 18 }, { x: cx, dir: 1, v: 280, t: 0, h: 18 });
          if (D.chute && b.phase >= 2) this.pluie(b, 3);
          if (enrage && !b.double) { b.double = true; b.st = 'annonce'; b.stT = 0.3; b.att = 'saut'; break; }
          b.double = false; this.finAttaque(b);
        }
        break;
      }
      case 'plongeon': {
        b.x += b.vx * dt; b.y += b.vy * dt; borne();
        if (Math.random() < 0.7) this.part({ x: cx, y: b.y + b.h / 2, life: 0.3, s: 2.5, c: D.coul, dr: 0.9 });
        if (b.y + b.h >= b.sol || b.x <= b.minX || b.x + b.w >= b.maxX || b.stT <= 0) {
          if (b.y + b.h >= b.sol) auSol();
          this.shake(10); COA.SFX.impact(b.kind); this.burst(cx, b.y + b.h, 24, D.coul, 220); this.finAttaque(b);
        }
        break;
      }
      case 'aspire': {
        if (D.vol) b.y = approach(b.y, hautVol, 100 * dt); else auSol();
        b.dir = px < cx ? -1 : 1;
        if (!k.dead && !k.dashT) { k.vx += -b.dir * (enrage ? 1600 : 1300) * dt; k.vx = clamp(k.vx, -330, 330); this.kZone.body.setVelocity(k.vx, k.vy); }
        if (Math.random() < 0.8) { const d = 60 + Math.random() * 160; this.part({ x: cx + b.dir * d, y: b.y + b.h * 0.6 + (Math.random() - .5) * 40, vx: -b.dir * 260, vy: 0, life: 0.35, s: 2, c: [220, 240, 255], dr: 1 }); }
        if (b.stT <= 0) this.finAttaque(b);
        break;
      }
      case 'creuse':
        if (b.sous) {
          b.vis = false; b.x = approach(b.x, px - b.w / 2, (enrage ? 260 : 200) * dt); borne(); b.y = b.sol;
          if (Math.random() < 0.8) this.part({ x: b.x + b.w / 2 + (Math.random() - .5) * 20, y: b.sol - 2, vy: -80, life: 0.4, s: 3, c: [120, 100, 120], dr: 0.9 });
          if (b.stT <= 0.7 && !b.tremble) { b.tremble = true; this.shake(4); }
          if (b.stT <= 0) { b.sous = false; b.vis = true; b.y = b.sol - b.h * 0.3; b.vy = -620; this.shake(8); COA.SFX.impact(b.kind); this.burst(b.x + b.w / 2, b.sol, 30, D.coul, 260); }
        } else {
          b.vy += GRAV * dt; b.y += b.vy * dt;
          if (b.vy > 0 && b.y + b.h >= b.sol) { auSol(); this.shake(6); if (D.chute) this.pluie(b, 2 + b.phase); this.finAttaque(b); }
        }
        break;
      case 'teleport':
        if (b.stT > 0.5) { b.vis = Math.floor(b.t * 20) % 2 === 0; }
        else if (!b.reapparu) {
          b.reapparu = true; b.vis = true;
          const cote = Math.random() < 0.5 ? -1 : 1, nx = clamp(px + cote * 70 - b.w / 2, b.minX, b.maxX - b.w);
          b.x = nx; b.dir = px < nx + b.w / 2 ? -1 : 1; auSol();
          this.burst(b.x + b.w / 2, b.y + b.h / 2, 26, D.coul, 200);
        }
        if (b.stT <= 0) this.finAttaque(b);
        break;
      case 'tir': case 'pluie': case 'invoque': case 'balayage': case 'repos': case 'midi':
        if (D.vol) b.y = approach(b.y, hautVol, 100 * dt); else if (b.st !== 'saut') auSol();
        if (b.stT <= 0) this.finAttaque(b);
        break;
      case 'epuise':
        if (D.vol) { b.y = approach(b.y, b.sol - b.h, 300 * dt); }
        if (b.stT <= 0) { b.st = 'pause'; b.stT = pause(b); }
        break;
      case 'vaincu':
        if (D.vol) b.y = approach(b.y, b.sol - b.h, 200 * dt);
        break;
    }
    this.updOndes(dt); this.updChutes(dt);
  };

  P.lancerAttaque = function (b) {
    const D = b.D, k = this.pl, cx = b.x + b.w / 2, px = k.x + k.w / 2, py = k.y + k.h / 2, enrage = b.phase === 3;
    const a = b.att; b.st = a; b.stT = DUREES[a] || 1;
    b.dir = px < cx ? -1 : 1;
    if (a === 'charge') { COA.SFX.grognement(); }
    else if (a === 'saut') {
      const tVol = 1.0; b.vy = -GRAV * tVol / 2; b.vx = clamp((px - cx) / tVol, -420, 420); b.stT = 3;
    } else if (a === 'tir') {
      const n = [3, 5, 7][b.phase - 1], ox = cx + b.dir * b.w * 0.45, oy = b.y + b.h * 0.35;
      const base = Math.atan2(py - oy, px - ox);
      for (let i = 0; i < n; i++) {
        const an = base + (i - (n - 1) / 2) * 0.22, v = 210;
        (this.projs = this.projs || []).push({ x: ox, y: oy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0, nom: D.proj, dir: Math.cos(an) < 0 ? -1 : 1 });
      }
      COA.SFX.swing(1);
    } else if (a === 'pluie') { this.pluie(b, [5, 7, 9][b.phase - 1]); this.shake(4); }
    else if (a === 'invoque') {
      const vivants = this.enemies.filter(e => !e.dead && e.invoque).length;
      for (let i = 0; i < Math.min(2, 4 - vivants); i++) {
        const sx = clamp(cx + (i ? 1 : -1) * (60 + Math.random() * 60), b.minX + 40, b.maxX - 40);
        const T = COA.TYPES_ENNEMIS[D.sbire], vol = T && (T.k === 'w' || T.k === 'p');
        const e = this.creerEnnemiType({ type: D.sbire, x: sx, y: vol ? b.sol - 110 : b.sol, o: null });
        if (e) { e.invoque = true; this.enemies.push(e); this.burst(sx, b.sol - 20, 16, D.coul, 160); }
      }
      COA.SFX.grognement();
    } else if (a === 'plongeon') {
      const oy = b.y + b.h / 2, dx = px - cx, dy = py - oy, d = Math.hypot(dx, dy) || 1, v = enrage ? 560 : 460;
      b.vx = dx / d * v; b.vy = Math.max(0.3, dy / d) * v; this.shake(3);
    } else if (a === 'teleport') { b.reapparu = false; this.burst(cx, b.y + b.h / 2, 26, b.D.coul, 200); }
    else if (a === 'creuse') { b.sous = true; b.tremble = false; b.stT = enrage ? 1.8 : 2.4; this.burst(cx, b.sol, 30, [120, 100, 120], 200); }
    else if (a === 'balayage') {
      const dep = b.dir > 0 ? b.minX + 10 : b.maxX - 10;
      this.ondes.push({ x: b.dir > 0 ? b.minX + 4 : b.maxX - 4, dir: b.dir, v: enrage ? 360 : 300, t: 0, h: 20, lame: true });
      COA.SFX.swing(1); void dep;
    } else if (a === 'midi') { COA.SFX.impact(b.kind); this.shake(5); }
  };

  P.finAttaque = function (b) {
    const v = b.D.vuln[b.att];
    b.vx = 0; b.vis = true;
    if (v) { b.st = 'epuise'; b.stT = b.phase === 3 ? v * 0.8 : v; COA.ui.toast && !this.astuceEpuise && (this.astuceEpuise = true, COA.ui.toast('Son point faible brille : frappe !')); }
    else { b.st = 'pause'; b.stT = pause(b); }
  };

  /* ---------- Ondes au sol / lames ---------- */
  P.updOndes = function (dt) {
    const k = this.pl, b = this.boss;
    for (const o of this.ondes) {
      o.t += dt; o.x += o.dir * o.v * dt;
      if (o.x < b.minX || o.x > b.maxX || o.t > 3) { o.fini = true; continue; }
      if (Math.random() < 0.9) this.part({ x: o.x, y: b.sol - 2 - Math.random() * o.h, vy: -60, life: 0.3, s: o.lame ? 2 : 3, c: o.lame ? [220, 230, 240] : b.D.coul, dr: 0.9 });
      if (!k.dead && ov({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 }, { x: o.x - 8, y: b.sol - o.h, w: 16, h: o.h })) this.hurt(k, o.x - o.dir * 20, -380);
    }
    this.ondes = this.ondes.filter(o => !o.fini);
  };

  /* ---------- Pluie d'objets ---------- */
  P.pluie = function (b, n) {
    const k = this.pl;
    for (let i = 0; i < n; i++) {
      const x = i === 0 ? k.x + k.w / 2 : b.minX + 30 + Math.random() * (b.maxX - b.minX - 60);
      this.chutes.push({ x, y: Math.max(this.cam ? this.cam.y : 0, b.sol - 340), vy: 0, av: 0.7 + i * 0.12, t: 0 });
    }
  };
  P.updChutes = function (dt) {
    const k = this.pl, b = this.boss;
    for (const c of this.chutes) {
      c.t += dt; if (c.t < c.av) continue;
      c.vy += 900 * dt; c.y += c.vy * dt;
      if (c.y >= b.sol - 8) { c.fini = true; this.burst(c.x, b.sol - 6, 10, b.D.coul, 140); continue; }
      if (!k.dead && ov({ x: k.x + 3, y: k.y + 4, w: k.w - 6, h: k.h - 6 }, { x: c.x - 9, y: c.y - 10, w: 18, h: 20 })) { c.fini = true; this.hurt(k, c.x, -260); }
    }
    this.chutes = this.chutes.filter(c => !c.fini);
  };

  /* ---------- Coups de Kaïren / contact ---------- */
  P.frapperBossMonde = function (k, hb, big) {
    const b = this.boss;
    if (b.st === 'vaincu' || b.st === 'attente' || !b.vis || k.hit.has(b) || !ov(hb, b)) return;
    k.hit.add(b);
    if (b.st === 'epuise') {
      b.pv = Math.max(0, b.pv - (COA.dmgBase() + (big ? 1 : 0))); b.flash = 0.12;
      const hx = b.x + b.w / 2, hy = b.y + b.h / 2;
      this.figer(big ? 0.1 : 0.06); this.shake(big ? 6 : 3); COA.SFX.coeur(); this.burst(hx, hy, big ? 22 : 12, b.D.coul, big ? 260 : 180);
      COA.ui.majBarreBoss(b);
      if (b.pv <= 0) return this.vaincreBossMonde();
      if (b.phase === 1 && b.pv <= b.max * 2 / 3) { b.phase = 2; b.suite = 0; COA.ui.toast(b.D.phases[0], true); }
      else if (b.phase === 2 && b.pv <= b.max / 3) { b.phase = 3; b.suite = 0; COA.ui.toast(b.D.phases[1], true); this.shake(8); }
    } else {
      COA.SFX.armure(); this.figer(0.03);
      k.vx = -k.face * 220; this.kZone.body.setVelocity(k.vx, k.vy);
      this.burst(k.face > 0 ? b.x : b.x + b.w, k.y + 12, 8, C.GOLD, 180);
      this.astucesBoss = this.astucesBoss || {};
      if (!this.astucesBoss[b.kind]) { this.astucesBoss[b.kind] = true; COA.ui.toast(b.D.astuce); }
    }
  };
  P.vaincreBossMonde = function () {
    const b = this.boss, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    b.st = 'vaincu'; b.vis = true; this.run.kills++;
    this.ondes = []; this.chutes = []; this.projs = [];
    this.enemies.forEach(e => { if (e.invoque && !e.dead) this.killEnemy ? this.killEnemy(e) : (e.dead = true); });
    COA.SFX.kill(); COA.SFX.defaite(b.kind); this.shake(14); this.figer(0.25);
    this.burst(cx, cy, 70, b.D.coul, 320); this.burst(cx, cy, 30, C.ORA, 220);
    for (let i = 0; i < 25; i++) this.orbs.push({ x: cx, y: cy, vx: (Math.random() - .5) * 320, vy: -160 - Math.random() * 260, t: 0 });
    COA.ui.toast(b.D.nom + (b.kind === 'collecteur' ? ' est libéré' : ' est vaincu') + (/^(La |L')/.test(b.D.nom) && !/Horloger|Léviathan/.test(b.D.nom) ? 'e' : '') + ' !', true);
    this.time.delayedCall(2600, () => this.victoireBoss());
  };
  P.contactBossMonde = function (k, hb) {
    const b = this.boss;
    if (b.vis && !['epuise', 'vaincu', 'attente'].includes(b.st) && !(b.st === 'teleport' && !b.reapparu) && ov(hb, { x: b.x + 6, y: b.y + 8, w: b.w - 12, h: b.h - 8 })) this.hurt(k, b.x + b.w / 2);
  };

  /* ---------- Dessin ---------- */
  function flash(sp, f) { if (f && !COA.calme()) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else if (f) sp.setTint(0xff9a9a).setTintMode(Phaser.TintModes.MULTIPLY); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY); }
  P.dessinerBossMonde = function (Hl) {
    const b = this.boss, D = COA.PROF, key = 'px-' + b.kind;
    if (!this.textures.exists(key)) return;
    if (!b.spr || !b.spr.scene) {
      const G = COA.defSpriteEnnemi(b.kind) || { taille: 96, piedY: 93 };
      b.spr = this.add.sprite(0, 0, key, 0).setOrigin(0.5, (G.piedY + 1) / G.taille).setDepth(D.OBJETS);
      this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const st = b.st, cx = b.x + b.w / 2, pieds = b.y + b.h;
    const im = st === 'vaincu' ? 5 : st === 'epuise' ? 4 : st === 'annonce' ? 2
      : ['charge', 'saut', 'plongeon', 'tir', 'aspire', 'balayage', 'creuse', 'pluie', 'invoque'].includes(st) ? 3 : Math.floor(b.t * 2.5) % 2;
    const tremble = st === 'annonce' ? Math.round((Math.random() - .5) * 2) : 0;
    b.spr.setVisible(b.vis).setFrame(im).setPosition(Math.round(cx + tremble), Math.round(pieds)).setFlipX(b.dir < 0);
    flash(b.spr, b.flash > 0);
    if (b.vis && st !== 'vaincu') Hl.ajoute(cx, b.y + b.h / 2, 60, b.D.coul, st === 'epuise' ? 0.3 : 0.12, D.OBJETS_HALO);
    if (st === 'epuise') Hl.ajoute(cx, b.y + b.h / 2, 26, C.ORA, 0.5 + 0.3 * Math.sin(this.tm * 14), D.OBJETS_HALO_AVANT);
    if (st === 'annonce') Hl.ajoute(cx + b.dir * b.w * 0.3, b.y + b.h * 0.25, 18, [255, 70, 70], 0.7, D.OBJETS_HALO_AVANT);
    if (st === 'creuse' && b.sous) Hl.ajoute(cx, b.sol - 4, 30, [255, 120, 120], 0.25 + 0.2 * Math.sin(this.tm * 20), D.OBJETS_HALO_AVANT);
    // chutes : ombre au sol puis objet (tuile « objet qui tombe » du monde)
    this.sprChutes = this.sprChutes || [];
    while (this.sprChutes.length < this.chutes.length) this.sprChutes.push(null);
    this.sprChutes.forEach((s, i) => { if (s && !this.chutes[i]) s.setVisible(false); });
    this.chutes.forEach((c, i) => {
      Hl.ajoute(c.x, b.sol - 3, 14, [255, 90, 90], 0.25 + 0.25 * Math.sin(this.tm * 24), D.OBJETS_HALO_AVANT);
      let s = this.sprChutes[i];
      if (!s || !s.scene) { s = this.sprChutes[i] = this.add.sprite(0, 0, this.cleTuiles || 'px-tuiles', 28).setDepth(D.OBJETS + 0.1); }
      s.setVisible(c.t >= c.av).setPosition(Math.round(c.x), Math.round(c.y));
    });
    for (const o of this.ondes) Hl.ajoute(o.x, b.sol - o.h / 2, 18, o.lame ? [230, 240, 255] : b.D.coul, 0.5, D.OBJETS_HALO_AVANT);
  };
})();
