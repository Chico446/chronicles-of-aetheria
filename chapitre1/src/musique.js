/* Musique chiptune générée par code (aucun fichier audio) : un thème par monde + un thème de boss.
   Chaque thème = gamme, tempo, timbres et une graine : la mélodie est tirée au hasard
   (toujours la même pour une graine donnée), sur une suite de 4 accords qui boucle.
   Volume : COA.R_MUSIQUE.VOLUME. Coupée avec le bouton Son de la pause. */
(function () {
  const GAMMES = { majeur: [0, 2, 4, 5, 7, 9, 11], mineur: [0, 2, 3, 5, 7, 8, 10], dorien: [0, 2, 3, 5, 7, 9, 10], phrygien: [0, 1, 3, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9], pentam: [0, 3, 5, 7, 10], lydien: [0, 2, 4, 6, 7, 9, 11] };
  // racine (note MIDI), gamme, tempo, accords (degrés), timbres mélodie/arpège/basse, batterie (0-2), graine
  const THEMES = {
    foret:     { r: 57, g: 'dorien',   bpm: 104, acc: [0, 5, 3, 4], mel: 'square',   arp: 'triangle', bas: 'triangle', bat: 1, s: 11 },
    iles:      { r: 62, g: 'lydien',   bpm: 96,  acc: [0, 4, 5, 3], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 23 },
    marais:    { r: 52, g: 'phrygien', bpm: 84,  acc: [0, 1, 0, 6], mel: 'triangle', arp: 'square',   bas: 'sine',     bat: 1, s: 31 },
    mines:     { r: 55, g: 'mineur',   bpm: 112, acc: [0, 5, 6, 4], mel: 'square',   arp: 'triangle', bas: 'sawtooth', bat: 2, s: 47 },
    temple:    { r: 57, g: 'phrygien', bpm: 100, acc: [0, 1, 6, 0], mel: 'sawtooth', arp: 'triangle', bas: 'triangle', bat: 1, s: 53 },
    lueurs:    { r: 64, g: 'penta',    bpm: 88,  acc: [0, 3, 4, 2], mel: 'sine',     arp: 'triangle', bas: 'sine',     bat: 0, s: 67 },
    cite:      { r: 50, g: 'dorien',   bpm: 80,  acc: [0, 3, 5, 4], mel: 'sine',     arp: 'triangle', bas: 'sine',     bat: 0, s: 71 },
    givre:     { r: 62, g: 'mineur',   bpm: 92,  acc: [0, 5, 2, 6], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 83 },
    necropole: { r: 50, g: 'mineur',   bpm: 76,  acc: [0, 6, 5, 4], mel: 'sawtooth', arp: 'triangle', bas: 'sine',     bat: 1, s: 97 },
    volcan:    { r: 45, g: 'phrygien', bpm: 128, acc: [0, 1, 0, 5], mel: 'sawtooth', arp: 'square',   bas: 'sawtooth', bat: 2, s: 101 },
    horloge:   { r: 60, g: 'majeur',   bpm: 120, acc: [0, 4, 5, 3], mel: 'square',   arp: 'square',   bas: 'triangle', bat: 2, s: 113 },
    breche:    { r: 57, g: 'dorien',   bpm: 92,  acc: [0, 3, 4, 0], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 151 },
    breche_sec:{ r: 50, g: 'mineur',   bpm: 100, acc: [0, 5, 3, 6], mel: 'triangle', arp: 'square',   bas: 'sine',     bat: 1, s: 163 },
    falaise:   { r: 55, g: 'dorien',   bpm: 80,  acc: [0, 5, 3, 4], mel: 'sine',     arp: 'triangle', bas: 'triangle', bat: 0, s: 171 },
    pluie:     { r: 52, g: 'mineur',   bpm: 84,  acc: [0, 3, 5, 3], mel: 'sine',     arp: 'triangle', bas: 'triangle', bat: 1, s: 187 },
    entrepot:  { r: 48, g: 'mineur',   bpm: 112, acc: [0, 1, 5, 3], mel: 'square',   arp: 'triangle', bas: 'sine',     bat: 1, s: 193 },
    cap:       { r: 50, g: 'dorien',   bpm: 70,  acc: [0, 5, 3, 5], mel: 'sine',     arp: 'sine',     bas: 'triangle', bat: 0, s: 199 },
    phare_inverse:{ r: 57, g: 'mineur', bpm: 66, acc: [0, 6, 3, 5], mel: 'sine',    arp: 'triangle', bas: 'sine',     bat: 0, s: 211 },
    pierre_basse:{ r: 52, g: 'mineur', bpm: 88,  acc: [0, 5, 6, 4], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 223 },
    tempete:   { r: 47, g: 'phrygien', bpm: 118, acc: [0, 1, 5, 4], mel: 'sawtooth', arp: 'triangle', bas: 'sawtooth', bat: 2, s: 229 },
    depot:     { r: 50, g: 'mineur',   bpm: 62,  acc: [0, 6, 5, 3], mel: 'sine',     arp: 'sine',     bas: 'sine',     bat: 0, s: 233 },
    grise_anse:{ r: 55, g: 'majeur',  bpm: 90,  acc: [0, 5, 3, 4], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 239 },
    grise_anse_nuit:{ r: 50, g: 'mineur', bpm: 72, acc: [0, 3, 6, 5], mel: 'sine', arp: 'triangle', bas: 'sine',     bat: 0, s: 241 },
    lanternes:{ r: 57, g: 'mineur', bpm: 96, acc: [0, 5, 3, 4], mel: 'triangle', arp: 'square', bas: 'triangle', bat: 1, s: 251 },
    cale_courtier:{ r: 45, g: 'mineur', bpm: 80, acc: [0, 1, 5, 4], mel: 'sine', arp: 'triangle', bas: 'sawtooth', bat: 1, s: 253 },
    bassin_hal:{ r: 50, g: 'mineur', bpm: 48, acc: [0, 0, 5, 0], mel: 'sine', arp: 'sine', bas: 'sine', bat: 0, s: 257 },
    saline:{ r: 57, g: 'mineur', bpm: 72, acc: [0, 5, 3, 7], mel: 'triangle', arp: 'sine', bas: 'sine', bat: 1, s: 263 },
    archives:{ r: 52, g: 'mineur', bpm: 84, acc: [0, 3, 5, 2], mel: 'triangle', arp: 'square', bas: 'sine', bat: 1, s: 269 },
    corne_rouge:{ r: 50, g: 'mineur', bpm: 96, acc: [0, 5, 3, 7], mel: 'triangle', arp: 'square', bas: 'sawtooth', bat: 2, s: 271 },
    recifs_noirs:{ r: 48, g: 'mineur', bpm: 112, acc: [0, 3, 7, 5], mel: 'square', arp: 'square', bas: 'sawtooth', bat: 2, s: 277 },
    pointe_marees:{ r: 55, g: 'majeur', bpm: 80, acc: [0, 5, 7, 3], mel: 'triangle', arp: 'sine', bas: 'sine', bat: 1, s: 281 },
    observatoire:{ r: 52, g: 'mineur', bpm: 60, acc: [0, 5, 0, 7], mel: 'sine', arp: 'triangle', bas: 'sine', bat: 0, s: 283 },
    passage_hal:{ r: 45, g: 'mineur', bpm: 44, acc: [0, 3, 0, 5], mel: 'sine', arp: 'sine', bas: 'sine', bat: 0, s: 259 },
    breche_soir:{ r: 53, g: 'mineur',  bpm: 104, acc: [0, 3, 5, 4], mel: 'triangle', arp: 'sine',     bas: 'triangle', bat: 1, s: 179 },
    boss:      { r: 45, g: 'mineur',   bpm: 146, acc: [0, 5, 6, 4], mel: 'square',   arp: 'sawtooth', bas: 'sawtooth', bat: 2, s: 131 }
  };
  COA.R_MUSIQUE = { VOLUME: 0.16 };
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function rng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  // Partition d'un thème : 4 mesures de 16 doubles-croches
  function composer(T, monde) {
    const G = GAMMES[T.g], r = rng(T.s + (monde ? monde.length * 7 : 0)), deg = (d, oct) => T.r + G[((d % G.length) + G.length) % G.length] + 12 * (oct + Math.floor(d / G.length));
    const mel = []; let d = 4;
    for (let m = 0; m < 4; m++) for (let i = 0; i < 16; i++) {
      const fort = i % 4 === 0, joue = fort ? r() < 0.85 : r() < (i % 2 ? 0.25 : 0.5);
      if (joue) { d += Math.round((r() - 0.5) * 4); d = Math.max(0, Math.min(11, d)); if (fort && i === 0) d = T.acc[m] + (r() < 0.5 ? 2 : 4); mel.push(deg(d, 1)); } else mel.push(null);
    }
    return { mel, deg };
  }

  let ac, sortie, minuteur, theme = null, cle = null, pas = 0, tProchain = 0, partition, attente = null;
  function note(f, t, d, type, v, dest) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(dest || sortie); o.start(t); o.stop(t + d + 0.05);
  }
  function bruit(t, d, v, fq) {
    const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = fq;
    const g = ac.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(sortie); s.start(t);
  }
  function jouerPas(t) {
    const T = theme, dc = 60 / T.bpm / 4, m = Math.floor(pas / 16) % 4, i = pas % 16, P = partition;
    const racine = P.deg(T.acc[m], -1);
    // basse : noires (croches pour les thèmes rapides)
    if (i % (T.bpm > 115 ? 2 : 4) === 0) note(mf(racine), t, dc * 3.5, T.bas, 0.5);
    // arpège : accord de la mesure, doubles-croches légères
    if (i % 2 === 0) { const a = [0, 2, 4, 7][(i / 2) % 4]; note(mf(P.deg(T.acc[m] + a, 0)), t, dc * 1.6, T.arp, 0.13); }
    // mélodie
    const f = P.mel[(pas % 64)]; if (f) note(mf(f), t, dc * 2.6, T.mel, 0.2);
    // batterie
    if (T.bat) {
      if (i % 8 === 0) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g); g.connect(sortie); o.start(t); o.stop(t + 0.2); }
      if (i % 8 === 4) bruit(t, 0.12, 0.25, 1500);
      if (T.bat > 1 && i % 2 === 1) bruit(t, 0.03, 0.08, 7000);
      else if (i % 4 === 2) bruit(t, 0.03, 0.08, 7000);
    }
    pas++;
  }
  function boucle() {
    if (!theme || !ac) return;
    sortie.gain.setTargetAtTime(COA.muted ? 0 : COA.R_MUSIQUE.VOLUME * (COA.volMusique ? COA.volMusique() : 1), ac.currentTime, 0.1);
    const dc = 60 / theme.bpm / 4;
    if (tProchain < ac.currentTime) tProchain = ac.currentTime + 0.05;
    while (tProchain < ac.currentTime + 0.25) { jouerPas(tProchain); tProchain += dc; }
  }

  COA.musique = {
    // id = monde ('foret', 'iles'…) ou 'boss' ; monde sert à varier le thème de boss d'un monde à l'autre
    jouer(id, monde) {
      const k = id + '/' + (monde || ''); if (k === cle) return;
      attente = [id, monde];
      const A = COA.audio && COA.audio(); if (!A) return;
      ac = A.ac;
      if (!sortie) { sortie = ac.createGain(); sortie.gain.value = 0; sortie.connect(A.racine || A.master); }
      cle = k; theme = Object.assign({}, THEMES[id] || THEMES.foret);
      if (id === 'boss' && monde && THEMES[monde]) { theme.r = THEMES[monde].r - 12; theme.mel = THEMES[monde].mel; }
      partition = composer(theme, id === 'boss' ? monde : ''); pas = 0; tProchain = 0;
      clearInterval(minuteur); minuteur = setInterval(boucle, 60);
    },
    demarrer() { if (attente && !theme) this.jouer(attente[0], attente[1]); },
    arreter() { theme = null; cle = null; clearInterval(minuteur); }
  };
})();
