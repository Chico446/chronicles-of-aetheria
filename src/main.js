/* =====================================================================
   DÉMARRAGE : crée le jeu Phaser et adapte la taille à l'écran.
   ===================================================================== */
(function () {
  const R = COA.R, $ = id => document.getElementById(id);
  document.body.classList.toggle('touch', COA.isTouch);
  COA.charger(); COA.appliquerBoutons();

  // Calcule la taille de la zone de jeu (paysage, ou portrait avec les boutons en dessous)
  function mesurer() {
    const vw = innerWidth, vh = innerHeight, portrait = COA.isTouch && vh > vw;
    document.body.classList.toggle('portrait', portrait);
    let W, sw, sh;
    if (portrait) { W = R.LARGEUR_PORTRAIT; sw = vw; sh = Math.round(vw * R.HAUTEUR / W); if (vh - sh < 250) { sh = Math.max(160, vh - 250); sw = Math.round(sh * W / R.HAUTEUR); } }
    else { W = R.LARGEUR; const s = Math.min(vw / W, vh / R.HAUTEUR); sw = Math.floor(W * s); sh = Math.floor(R.HAUTEUR * s); }
    const st = $('stage'); st.style.width = sw + 'px'; st.style.height = sh + 'px';
    // K = netteté : on dessine plus de pixels sur les écrans Retina
    const K = COA.clamp((sw / W) * (window.devicePixelRatio || 1), 1, R.QUALITE_MAX);
    return { W, K };
  }

  let m = mesurer();
  const game = new Phaser.Game({
    type: Phaser.AUTO,                 // WebGL si possible, sinon Canvas
    parent: 'stage',
    width: Math.round(m.W * m.K), height: Math.round(R.HAUTEUR * m.K),
    backgroundColor: '#04101a',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, fps: 120, debug: false } },
    input: { keyboard: false, mouse: false, touch: false }, // les commandes sont gérées par controles.js
    render: { antialias: true, roundPixels: false },
    banner: false,
    scene: [COA.SceneJeu]
  });
  COA.game = game;

  // Appelé par la scène quand elle est prête
  COA.surSceneprete = function (scene) {
    scene.redimensionner(m.W, m.K);
    COA.initInterface();
    COA.initControles(
      () => { const j = COA.jeu; if (j.etat === 'play') j.pause(); else if (j.etat === 'pause') j.resume(); },
      () => COA.jeu.etat === 'play'
    );
    COA.ui.show('sTitle');
  };

  function relayout() {
    m = mesurer();
    game.scale.setGameSize(Math.round(m.W * m.K), Math.round(R.HAUTEUR * m.K));
    game.scale.refresh();
    if (COA.jeu) COA.jeu.redimensionner(m.W, m.K);
  }
  addEventListener('resize', relayout);
  addEventListener('orientationchange', () => setTimeout(relayout, 200));

  // Pour tester depuis la console du navigateur
  window.__coa = { get jeu() { return COA.jeu; }, get etat() { return COA.jeu && COA.jeu.etat; } };
})();
