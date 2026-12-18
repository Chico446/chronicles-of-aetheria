/* Effets sonores synthétisés (aucun fichier audio pour l'instant).
   Plus tard : remplace-les par de vrais sons avec this.load.audio() dans Phaser. */
(function () {
  let ac = null, master = null, coinT = 0;
  COA.audioOn = function () {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  };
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
    triomphe: () => seq([392, 523, 659, 784, 1047, 1319], 130, 0.3, 'triangle', 0.15)
  };
})();
