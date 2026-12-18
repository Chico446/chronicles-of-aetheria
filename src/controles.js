/* =====================================================================
   COMMANDES : clavier (Mac) et boutons tactiles (iPhone)
   Le jeu lit seulement l'objet COA.inp, quelle que soit la source.
   ===================================================================== */
(function () {
  const inp = COA.inp = {
    kl: 0, kr: 0, tl: 0, tr: 0,   // gauche / droite (k = clavier, t = tactile)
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
    document.addEventListener('contextmenu', e => e.preventDefault());

    // --- Croix directionnelle tactile : on glisse le pouce de gauche à droite ---
    const $ = id => document.getElementById(id);
    const dp = $('dpad'), sp = dp.querySelectorAll('span');
    let pid = null;
    function setDir(e) {
      const r = dp.getBoundingClientRect(), d = (e.clientX - r.left) < r.width / 2 ? -1 : 1;
      inp.tl = d < 0 ? 1 : 0; inp.tr = d > 0 ? 1 : 0;
      sp[0].classList.toggle('on', d < 0); sp[1].classList.toggle('on', d > 0);
    }
    function end() { pid = null; inp.tl = inp.tr = 0; sp[0].classList.remove('on'); sp[1].classList.remove('on'); }
    dp.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { dp.setPointerCapture(pid); } catch (_) {} setDir(e); });
    dp.addEventListener('pointermove', e => { if (e.pointerId === pid) setDir(e); });
    dp.addEventListener('pointerup', e => { if (e.pointerId === pid) end(); });
    dp.addEventListener('pointercancel', end);
    dp.addEventListener('lostpointercapture', end);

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
