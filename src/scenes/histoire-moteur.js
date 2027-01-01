/* =====================================================================
   MOTEUR DES SCÈNES ET DES PISTES MUSICALES (données : src/histoire.js)
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, $ = id => document.getElementById(id);
  const lignes = cle => (COA.SCENES && COA.SCENES[cle]) || [];
  const vue = cle => (COA.PG.scenesVues || []).includes(cle);
  COA.sceneAJouer = cle => !COA.ruee && lignes(cle).length > 0 && !vue(cle);

  /* ---------- Affichage d'une scène (calque HTML) ---------- */
  let el = null, enCours = null;
  function construire() {
    el = document.createElement('div'); el.id = 'scene'; el.className = 'hide';
    el.innerHTML = '<img class="vignette hide" alt=""><div class="bulle"><em class="portrait"></em><div class="tx"><b class="qui"></b><p class="texte"></p><small class="suite">Touche pour continuer</small></div></div><button class="passer" type="button">Passer ›</button>';
    document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { if (e.target.closest('.passer')) return; e.preventDefault(); avancer(); });
    el.querySelector('.passer').addEventListener('click', e => { e.stopPropagation(); finir(); });
    addEventListener('keydown', e => {
      if (!enCours) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finir(); }
      else if ([' ', 'Enter', 'ArrowUp', 'x', 'X'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) avancer(); }
    }, true);
  }
  function montrer() {
    const L = enCours.L[enCours.i], b = el.querySelector('.bulle');
    // ligne d'action : une petite cinématique (src/scenes/cinematiques.js), puis la ligne suivante
    const act = L.action && COA.ACTIONS_SCENE && COA.ACTIONS_SCENE[L.action];
    if (L.action) {
      if (!act) { enCours.i++; if (enCours.i >= enCours.L.length) finir(); else montrer(); return; }
      const c = enCours; el.classList.add('en-action'); enCours.txt = ''; enCours.n = 0; enCours.action = true;
      enCours.stopAction = act(el, () => {
        el.classList.remove('en-action'); if (enCours !== c) return;
        c.action = false; c.i++; if (c.i >= c.L.length) finir(); else montrer();
      });
      return;
    }
    b.classList.toggle('droite', L.cote === 'droite');
    el.querySelector('.qui').textContent = L.qui || '';
    const pt = el.querySelector('.portrait'); pt.style.backgroundImage = L.image ? 'url("' + L.image + '")' : ''; pt.classList.toggle('hide', !L.image);
    const vg = el.querySelector('.vignette'), vsrc = typeof L.vignette === 'function' ? L.vignette() : L.vignette;   // gros plan (insert) au-dessus de la bulle
    if (vsrc) vg.src = vsrc; vg.classList.toggle('hide', !vsrc);
    if (L.son && COA.SFX && COA.SFX[L.son]) COA.SFX[L.son]();   // petit son joué avec la ligne (ex. la comptine de Nima)
    enCours.txt = String(L.texte || ''); enCours.n = 0;
    clearInterval(enCours.tic);
    enCours.tic = setInterval(() => { enCours.n += 2; el.querySelector('.texte').textContent = enCours.txt.slice(0, enCours.n); if (enCours.n >= enCours.txt.length) clearInterval(enCours.tic); }, 28);
    el.querySelector('.texte').textContent = '';
  }
  function avancer() {
    if (!enCours || enCours.action) return;
    if (enCours.n < enCours.txt.length) { enCours.n = enCours.txt.length; clearInterval(enCours.tic); el.querySelector('.texte').textContent = enCours.txt; return; }
    enCours.i++;
    if (enCours.i >= enCours.L.length) finir(); else montrer();
  }
  function finir() {
    if (!enCours) return;
    const c = enCours; enCours = null; clearInterval(c.tic); if (c.action && c.stopAction) c.stopAction(); el.classList.remove('en-action'); el.classList.add('hide'); document.body.classList.remove('en-scene');
    const PG = COA.PG; PG.scenesVues = PG.scenesVues || [];
    for (const k of c.cles) if (!PG.scenesVues.includes(k)) PG.scenesVues.push(k);
    COA.sauver(); COA.viderAppuis && COA.viderAppuis();
    c.suite && c.suite();
  }
  // Joue à la suite les scènes des clés données (celles déjà vues ou vides sont sautées), puis suite()
  COA.jouerScenes = function (cles, suite) {
    cles = cles.filter(COA.sceneAJouer);
    const L = [].concat(...cles.map(lignes));
    if (!L.length) { suite && suite(); return false; }
    if (!el) construire();
    enCours = { L, i: 0, cles, suite }; el.classList.remove('hide'); document.body.classList.add('en-scene'); montrer();
    return true;
  };
  COA.sceneEnCours = () => !!enCours;

  /* ---------- Branchements dans la partie ---------- */
  const figer = sc => { sc.etat = 'scene'; sc.physics.world.pause(); };
  const reprendre = sc => { if (sc.etat === 'scene') { sc.etat = 'play'; sc.physics.world.resume(); } };
  // début de niveau (hors arène) : 'intro' puis '<niveau>:avant'
  const start0 = P.startLevel;
  P.startLevel = function (cle) {
    start0.call(this, cle);
    if (this.boss || this.etat !== 'play') return;
    const c = this.niv.cle, cles = (c === COA.NIVEAUX[0].cle ? ['intro'] : []).concat([c + ':avant']);
    if (cles.some(COA.sceneAJouer)) { figer(this); COA.jouerScenes(cles, () => reprendre(this)); }
  };
  // arène : '<arène>:avant' puis la carte du boss
  const debut0 = P.debutCombat;
  P.debutCombat = function () {
    const c = this.niv.cle + ':avant';
    if (!COA.sceneAJouer(c)) return debut0.call(this);
    figer(this);
    COA.jouerScenes([c], () => { reprendre(this); debut0.call(this); });
  };
  // fin de niveau / victoire : '<clé>:apres' avant l'écran de victoire
  const vict0 = COA.ui.ecranVictoire;
  COA.ui.ecranVictoire = function (run, a, b, cle) {
    const args = arguments;
    if (!COA.sceneAJouer(cle + ':apres')) return vict0.apply(COA.ui, args);
    const ecr = $('sClear'); if (ecr) ecr.classList.add('hide');
    COA.jouerScenes([cle + ':apres'], () => vict0.apply(COA.ui, args));
  };

  /* ---------- Pistes musicales (fichiers) ---------- */
  const M = COA.musique;
  if (M) {
    let audio = null, pisteCle = null, fondu = null;
    const volume = () => ((COA.R_PISTES || {}).VOLUME || 0.6) * (COA.volMusique ? COA.volMusique() : 1);
    function couper(a) {
      if (!a) return; const v0 = a.volume, d = ((COA.R_PISTES || {}).FONDU || 0.8) * 1000, t0 = Date.now();
      const id = setInterval(() => { const u = Math.min(1, (Date.now() - t0) / d); try { a.volume = v0 * (1 - u); } catch (e) {} if (u >= 1) { clearInterval(id); a.pause(); } }, 50);
    }
    function piste(id, monde, cle) {
      const T = COA.PISTES || {};
      if (id === 'boss') return T[cle] || T.boss || null;
      return T[id] || null;
    }
    const jouer0 = M.jouer.bind(M), arreter0 = M.arreter.bind(M);
    M.jouer = function (id, monde, cle) {
      const f = piste(id, monde, cle);
      if (!f) { if (audio) { couper(audio); audio = null; pisteCle = null; } return jouer0(id, monde); }
      arreter0();
      if (pisteCle === f && audio) return;
      if (audio) couper(audio);
      audio = new Audio(f); audio.loop = true; audio.preload = 'auto'; pisteCle = f;
      audio.muted = !!COA.muted; audio.volume = 0;
      const a = audio; a.play().catch(() => {});      // iOS : démarre au premier toucher (voir demarrer)
      clearInterval(fondu); const t0 = Date.now(), d = ((COA.R_PISTES || {}).FONDU || 0.8) * 1000;
      fondu = setInterval(() => { const u = Math.min(1, (Date.now() - t0) / d); try { a.volume = volume() * u; } catch (e) {} if (u >= 1) clearInterval(fondu); }, 50);
    };
    const demarrer0 = M.demarrer.bind(M);
    M.demarrer = function () { if (audio && audio.paused) audio.play().catch(() => {}); else demarrer0(); };
    M.arreter = function () { if (audio) { couper(audio); audio = null; pisteCle = null; } arreter0(); };
    // bouton Son : coupe aussi les fichiers
    setInterval(() => { if (audio) { audio.muted = !!COA.muted || (COA.volMusique && COA.volMusique() === 0); if (!fondu || audio.volume > 0) try { audio.volume = volume(); } catch (e) {} } }, 300);
    M.pisteActuelle = () => pisteCle;
  }
})();
