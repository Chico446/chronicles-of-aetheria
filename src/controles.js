/* =====================================================================
   COMMANDES : clavier (Mac) et boutons tactiles (iPhone)
   Le jeu lit seulement l'objet COA.inp, quelle que soit la source.
   ===================================================================== */
(function () {
  const inp = COA.inp = {
    kl: 0, kr: 0, tl: 0, tr: 0,   // gauche / droite (k = clavier, t = tactile)
    joyX: 0, joyY: 0,             // inclinaison du joystick, de -1 à 1
    kjh: 0, tjh: 0,               // bouton saut maintenu
    jp: 0, ap: 0, dp: 0           // appuis « une fois » : saut, attaque, dash
  };
  COA.gauche = () => inp.kl || inp.tl;
  COA.droite = () => inp.kr || inp.tr;
  COA.sautMaintenu = () => inp.kjh || inp.tjh;
  COA.viderAppuis = () => { inp.jp = inp.ap = inp.dp = 0; };

  function keyAct(k, down, rep) {
    if (k === 'arrowleft' || k === 'q' || k === 'a') { inp.kl = down; return 1; }
    if (k === 'arrowright' || k === 'd') { inp.kr = down; return 1; }
    if (k === ' ' || k === 'arrowup' || k === 'z' || k === 'w') { inp.kjh = down; if (down && !rep) inp.jp = 1; return 1; }
    if (k === 'x' || k === 'j') { if (down && !rep) inp.ap = 1; return 1; }
    if (k === 'c' || k === 'k' || k === 'shift') { if (down && !rep) inp.dp = 1; return 1; }
    return 0;
  }

  COA.initControles = function (onPauseToggle, isPlaying) {
    addEventListener('keydown', e => {
      COA.audioOn();
      const k = e.key.toLowerCase();
      if ((k === 'escape' || k === 'p') && !e.repeat) { onPauseToggle(); e.preventDefault(); return; }
      if (isPlaying() && keyAct(k, 1, e.repeat)) e.preventDefault();
      else if (k === ' ' || k.startsWith('arrow')) keyAct(k, 1, true);
    });
    addEventListener('keyup', e => keyAct(e.key.toLowerCase(), 0, false));
    addEventListener('pointerdown', COA.audioOn, { capture: true });
    // Au doigt, seul le relâchement compte comme un geste qui autorise le son (dans l'appli, le jeu s'ouvre sans clic dans sa page)
    for (const n of ['pointerup', 'touchend']) addEventListener(n, COA.audioOn, { capture: true, passive: true });
    document.addEventListener('contextmenu', e => e.preventDefault());

    // --- Joystick virtuel (déplacement) ---
    // Pose le pouce n'importe où dans la zone de gauche : le joystick apparaît
    // sous le pouce, puis on l'incline. Au-delà de la zone morte, Kaïren avance.
    const $ = id => document.getElementById(id);
    const zone = $('joy'), base = $('joyBase'), knob = $('joyKnob');
    const ZONE_MORTE = 0.28;
    const ech = () => (COA.boutons ? COA.boutons.joystick / 100 : 1), rayon = () => 46 * ech(); // suit le réglage « Taille joystick »
    let pid = null, cx = 0, cy = 0;
    function placer(x, y) { base.style.left = x + 'px'; base.style.top = y + 'px'; }
    function centreParDefaut() { const r = zone.getBoundingClientRect(); placer(r.width / 2, r.height / 2); }
    function bouger(e) {
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.hypot(dx, dy);
      const RAYON = rayon();
      if (d > RAYON) { dx = dx / d * RAYON; dy = dy / d * RAYON; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const ax = dx / RAYON;
      inp.joyX = ax; inp.joyY = dy / RAYON;
      inp.tl = ax < -ZONE_MORTE ? 1 : 0; inp.tr = ax > ZONE_MORTE ? 1 : 0;
    }
    function fin() {
      pid = null; inp.tl = inp.tr = 0; inp.joyX = inp.joyY = 0;
      knob.style.transform = ''; zone.classList.remove('on'); centreParDefaut();
    }
    zone.addEventListener('pointerdown', e => {
      e.preventDefault(); if (pid !== null) return;
      pid = e.pointerId; try { zone.setPointerCapture(pid); } catch (_) {}
      const r = zone.getBoundingClientRect();
      // le joystick reste entier dans la zone
      const m = 60 * ech(), x = COA.clamp(e.clientX - r.left, m, Math.max(m, r.width - m)), y = COA.clamp(e.clientY - r.top, m, Math.max(m, r.height - m));
      placer(x, y); cx = r.left + x; cy = r.top + y; zone.classList.add('on'); bouger(e);
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === pid) bouger(e); });
    zone.addEventListener('pointerup', e => { if (e.pointerId === pid) fin(); });
    zone.addEventListener('pointercancel', fin);
    zone.addEventListener('lostpointercapture', fin);
    addEventListener('resize', () => { if (pid === null) centreParDefaut(); });
    requestAnimationFrame(centreParDefaut);

    // --- Boutons SAUT / ÉPÉE / DASH ---
    function btn(el, down, up) {
      el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} el.classList.add('on'); down(); });
      const u = () => { el.classList.remove('on'); if (up) up(); };
      el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('lostpointercapture', u);
    }
    btn($('bJ'), () => { inp.tjh = 1; inp.jp = 1; }, () => { inp.tjh = 0; });
    btn($('bA'), () => { inp.ap = 1; });
    btn($('bD'), () => { inp.dp = 1; });
  };

  COA.relacherTout = () => { inp.kl = inp.kr = inp.kjh = inp.tl = inp.tr = inp.tjh = 0; };
})();
