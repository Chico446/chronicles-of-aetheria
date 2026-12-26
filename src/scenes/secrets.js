/* =====================================================================
   CACHETTES PLUS DURES À TROUVER (demandé par okba le 26/12 : « on se doute avec les faux bâtiments, bateaux… »).
   Les faux murs sont dessinés comme le terrain (decor.js). Chaque cachette d'un niveau reçoit une mécanique, en boucle :
     1. MUR FISSURÉ : le mur est SOLIDE ; de fines fissures le trahissent. Il faut le frapper (3 coups, le coup final du
        combo compte double ; une Onde de choc ou le Poids le brise d'un coup).
     2. ÉCHO : le faux mur se traverse, mais le fragment caché derrière est invisible tant qu'une Onde de choc
        (ou le Poids de Brann) ne résonne pas tout près. Un très léger scintillement, de temps en temps.
     3. ANNEAU D'AMARRAGE : le mur est SOLIDE, sans fissure ; un petit anneau de fer, scellé au sol quelques pas avant,
        l'ouvre quand on passe dessus (aucun pouvoir nécessaire).
     4. COURANT D'AIR : faux mur qui se traverse ; seul un petit souffle de poussière en sort, par moments.
   Repli quand le personnage n'a pas le pouvoir nécessaire dans ce niveau : sans Onde -> fissure ; sans coup -> anneau ou courant d'air.
   Lysa : sa carte MARQUE les cachettes (contour doré pointillé), elle ne les ouvre pas.
   Réglages : COA.R.MUR_FISSURE_PV, COA.R.ECHO_RAYON, COA.R.SECRETS_OBJETS.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, R = COA.R, ov = COA.ov;
  const ORDRE = ['fissure', 'echo', 'levier', 'courant'], ORDRE_SANS_COUP = ['levier', 'courant'];
  // Place de l'anneau : sol plat, 3 à 14 cases avant le mur, avec de l'air au-dessus
  function placeLevier(sc, z) {
    const at = sc.niv.at, T = R.TUILE, ok = (tx, ty) => [1, 2].includes(at(tx, ty)) && !at(tx, ty - 1) && !at(tx, ty - 2);
    for (const tx of [-4, -5, -6, -3, -7, -8, -9, -10, -11, -12, -2, -1].map(d => z.B.tx1 + d))
      for (let ty = z.B.ty1 - 2; ty <= z.B.ty2 + 1; ty++) if (ok(tx, ty)) return { x: tx * T + T / 2, y: ty * T };
    return null;
  }

  function typeCachette(sc, z, i) {
    const cle = sc.niv.cle, Q = COA.persoActif(), pw = p => COA.pouvoir(cle, p);
    const onde = pw('onde') || (Q && Q.poids), coup = pw('coup');
    const runeDedans = sc.runes.find(r => r.x >= z.B.x - 4 && r.x <= z.B.x + z.B.w + 4 && r.y >= z.B.y - 8 && r.y <= z.B.y + z.B.h + 8);
    const dec = COA.h2(cle.length * 3, cle.charCodeAt(cle.length - 1)) * 4 | 0;
    let t = coup ? ORDRE[(i + dec) % 4] : ORDRE_SANS_COUP[(i + dec) % 2];
    if (t === 'echo' && (!onde || !runeDedans)) t = 'fissure';
    let levier = null;
    if (t === 'levier' && !(levier = placeLevier(sc, z))) t = coup ? 'fissure' : 'courant';
    return { t, rune: runeDedans, levier };
  }

  const reset0 = P.resetWorld;
  P.resetWorld = function () {
    reset0.apply(this, arguments);
    (this.secrets || []).forEach((z, i) => {
      if (z.corps) { if (z.col) this.physics.world.removeCollider(z.col); z.corps.destroy(); z.corps = z.col = null; }
      if (z.runeEcho) { z.runeEcho.y = z.runeEcho.y0; z.runeEcho = null; }
      const c = typeCachette(this, z, i); z.type = c.t; z.pv = R.MUR_FISSURE_PV; z.solide = false; z.fiss = 0; z.souffle = Math.random() * 2;
      z.levier = c.levier ? Object.assign({ tire: false }, c.levier) : null;
      if (z.type === 'fissure' || z.type === 'levier') {
        z.solide = true;
        z.corps = this.add.zone(z.B.x + z.B.w / 2, z.B.y + z.B.h / 2, z.B.w, z.B.h); this.physics.add.existing(z.corps, true);
        z.col = this.physics.add.collider(this.kZone, z.corps);
      } else if (z.type === 'echo' && c.rune && !c.rune.got) {
        z.runeEcho = c.rune; c.rune.y0 = c.rune.y; c.rune.y = -99999;   // hors d'atteinte et hors de vue jusqu'à l'écho
      }
    });
  };
  // le corps du mur doit aussi bloquer Kaïren quand il réapparaît (spawnPlayer recrée parfois la zone)
  const spawn0 = P.spawnPlayer;
  P.spawnPlayer = function () {
    spawn0.apply(this, arguments);
    for (const z of this.secrets || []) if (z.corps && !z.col) z.col = this.physics.add.collider(this.kZone, z.corps);
  };

  function briser(sc, z) {
    if (!z.solide) return;
    if (z.type === 'levier') {   // le mur glisse dans le sol
      z.solide = false; z.rev = true; if (z.col) sc.physics.world.removeCollider(z.col); if (z.corps) z.corps.destroy(); z.corps = z.col = null;
      sc.shake(3); COA.SFX.secret(); sc.dust(z.B.x + z.B.w / 2, z.B.y + z.B.h, 14);
      COA.ui.toast('Un grondement : quelque chose s\'est ouvert plus loin…', true); return;
    }
    z.solide = false; z.rev = true; if (z.col) sc.physics.world.removeCollider(z.col); if (z.corps) z.corps.destroy(); z.corps = z.col = null;
    sc.shake(5); COA.SFX.secret();
    for (let i = 0; i < 26; i++) sc.part({ x: z.B.x + Math.random() * z.B.w, y: z.B.y + Math.random() * z.B.h, vx: (Math.random() - .5) * 160, vy: -Math.random() * 160, g: 600, life: 0.7, s: 2 + Math.random() * 3, c: [120, 110, 100], glow: false });
    COA.ui.toast('Le mur fissuré s\'effondre : un passage !', true);
  }
  function frapperMur(sc, z, force) {
    if (!z.solide) return;
    z.pv -= force; z.fiss = 1; sc.shake(2); sc.dust(z.B.x + z.B.w / 2, z.B.y + z.B.h - 4, 6);
    if (COA.SFX.hit) COA.SFX.hit();
    if (z.pv <= 0) briser(sc, z);
  }
  function revelerEcho(sc, z) {
    const r = z.runeEcho; if (!r) return;
    r.y = r.y0; z.runeEcho = null; z.rev = true;
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; sc.part({ x: r.x, y: r.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.6, s: 2, c: [255, 210, 120] }); }
    COA.ui.toast('Un fragment de mémoire répond à l\'écho !', true);
  }

  // Coups : même zone de frappe que dans SceneJeu.updPlayer, un seul impact par coup
  const swing0 = P.startSwing;
  P.startSwing = function (k, c) { swing0.call(this, k, c); k.murTouche = false; };
  const upd0 = P.updPlayer;
  P.updPlayer = function (k, dt) {
    upd0.call(this, k, dt);
    for (const z of this.secrets || []) {   // anneau d'amarrage : on passe dessus
      const L = z.levier; if (!L || L.tire || k.dead) continue;
      if (Math.abs(k.x + k.w / 2 - L.x) < 12 && Math.abs(k.y + k.h - L.y) < 10) { L.tire = true; COA.SFX.dash(); briser(this, z); }
    }
    if (k.dead || !(k.atkT > 0) || k.murTouche || (1 - k.atkT / k.atkDur) >= 0.65) return;
    const big = k.combo === 3, w = Math.round((big ? 46 : 36) * ((COA.persoActif && COA.persoActif().portee) || 1));
    const hb = { x: k.face > 0 ? k.x + k.w - 4 : k.x - w + 4, y: k.y - (big ? 8 : 2), w, h: big ? 42 : 32 };
    for (const z of this.secrets || []) if (z.solide && z.type === 'fissure' && ov(hb, { x: z.B.x, y: z.B.y, w: z.B.w, h: z.B.h })) { k.murTouche = true; frapperMur(this, z, big ? 2 : 1); break; }
  };
  // Onde de choc / Poids : brise un mur fissuré proche, révèle un fragment en écho
  const onde0 = P.ondeDeChoc;
  P.ondeDeChoc = function (k) {
    onde0.call(this, k);
    const cx = k.x + k.w / 2, cy = k.y + k.h / 2;
    for (const z of this.secrets || []) {
      const zx = Math.max(z.B.x, Math.min(cx, z.B.x + z.B.w)), zy = Math.max(z.B.y, Math.min(cy, z.B.y + z.B.h)), d = Math.hypot(zx - cx, zy - cy);
      if (z.solide && z.type === 'fissure' && d < R.ONDE_RAYON + 10) briser(this, z);
      if (z.runeEcho && Math.hypot(z.runeEcho.x - cx, z.runeEcho.y0 - cy) < R.ECHO_RAYON) revelerEcho(this, z);
    }
  };

  // Indices discrets : fissures, souffle de poussière, scintillement ; contours de la carte de Lysa
  function fissures(g, z, a) {
    const B = z.B, n = Math.max(2, Math.round(B.w / 40)), h2 = COA.h2;
    g.lineStyle(1, 0x140e0a, a);
    for (let i = 0; i < n; i++) {
      let x = B.x + (i + 0.5) * B.w / n + (h2(B.x, i) - .5) * 14, y = B.y + 4 + h2(i, B.y) * 10;
      g.beginPath(); g.moveTo(x, y);
      const pas = 4 + (z.pv < R.MUR_FISSURE_PV ? (R.MUR_FISSURE_PV - z.pv) * 2 : 0);
      for (let s = 0; s < pas; s++) { x += (h2(i * 7 + s, B.y) - .5) * 12; y += 5 + h2(s, i) * 4; if (y > B.y + B.h - 3) break; g.lineTo(x, y); }
      g.strokePath();
    }
  }
  const dess0 = P.dessinerPouvoirs;
  P.dessinerPouvoirs = function (g, Hl) {
    dess0.call(this, g, Hl);
    const dt = this.game.loop.delta / 1000, lysa = COA.persoActif && COA.persoActif().secrets, tm = this.time.now / 1000;
    for (const z of this.secrets || []) {
      const B = z.B;
      if (z.levier) {   // petit anneau de fer scellé au sol (couché une fois tiré)
        const L = z.levier;
        g.fillStyle(0x2c2a2e, 1).fillRect(L.x - 4, L.y - 2, 8, 2);
        if (L.tire) g.lineStyle(2, 0x56525a, 1).strokeEllipse(L.x + 3, L.y - 2, 9, 3);
        else { g.lineStyle(2, 0x56525a, 1).strokeCircle(L.x, L.y - 6, 4); g.lineStyle(1, 0x8c8890, 0.8).strokeCircle(L.x, L.y - 6, 3); }
      }
      if (z.solide && z.type === 'fissure') { fissures(g, z, 0.55 + 0.45 * Math.min(1, z.fiss)); z.fiss = Math.max(0, z.fiss - dt * 2); }
      if (z.type === 'courant' && !z.rev) {
        z.souffle -= dt;
        if (z.souffle <= 0) {   // petit souffle de poussière par le bord du faux mur
          z.souffle = 2.2 + Math.random() * 2;
          const cote = Math.random() < 0.5 ? B.x : B.x + B.w, dir = cote === B.x ? -1 : 1;
          for (let i = 0; i < 5; i++) this.part({ x: cote, y: B.y + B.h - 6 - Math.random() * (B.h - 12), vx: dir * (30 + Math.random() * 40), vy: -Math.random() * 10, life: 0.9, s: 1.5, c: [180, 176, 166], glow: false, dr: 0.97 });
        }
      }
      if (z.runeEcho && Math.sin(tm * 1.3 + B.x) > 0.985) Hl.ajoute(z.runeEcho.x, z.runeEcho.y0, 10, [255, 220, 150], 0.35, COA.PROF.PARTICULES_HALO);
      if (lysa && !z.rev && !(z.type === 'fissure' && !z.solide)) {   // carte de Lysa : contour doré pointillé
        const a = 0.45 + 0.25 * Math.sin(tm * 3);
        g.lineStyle(2, 0xe8c070, a);
        for (let x = B.x; x < B.x + B.w; x += 10) { g.lineBetween(x, B.y, Math.min(x + 5, B.x + B.w), B.y); g.lineBetween(x, B.y + B.h, Math.min(x + 5, B.x + B.w), B.y + B.h); }
        for (let y = B.y; y < B.y + B.h; y += 10) { g.lineBetween(B.x, y, B.x, Math.min(y + 5, B.y + B.h)); g.lineBetween(B.x + B.w, y, B.x + B.w, Math.min(y + 5, B.y + B.h)); }
      }
    }
  };
})();
