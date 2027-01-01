/* Effets sonores synthétisés (aucun fichier audio pour l'instant).
   Plus tard : remplace-les par de vrais sons avec this.load.audio() dans Phaser. */
(function () {
  let ac = null, master = null, racine = null, coinT = 0;
  COA.audioOn = function () {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); racine = ac.createGain(); racine.gain.value = 0.32; racine.connect(ac.destination); master = ac.createGain(); master.connect(racine); }
      master.gain.value = COA.volEffets ? COA.volEffets() : 1;
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    if (ac && COA.musique) COA.musique.demarrer();
  };
  COA.audio = () => ac && { ac, master, racine };   // master = effets (volume réglable), racine = sortie générale
  COA.majVolumes = () => { if (ac) master.gain.setTargetAtTime(COA.volEffets(), ac.currentTime, 0.05); };
  function tone(f, d, type, v, f2) {
    if (!ac || COA.muted) return;
    try {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
    } catch (e) {}
  }
  function noise(d, v, fq) {
    if (!ac || COA.muted) return;
    try {
      const t = ac.currentTime, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(); s.buffer = b;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq;
      const g = ac.createGain(); g.gain.value = v;
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    } catch (e) {}
  }
  const seq = (notes, dt, d, type, v) => notes.forEach((f, i) => setTimeout(() => tone(f, d, type, v), i * dt));
  COA.SFX = {
    jump: () => tone(380, 0.12, 'square', 0.12, 640),
    dj: () => { tone(620, 0.14, 'square', 0.1, 1150); tone(1240, 0.12, 'sine', 0.07); },
    dash: () => { noise(0.2, 0.35, 2600); tone(900, 0.16, 'sawtooth', 0.05, 220); },
    swing: c => noise(0.09, 0.22, 1500 + c * 700),
    hit: () => { tone(170, 0.1, 'square', 0.16, 80); noise(0.07, 0.25, 900); },
    coin: () => { const now = performance.now(); if (now - coinT < 40) return; coinT = now; tone(1320, 0.07, 'sine', 0.12); setTimeout(() => tone(1760, 0.09, 'sine', 0.1), 50); },
    hurt: () => tone(240, 0.28, 'sawtooth', 0.18, 70),
    secret: () => seq([523, 659, 784, 1047], 90, 0.2, 'triangle', 0.14),
    // comptine de Nima (validée dans l'E02, reprise dans l'E07) : ré5, fa5, mi5, fredonnée doucement
    comptine: () => seq([587.33, 698.46, 659.26], 520, 0.55, 'sine', 0.13),
    cp: () => { tone(660, 0.2, 'triangle', 0.14); setTimeout(() => tone(990, 0.26, 'triangle', 0.12), 120); },
    clear: () => seq([523, 659, 784, 1047, 1319], 110, 0.24, 'triangle', 0.14),
    kill: () => { noise(0.22, 0.3, 600); tone(300, 0.2, 'square', 0.1, 60); },
    buy: () => { tone(880, 0.1, 'sine', 0.14); setTimeout(() => tone(1320, 0.16, 'sine', 0.12), 80); },
    // Boss
    choc: () => { noise(0.5, 0.45, 300); tone(90, 0.5, 'square', 0.2, 40); },
    armure: () => { tone(1400, 0.08, 'square', 0.08, 900); tone(2100, 0.1, 'sine', 0.06); },
    grognement: () => { tone(110, 0.6, 'sawtooth', 0.14, 70); noise(0.4, 0.15, 400); },
    ronce: () => noise(0.18, 0.25, 1800),
    coeur: () => { tone(520, 0.12, 'triangle', 0.16, 260); noise(0.08, 0.2, 2400); },
    triomphe: () => seq([392, 523, 659, 784, 1047, 1319], 130, 0.3, 'triangle', 0.15),
    // Voix propres à chaque boss : cri d'annonce, impact, cri de défaite
    cri: k => { const V = VOIX[k] || VOIX.defaut; tone(V.f * 1.6, 0.18, V.w, 0.12, V.f); setTimeout(() => tone(V.f, 0.5, V.w, 0.14, V.f * 0.6), 120); if (V.n) noise(0.45, 0.18, V.n); },
    impact: k => { const V = VOIX[k] || VOIX.defaut; noise(0.45, 0.42, V.n ? V.n * 0.5 : 300); tone(V.f * 0.6, 0.45, 'square', 0.18, 35); },
    defaite: k => { const V = VOIX[k] || VOIX.defaut; tone(V.f * 2, 1.4, V.w, 0.16, V.f * 0.25); setTimeout(() => noise(0.9, 0.3, V.n || 500), 300); setTimeout(() => seq([V.f * 2, V.f * 1.5, V.f], 160, 0.4, 'triangle', 0.1), 700); }
  };
  // f = hauteur de base (Hz), w = timbre, n = souffle (bande de bruit, Hz)
  const VOIX = {
    defaut: { f: 110, w: 'sawtooth', n: 400 },
    geolier: { f: 90, w: 'sawtooth', n: 300 }, griffon: { f: 520, w: 'square', n: 2600 },
    reine_crapaude: { f: 140, w: 'square', n: 600 }, ver_cristal: { f: 70, w: 'sawtooth', n: 1800 },
    pharaon: { f: 180, w: 'triangle', n: 3000 }, mere_champignon: { f: 240, w: 'sine', n: 900 },
    leviathan: { f: 60, w: 'sine', n: 250 }, yeti: { f: 100, w: 'sawtooth', n: 1200 },
    roi_spectral: { f: 330, w: 'sine', n: 4000 }, seigneur_magma: { f: 55, w: 'sawtooth', n: 200 },
    horloger: { f: 440, w: 'square', n: 6000 }
  };
})();
