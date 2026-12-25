/* =====================================================================
   PASSAGES SIGNATURE : un moment fort par monde (zone Tiled « signature »).
   genre (propriété Tiled) :
   - poursuite : un danger arrive par la gauche (ronce géante, Ver de Cristal, avalanche, brume)
   - montee    : un puits se remplit par le fond (sable, eau, lave) : grimper jusqu'à la sortie
   - tempete   : rafales qui repoussent Kaïren + foudre annoncée au sol
   - obscur    : il fait noir ; les lumières (objets « lumiere ») éclairent une fois touchées
   - chrono    : compte à rebours pour traverser
   Réussir un passage la 1re fois : SIG_PRIME éclats.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, C = COA.C, clamp = COA.clamp, T = 32, $ = id => document.getElementById(id);
  const SIG = COA.R.SIG = {
    PRIME: 25,
    POURSUITE_RECUL: 150,      // après un coup, le danger recule de tant de px derrière Kaïren
    MONTEE_ATTENTE: 1.0,       // délai avant que le puits se remplisse (s)
    VENT: -0.7,                // force des rafales (en « courants »)
    RAFALE: [2.6, 0.8, 1.6],   // calme, annonce, rafale (s)
    FOUDRE: [1.5, 0.9],        // intervalle entre deux éclairs, temps d'annonce (s)
    LUMIERE_KAIRO: 80, LUMIERE: 150
  };
  // Couleurs et noms selon le monde
  const LOOK = {
    foret: { c: [150, 40, 100], c2: [255, 90, 140], yeux: false, motif: 'ronce' },
    mines: { c: [120, 60, 110], c2: [255, 130, 190], yeux: true, motif: 'ver' },
    givre: { c: [215, 230, 245], c2: [255, 255, 255], yeux: false, motif: 'neige' },
    necropole: { c: [40, 90, 80], c2: [140, 240, 200], yeux: true, motif: 'brume' },
    temple: { c: [210, 170, 90], c2: [255, 225, 140] },
    cite: { c: [40, 110, 190], c2: [140, 210, 255] },
    volcan: { c: [230, 80, 20], c2: [255, 200, 80] },
    marais: { nuit: [8, 22, 14] }, lueurs: { nuit: [4, 6, 18] },
    breche_soir: { c: [40, 92, 122], c2: [190, 232, 240] }, breche: { c: [46, 113, 134], c2: [190, 232, 240] }   // la marée (chapitre 2)
    , entrepot: { c: [230, 80, 20], c2: [255, 200, 80] }   // l'incendie de l'entrepôt (chapitre 3)
    , phare_inverse: { c: [40, 90, 120], c2: [170, 220, 240] }   // l'eau du plafond qui se déverse (chapitre 4)
    , pierre_basse: { c: [20, 26, 36], c2: [120, 130, 150] }   // l'eau noire autour de la tour de treuil (chapitre 5)
  };
  const look = sc => LOOK[sc.monde] || LOOK.foret;

  // Petit son synthétisé (tic du chrono, grondement)
  function bip(f, d, type, vol) {
    const A = COA.audio && COA.audio(); if (!A || COA.muted) return;
    const o = A.ac.createOscillator(), g = A.ac.createGain(), t = A.ac.currentTime;
    o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + d + 0.02);
  }

  /* ---------- Création (à chaque début de niveau) ---------- */
  const creerMeca0 = P.creerMecaniques;
  P.creerMecaniques = function () {
    if (creerMeca0) creerMeca0.call(this);
    this.creerSignatures();
  };
  P.creerSignatures = function () {
    if (!this.gSig) this.gSig = this.add.graphics().setDepth(COA.PROF.FAUX_MUR + 0.5);
    const prop = COA.prop;
    this.sigs = this.niv.objets.filter(o => o.type === 'signature').map(o => ({
      genre: prop(o.o, 'genre', 'poursuite'), nom: prop(o.o, 'nom', 'Passage'), x0: o.x, y0: o.y, x1: o.x + (o.o.width || 0), y1: o.y + (o.o.height || 0),
      vitesse: prop(o.o, 'vitesse', 160), haut: prop(o.o, 'haut', 0) * T, duree: prop(o.o, 'duree', 24), etat: 'attente'
    }));
    this.lumieres = this.niv.objets.filter(o => o.type === 'lumiere').map(o => ({ x: o.x, y: o.y, on: false }));
    this.sigVent = 0; this.nuitA = 0; majHUD(null);
  };
  function reinit(s) {
    s.etat = 'attente'; s.t = 0; s.mur = null; s.niveau = null; s.foudre = null; s.reste = s.duree + (COA.aCapacite && COA.aCapacite('sablier') ? COA.R.CAPA.SABLIER : 0); s.tic = -1;
  }
  // Retour au point de sauvegarde : les passages en cours recommencent
  const spawn0 = P.spawnPlayer;
  P.spawnPlayer = function () {
    spawn0.call(this);
    for (const s of this.sigs || []) if (s.etat === 'actif') { reinit(s); if (s.genre === 'obscur') for (const l of this.lumieres) if (l.x > s.x0 && l.x < s.x1) l.on = false; }
    this.sigVent = 0; majHUD(null);
  };
  // Rafales : s'ajoutent aux courants
  const zones0 = P.zonesKairo;
  P.zonesKairo = function (k) { const r = zones0 ? zones0.call(this, k) : { fx: 0, fy: 0 }; if (this.sigVent) r.fx += this.sigVent; return r; };

  function majHUD(txt, alerte) {
    const e = $('sig'); if (!e) return;
    if (!txt) { e.classList.add('hide'); return; }
    e.classList.remove('hide'); if (e.textContent !== txt) e.textContent = txt; e.classList.toggle('alerte', !!alerte);
  }

  /* ---------- Logique ---------- */
  const updMeca0 = P.updMecaniques;
  P.updMecaniques = function (dt) {
    if (updMeca0) updMeca0.call(this, dt);
    this.updSignatures(dt);
  };
  P.updSignatures = function (dt) {
    const k = this.pl; if (!k || !this.sigs) return;
    const kx = k.x + k.w / 2, ky = k.y + k.h / 2;
    let hud = null, alerte = false, nuit = false; this.sigVent = 0;
    for (const s of this.sigs) {
      if (s.etat === 'fini') continue;
      if (s.etat === 'attente') {
        const entre = s.genre === 'montee' ? kx > s.x0 && kx < s.x1 && k.y > s.haut + T : kx > s.x0 + 30 && kx < s.x1;
        if (!entre || k.dead) continue;
        reinit(s); s.etat = 'actif'; COA.ui.toast(s.nom + ' !', true); bip(110, 0.5, 'sawtooth', 0.1);
        if (s.genre === 'poursuite') s.mur = { x: s.x0 - 240, pause: 0 };
        if (s.genre === 'montee') s.niveau = s.y1 + 40;
      }
      // actif
      s.t += dt;
      if (kx > s.x1 + (s.genre === 'montee' ? 40 : 0)) { this.reussirSignature(s); continue; }
      if (s.genre === 'montee' && kx < s.x0 - 20) { reinit(s); continue; }   // ressorti par la gauche : le puits se vide
      if (s.genre === 'poursuite') {
        const m = s.mur; if (m.pause > 0) m.pause -= dt; else m.x += s.vitesse * dt;
        if (m.x > k.x && !k.dead) {
          if (k.inv <= 0 && k.dashT <= 0) { this.causeCoup = s.nom; this.hurt(k, m.x - 40, -360); }
          m.x = k.x - SIG.POURSUITE_RECUL; m.pause = 0.6;
        }
        hud = s.nom + ' · ' + Math.max(0, Math.round((s.x1 - kx) / T)) + ' m';
        if (Math.random() < 0.5) this.part({ x: m.x + Math.random() * 10, y: this.cam.y + Math.random() * this.H, vx: 60 + Math.random() * 80, vy: (Math.random() - 0.5) * 60, life: 0.5, s: 2.5, c: look(this).c2, glow: true });
      } else if (s.genre === 'montee') {
        if (s.t > SIG.MONTEE_ATTENTE) s.niveau = Math.max(s.haut + 22, s.niveau - s.vitesse * dt);
        if (k.y + k.h > s.niveau + 4 && kx > s.x0 - 4 && kx < s.x1 + 4 && !k.dead) {
          if (k.inv <= 0 && k.dashT <= 0) { this.causeCoup = s.nom; this.hurt(k, kx, -650); }
          else { k.vy = -560; this.kZone.body.setVelocity(k.vx, k.vy); }
        }
        hud = s.nom + ' · grimpe !'; alerte = k.y + k.h > s.niveau - 70;
      } else if (s.genre === 'tempete') {
        const [c1, c2, c3] = SIG.RAFALE, cy = s.t % (c1 + c2 + c3);
        if (cy > c1 && cy <= c1 + c2) { hud = '💨 Rafale !'; alerte = true; if (Math.random() < 0.6) this.part({ x: this.cam.x + this.W + 10, y: this.cam.y + Math.random() * this.H, vx: -500, life: 1, s: 2, c: [235, 245, 255], glow: false, dr: 1 }); }
        else if (cy > c1 + c2) { this.sigVent = SIG.VENT; hud = '💨 Accroche-toi !'; alerte = true; for (let i = 0; i < 2; i++) this.part({ x: this.cam.x + this.W + 10, y: this.cam.y + Math.random() * this.H, vx: -700, life: 1, s: 2, c: [235, 245, 255], glow: false, dr: 1 }); }
        else hud = s.nom;
        // foudre annoncée au sol, devant Kaïren
        const [iv, an] = SIG.FOUDRE;
        if (!s.foudre && s.t > 1) { const x = clamp(kx + k.face * (60 + Math.random() * 140), s.x0 + 20, s.x1 - 20); s.foudre = { x, t: 0, sol: this.solSous(x, k.y) }; }
        if (s.foudre) {
          const f = s.foudre; f.t += dt;
          if (f.t >= an && !f.frappe) {
            f.frappe = true; COA.SFX.choc(); this.shake(4); this.burst(f.x, f.sol, 20, [255, 240, 150], 200);
            if (Math.abs(kx - f.x) < 22 && !k.dead && k.dashT <= 0) { this.causeCoup = 'Foudre'; this.hurt(k, f.x, -380); }
          }
          if (f.t > an + 0.25) s.foudre = f.t > iv ? null : f;
          if (f.t > iv) s.foudre = null;
        }
      } else if (s.genre === 'obscur') {
        nuit = true; hud = s.nom + ' · ' + this.lumieres.filter(l => l.on && l.x > s.x0 && l.x < s.x1).length + '/' + this.lumieres.filter(l => l.x > s.x0 && l.x < s.x1).length + ' lumières';
        for (const l of this.lumieres) if (!l.on && Math.hypot(kx - l.x, ky - (l.y - 16)) < 34) { l.on = true; bip(880, 0.25, 'triangle', 0.08); this.burst(l.x, l.y - 18, 20, look(this).lum || [140, 255, 210], 160); }
      } else if (s.genre === 'chrono') {
        s.reste -= dt; const n = Math.ceil(s.reste);
        if (n !== s.tic) { s.tic = n; if (n <= 5 && n > 0) bip(n <= 2 ? 1320 : 990, 0.08, 'square', 0.07); }
        hud = '⏱ ' + Math.max(0, n) + ' s · ' + s.nom; alerte = s.reste < 6;
        if (s.reste <= 0 && !k.dead) {
          this.causeCoup = s.nom; COA.ui.toast('Trop tard ! Les rouages te ramènent en arrière'); const hp = k.hp - 1;
          if (hp <= 0) { k.inv = 0; this.hurt(k, kx); } else { this.spawnPlayer(); this.pl.hp = hp; this.pl.inv = 1.2; COA.ui.majHUD(); COA.SFX.hurt(); }
          return;
        }
      }
    }
    this.nuitCible = nuit ? 1 : 0;
    majHUD(hud, alerte);
  };
  // Hauteur du sol sous une position (pour la foudre)
  P.solSous = function (x, y) {
    const at = this.niv.at, tx = Math.floor(x / T);
    for (let ty = Math.max(0, Math.floor(y / T)); ty < this.niv.ROWS; ty++) if (at(tx, ty) === 1 || at(tx, ty) === 2) return ty * T;
    return y + 40;
  };
  P.reussirSignature = function (s) {
    s.etat = 'fini'; this.sigVent = 0; majHUD(null);
    const PG = COA.PG, cle = this.niv.cle; PG.signatures = PG.signatures || [];
    if (s.genre === 'poursuite' && s.mur) this.burst(s.mur.x, this.pl.y, 50, look(this).c2, 300);
    if (!PG.signatures.includes(cle)) { PG.signatures.push(cle); this.run.cr += SIG.PRIME; COA.sauver(); COA.ui.toast('Passage réussi : ' + s.nom + ' ! +' + SIG.PRIME + ' éclats', true); COA.ui.majHUD(); }
    else COA.ui.toast('Passage réussi : ' + s.nom + ' !', true);
    COA.SFX.secret();
  };

  /* ---------- Dessin ---------- */
  const dessMeca0 = P.dessinerMecaniques;
  P.dessinerMecaniques = function (Hl, ox, oy) {
    if (dessMeca0) dessMeca0.call(this, Hl, ox, oy);
    this.dessinerSignatures(Hl, ox, oy);
  };
  P.dessinerSignatures = function (Hl, ox, oy) {
    const g = this.gSig; if (!g) return; g.clear();
    const W = this.W, H = this.H, tm = this.tm, L = look(this), D = COA.PROF;
    // lumières (objets)
    for (const l of this.lumieres || []) {
      if (l.x < ox - 40 || l.x > ox + W + 40) continue;
      const a = l.on ? 1 : 0.35 + 0.15 * Math.sin(tm * 3 + l.x);
      g.fillStyle(0x3a2a40, 1); g.fillRect(l.x - 2, l.y - 14, 4, 14);
      g.fillStyle(l.on ? 0xb8ffe8 : 0x4f8a7c, 1); g.fillEllipse(l.x, l.y - 17, 18, 10);
      g.fillStyle(0xffffff, l.on ? 0.9 : 0.3); g.fillRect(l.x - 3, l.y - 19, 2, 2); g.fillRect(l.x + 3, l.y - 18, 2, 2);
      Hl.ajoute(l.x, l.y - 18, l.on ? 60 : 18, [140, 255, 210], a * 0.7, D.OBJETS_HALO);
    }
    for (const s of this.sigs || []) {
      if (s.etat !== 'actif') continue;
      if (s.genre === 'poursuite' && s.mur) {
        const m = s.mur, c = COA.rgb(L.c), c2 = COA.rgb(L.c2), top = oy - 10, bas = oy + H + 10;
        g.fillStyle(c, 0.92); g.fillRect(m.x - 600, top, 600, bas - top);
        // bord avant en dents qui bougent
        for (let y = top; y < bas; y += 18) {
          const d = 14 + Math.sin(tm * 9 + y * 0.13) * 8;
          g.fillTriangle(m.x, y, m.x + d, y + 9, m.x, y + 18);
        }
        g.fillStyle(c2, 0.8); for (let y = top; y < bas; y += 36) g.fillRect(m.x - 30 + Math.sin(tm * 4 + y) * 6, y + 10, 8, 4);
        if (L.yeux) { const ey = this.pl.y + 4; g.fillStyle(0xffffff, 1); g.fillCircle(m.x - 30, ey, 7); g.fillCircle(m.x - 30, ey + 22, 7); g.fillStyle(0xff2050, 1); g.fillCircle(m.x - 27, ey, 3.5); g.fillCircle(m.x - 27, ey + 22, 3.5); }
        Hl.ajoute(m.x, this.pl.y, 120, L.c2, 0.25, D.OBJETS_HALO);
      } else if (s.genre === 'montee' && s.niveau !== null) {
        const c = COA.rgb(L.c || [70, 150, 230]), c2 = COA.rgb(L.c2 || [140, 210, 255]), y = s.niveau;
        g.fillStyle(c, this.monde === 'cite' ? 0.72 : 0.95); g.fillRect(s.x0 - 2, y, s.x1 - s.x0 + 4, s.y1 + 80 - y);
        g.fillStyle(c2, 0.9);
        for (let x = s.x0; x < s.x1; x += 8) g.fillRect(x, y - 2 + Math.sin(tm * 5 + x * 0.2) * 2, 8, 3);
        if (this.monde === 'volcan') for (let i = 0; i < 4; i++) Hl.ajoute(s.x0 + (i + 0.5) * (s.x1 - s.x0) / 4, y, 60, L.c2, 0.35, D.OBJETS_HALO);
        if (Math.random() < 0.3) this.part({ x: s.x0 + Math.random() * (s.x1 - s.x0), y, vy: -40 - Math.random() * 60, life: 0.6, s: 2, c: L.c2, glow: this.monde === 'volcan' });
      } else if (s.genre === 'tempete' && s.foudre) {
        const f = s.foudre;
        if (!f.frappe) { const a = 0.3 + 0.5 * (Math.sin(tm * 30) > 0); g.fillStyle(0xfff08a, a); g.fillRect(f.x - 22, f.sol - 4, 44, 4); g.lineStyle(1, 0xfff08a, a * 0.6); g.strokeRect(f.x - 22, oy, 44, f.sol - oy); }
        else if (f.t < SIG.FOUDRE[1] + 0.2) COA.eclair(this.pFx, f.x, oy, f.x, f.sol, 7, 10, '#fff6c0', 3, 1);
      }
    }
    // Obscurité : calque HTML par-dessus le jeu
    this.nuitA = approche(this.nuitA || 0, this.nuitCible || 0, 0.04);
    dessinerNuit(this);
  };
  const approche = (a, b, p) => Math.abs(b - a) < p ? b : a + Math.sign(b - a) * p;

  let cv = null, cx = null;
  function dessinerNuit(sc) {
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'nuit'; $('stage').appendChild(cv); cx = cv.getContext('2d'); }
    const a = sc.nuitA || 0, st = $('stage');
    if (a <= 0 || !['play', 'pause', 'dying'].includes(sc.etat)) { if (cv.style.display !== 'none') cv.style.display = 'none'; return; }
    cv.style.display = '';
    const dpr = Math.min(2, devicePixelRatio || 1), w = st.clientWidth, h = st.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const e = cv.width / sc.W, col = (LOOK[sc.monde] || {}).nuit || [4, 6, 14];
    cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cv.width, cv.height);
    cx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.94 * a})`; cx.fillRect(0, 0, cv.width, cv.height);
    cx.globalCompositeOperation = 'destination-out';
    const trou = (x, y, r) => {
      const X = (x - sc.cam.x) * e, Y = (y - sc.cam.y) * e, R = r * e; if (X < -R || X > cv.width + R) return;
      const gr = cx.createRadialGradient(X, Y, R * 0.25, X, Y, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = gr; cx.fillRect(X - R, Y - R, 2 * R, 2 * R);
    };
    const k = sc.pl; trou(k.x + k.w / 2, k.y + k.h / 2, SIG.LUMIERE_KAIRO * (COA.aCapacite && COA.aCapacite('lueur') ? COA.R.CAPA.LUEUR : 1));
    for (const l of sc.lumieres) trou(l.x, l.y - 18, l.on ? SIG.LUMIERE : 26);
    for (const r of sc.runes || []) if (!r.got) trou(r.x, r.y, 14);
    for (const l of sc.lumiTemp || []) trou(l.x, l.y, l.r);
  }
})();
