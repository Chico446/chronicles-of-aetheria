/* =====================================================================
   CARTE DU MONDE : Kaïren marche d'un niveau à l'autre
   Un grand panorama vu de côté : un tronçon par monde (son ciel, son fond,
   ses tuiles), un portail par niveau, une tour par boss. Toucher un niveau
   ouvert : Kaïren y marche en passant par les étapes ; toucher le niveau où
   il se trouve (ou Entrée / ↑) : on joue. ← → au clavier. Glisser = regarder.
   Les mondes pas encore ouverts sont dans la brume.
   Réglages : COA.R_CARTE.
   ===================================================================== */
(function () {
  const R = COA.R_CARTE = {
    H: 215,            // hauteur logique de la carte (px) : tout est mis à l'échelle de l'écran
    SEG: 250,          // largeur d'un monde
    MARGE: 60,         // marge avant le 1er monde et après le dernier
    X_NIVEAU: 80,      // position du portail du niveau dans son monde
    X_BOSS: 185,       // position de la tour du boss
    SOL: 138,          // hauteur moyenne du sol
    VITESSE: 120,      // vitesse de marche de Kaïren (px logiques / s)
    KAIRO: 0.62        // taille de Kaïren sur la carte (1 = taille en jeu)
  };
  const T = 16;        // une tuile du jeu (32 px) dessinée à moitié
  const $ = id => document.getElementById(id);
  const ui = () => COA.ui;

  let C = null, cv = null, ctx = null, fond = null, devant = null, sig = '';
  let L = [], nds = [], W = 0;
  let kx = 0, kDest = 0, kDir = 1, kMarche = 0, kK = -1, t = 0, cam = 0, camLibre = null, actif = false, last = 0;
  const imgs = {};

  // ---------- outils ----------
  const tex = k => { const j = COA.jeu; return j && j.textures.exists(k) ? j.textures.get(k).getSourceImage() : null; };
  const img = src => { if (!imgs[src]) { const i = new Image(); i.src = src; imgs[src] = i; } return imgs[src].complete && imgs[src].naturalWidth ? imgs[src] : null; };
  const hh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  // hauteur du sol (en marches de 8 px, comme des tuiles) à l'abscisse x
  const colSol = c => R.SOL + Math.round((Math.sin(c * 0.37) * 10 + Math.sin(c * 0.13 + 1) * 8) / 8) * 8;
  const sol = x => colSol(Math.floor(x / T));
  const monde = n => (COA.MONDES_PX || {})[n.monde];
  const bossDe = n => ((COA.lireNiveau(n.cle).objets || []).find(o => (COA.BOSS_INFO || {})[o.type]) || {}).type || '';

  function construireNoeuds() {
    L = COA.NIVEAUX.filter(n => window.TileMaps && TileMaps[n.cle]);
    let w = -1;
    nds = L.map(n => { if (!n.arene) w++; return { n, w, x: R.MARGE + w * R.SEG + (n.arene ? R.X_BOSS : R.X_NIVEAU), boss: n.arene ? bossDe(n) : '' }; });
    W = R.MARGE * 2 + (w + 1) * R.SEG;
    // le sol est aplani sous chaque étape
    for (const d of nds) d.y = sol(d.x);
  }
  const solK = x => { for (const d of nds) if (Math.abs(x - d.x) < T * 1.5) return d.y; return sol(x); };

  // ---------- décor fixe (dessiné une fois dans deux toiles) ----------
  function dessinerFond() {
    fond = document.createElement('canvas'); fond.width = W; fond.height = R.H;
    const g = fond.getContext('2d'); g.imageSmoothingEnabled = false;
    nds.filter(d => !d.n.arene).forEach(d => {
      const x0 = d.x - R.X_NIVEAU - (d.w === 0 ? R.MARGE : 0), x1 = d.x - R.X_NIVEAU + R.SEG + (d === nds[nds.length - 2] || d === nds[nds.length - 1] ? R.MARGE : 0);
      const M = monde(d.n), ciel = M ? M.config.ciel : ['#0e2c2a', '#3d6a5b'];
      g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, R.H); g.clip();
      const gr = g.createLinearGradient(0, 0, 0, R.H); gr.addColorStop(0, ciel[0]); gr.addColorStop(1, ciel[1]); g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, R.H);
      const couches = M ? M.fonds.map((f, i) => tex('fond-' + d.n.monde + '-' + i) || img(f)) : ['fond-collines', 'fond-sapins', 'fond-troncs'].map(tex);
      couches.forEach((im, i) => {
        if (!im) return;
        const e = R.H / im.height * 0.95, sw = (x1 - x0) / e, sx = (d.w * 211 + i * 97) % Math.max(1, im.width - sw);
        g.globalAlpha = i === couches.length - 1 ? 0.55 : 1;
        g.drawImage(im, sx, 0, sw, im.height, x0, R.H - im.height * e - 18, x1 - x0, im.height * e);
      });
      g.restore();
    });
    // fondu entre deux mondes
    for (let w = 1; w < 11; w++) {
      const x = R.MARGE + w * R.SEG, gr = g.createLinearGradient(x - 14, 0, x + 14, 0);
      gr.addColorStop(0, 'rgba(4,12,18,0)'); gr.addColorStop(0.5, 'rgba(4,12,18,.45)'); gr.addColorStop(1, 'rgba(4,12,18,0)');
      g.fillStyle = gr; g.fillRect(x - 14, 0, 28, R.H);
    }
  }
  function dessinerDevant() {
    devant = document.createElement('canvas'); devant.width = W; devant.height = R.H;
    const g = devant.getContext('2d'); g.imageSmoothingEnabled = false;
    const tuile = (im, i, x, y) => im && g.drawImage(im, (i % 8) * 32, (i / 8 | 0) * 32, 32, 32, x, y, T, T);
    for (let c = 0; c * T < W; c++) {
      const x = c * T, d = nds.filter(d => !d.n.arene).reduce((a, b) => (Math.abs(b.x - x - 8) < Math.abs(a.x - x - 8) ? b : a)), M = monde(d.n);
      const w = Math.min(10, Math.max(0, Math.floor((x - R.MARGE) / R.SEG))), dn = nds.filter(e => !e.n.arene)[w] || d;
      const im = tex(monde(dn.n) ? 'tuiles-' + dn.n.monde : 'px-tuiles');
      const y = solK(x + 8);
      if (!im) { g.fillStyle = '#2b4a2e'; g.fillRect(x, y, T, R.H - y); continue; }
      tuile(im, 4 + (hh(c, 1) > .5 ? 0 : 0), x, y);
      for (let yy = y + T; yy < R.H; yy += T) tuile(im, (hh(c, yy) * 4) | 0, x, yy);
      // petites décorations posées sur le sol
      const r = hh(c * 3, 7); if (r > .72 && !nds.some(e => Math.abs(e.x - x - 8) < 26)) tuile(im, r > .9 ? 19 : r > .8 ? 20 : 18, x, y - T);
      void M;
    }
    // ombre douce en bas
    const gr = g.createLinearGradient(0, R.H - 40, 0, R.H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, R.H - 40, W, 40);
  }

  // ---------- dessin de chaque image ----------
  function etapes() {
    return nds.map((d, k) => Object.assign(d, { k, ouvert: COA.niveauOuvert(d.n.cle), fait: COA.etatNiveau(d.n.cle).fait }));
  }
  function portail(g, d, sel) {
    const x = d.x, y = d.y, M = monde(d.n), c = d.ouvert ? (M ? M.config.ciel[0] : '#4fd1ff') : '#56616b';
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 13, y - 2, 26, 3);
    // socle de pierre
    g.fillStyle = d.ouvert ? '#cfd8dc' : '#6b747b'; g.fillRect(x - 12, y - 5, 24, 5); g.fillStyle = d.ouvert ? '#8e9ba3' : '#4a5258'; g.fillRect(x - 12, y - 2, 24, 2);
    // arche
    g.fillStyle = d.ouvert ? '#e8eef0' : '#7b858c';
    g.fillRect(x - 11, y - 25, 4, 20); g.fillRect(x + 7, y - 25, 4, 20); g.fillRect(x - 9, y - 29, 18, 4); g.fillRect(x - 6, y - 31, 12, 2);
    // voile du portail (couleur du monde, ondule)
    g.globalAlpha = d.ouvert ? 0.55 + 0.25 * Math.sin(t * 3 + d.k) : 0.25; g.fillStyle = c; g.fillRect(x - 7, y - 25, 14, 20); g.globalAlpha = 1;
    if (!d.ouvert) { g.fillStyle = '#2a3036'; g.fillRect(x - 3, y - 17, 6, 5); g.strokeStyle = '#2a3036'; g.lineWidth = 1.5; g.strokeRect(x - 2, y - 21, 4, 4); }
    // drapeau : doré si fini
    g.fillStyle = '#5b3a1e'; g.fillRect(x + 10, y - 40, 1.5, 12);
    g.fillStyle = d.fait ? '#ffd36e' : d.ouvert ? '#4fd1ff' : '#4a5258'; const v = Math.sin(t * 5 + d.k) * 1.2;
    g.beginPath(); g.moveTo(x + 11.5, y - 40); g.lineTo(x + 20, y - 37 + v); g.lineTo(x + 11.5, y - 34); g.fill();
    if (sel) { g.strokeStyle = 'rgba(255,211,110,' + (0.6 + 0.4 * Math.sin(t * 6)) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 1, 17, 5, 0, 0, Math.PI * 2); g.stroke(); }
  }
  function tour(g, d, sel) {
    const x = d.x, y = d.y, D = (COA.BOSS_MONDES || {})[d.boss], c = D ? 'rgb(' + D.coul.join(',') + ')' : d.boss === 'griffon' ? '#9fd8ff' : '#ff6f9c';
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 15, y - 2, 30, 3);
    g.fillStyle = d.ouvert ? '#3b3442' : '#30343a'; g.fillRect(x - 12, y - 38, 24, 38);
    for (let i = 0; i < 4; i++) g.fillRect(x - 12 + i * 7, y - 43, 4, 5);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let r = 0; r < 6; r++) g.fillRect(x - 12 + (r % 2) * 6, y - 36 + r * 6, 9, 1);
    g.fillStyle = '#120c14'; g.fillRect(x - 5, y - 14, 10, 14); g.beginPath(); g.arc(x, y - 14, 5, Math.PI, 0); g.fill();
    // bannière : couleur du boss, dorée quand il est vaincu
    g.fillStyle = d.fait ? '#ffd36e' : d.ouvert ? c : '#555'; g.fillRect(x - 3, y - 34, 6, 12); g.beginPath(); g.moveTo(x - 3, y - 22); g.lineTo(x, y - 19); g.lineTo(x + 3, y - 22); g.fill();
    // le boss se tient devant sa tour tant qu'il n'est pas vaincu
    if (!d.fait && d.ouvert) {
      const B = (COA.BOSS_INFO || {})[d.boss], G = B && B.image && B.image(), im = G && img(G.png);
      if (im) { const e = Math.min(34 / G.h, 30 / G.l), bob = Math.sin(t * 2 + d.k) * 1; g.drawImage(im, G.i * G.l, 0, G.l, G.h, x + 6, y - G.h * e + bob, G.l * e, G.h * e); }
    }
    if (sel) { g.strokeStyle = 'rgba(255,211,110,' + (0.6 + 0.4 * Math.sin(t * 6)) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 1, 20, 5, 0, 0, Math.PI * 2); g.stroke(); }
  }
  function chemin(g, E) {
    for (let k = 0; k + 1 < E.length; k++) {
      const a = E[k], b = E[k + 1], ok = b.ouvert;
      for (let x = a.x + 16; x < b.x - 14; x += 9) {
        const y = solK(x) - 1;
        g.fillStyle = ok ? 'rgba(255,236,180,.9)' : 'rgba(150,160,170,.35)'; g.fillRect(x - 1.5, y - 1.5, 3, 2);
      }
    }
  }
  function kairo(g) {
    const S = COA.KAIRO_SPRITES, I = COA.TENUES_IMG[(COA.tenueActive ? COA.tenueActive() : { id: 'rouge' }).id], im = (I && I.img) || (S && img(S.png));
    if (!im || !S) return;
    const f = kMarche ? S.course[Math.floor(t * 10) % 4] : S.repos[Math.floor(t * 2) % 2], e = R.KAIRO, y = solK(kx);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(kx, y - 0.5, 8, 2, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(kx, y - S.piedY * e); if (kDir < 0) g.scale(-1, 1);
    g.drawImage(im, f * S.taille, COA.sansCloche && COA.sansCloche() && S.sansCloche ? S.taille : 0, S.taille, S.taille, -S.taille * e / 2, 0, S.taille * e, S.taille * e); g.restore();
  }

  function image(now) {
    if (!actif) return;
    requestAnimationFrame(image);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    if (!cv.isConnected || $('sSelect').classList.contains('hide')) { actif = false; return; }
    const E = etapes();
    // marche
    if (Math.abs(kDest - kx) > 0.5) { kDir = Math.sign(kDest - kx); kx += kDir * Math.min(Math.abs(kDest - kx), R.VITESSE * dt); kMarche = 1; if (Math.abs(kDest - kx) <= 0.5) { kx = kDest; kMarche = 0; } }
    else kMarche = 0;
    // caméra : suit Kaïren (ou le doigt qui fait glisser la carte)
    const ech = echelle(), vue = cv.width / ech;
    const but = camLibre !== null ? camLibre : kx - vue / 2;
    cam += (Math.max(0, Math.min(W - vue, but)) - cam) * Math.min(1, dt * (camLibre !== null ? 20 : 4));
    if (W < vue) cam = (W - vue) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#040c12'; ctx.fillRect(0, 0, cv.width, cv.height);
    const fx = cam, oy = (cv.height - R.H * ech) / 2;
    ctx.drawImage(fond, fx, 0, vue, R.H, 0, oy, cv.width, R.H * ech);
    ctx.drawImage(devant, fx, 0, vue, R.H, 0, oy, cv.width, R.H * ech);
    if (oy > 1) { // portrait : on prolonge le ciel vers le haut et la terre vers le bas
      ctx.drawImage(fond, fx, 0, vue, 1, 0, 0, cv.width, oy + 1);
      for (let y = oy + R.H * ech - 1; y < cv.height; y += 32 * ech) ctx.drawImage(devant, fx, R.H - 43, vue, 32, 0, y, cv.width, 32 * ech);
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, oy + R.H * ech - 1, cv.width, oy + 1);
    }
    ctx.setTransform(ech, 0, 0, ech, -fx * ech, oy);
    chemin(ctx, E);
    E.forEach(d => (d.n.arene ? tour : portail)(ctx, d, d.k === ui()._sel));
    // brume sur les mondes pas encore ouverts
    const pf = E.find(d => !d.ouvert);
    if (pf) { const x = pf.x - 30, gr = ctx.createLinearGradient(x, 0, x + 60, 0); gr.addColorStop(0, 'rgba(6,14,20,0)'); gr.addColorStop(1, 'rgba(6,14,20,.6)'); ctx.fillStyle = gr; ctx.fillRect(x, 0, W - x, R.H); }
    kairo(ctx);
    // noms des mondes et numéros (texte net, à la résolution de l'écran)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center';
    const px = x => (x - fx) * ech;
    E.forEach(d => {
      if (px(d.x) < -80 || px(d.x) > cv.width + 80) return;
      const fs = Math.round(9 * ech);
      if (!d.n.arene) {
        ctx.font = '700 ' + fs + 'px Exo 2, system-ui, sans-serif';
        const titre = d.n.n + ' · ' + d.n.nom.replace(/^(Le |La |Les |L')/, '');
        ctx.fillStyle = 'rgba(2,8,12,.55)'; const tw = ctx.measureText(titre).width + fs;
        const yt = (d.y - 62) * ech + oy;
        ctx.fillRect(px(d.x) - tw / 2, yt, tw, fs * 1.6);
        ctx.fillStyle = d.ouvert ? '#e6f6ff' : '#7f8b93'; ctx.fillText(titre, px(d.x), yt + fs * 1.15);
      }
    });
  }

  // ---------- interactions ----------
  function allerA(k) {
    const d = nds[k]; if (!d || !COA.niveauOuvert(d.n.cle)) return false;
    camLibre = null; kDest = d.x; kK = k;
    if (ui()._sel !== k) { ui()._sel = k; ui().carteMonde(); }
    return true;
  }
  function jouerIci() { const b = $('carteInfo') && $('carteInfo').querySelector('button[data-niv]'); if (b && !b.disabled) b.click(); }
  function brancher() {
    let dx = null, x0 = 0, glisse = false, cam0 = 0;
    const versMonde = e => { const r = cv.getBoundingClientRect(), ech = echelle(); return cam + (e.clientX - r.left) * (cv.width / r.width) / ech; };
    cv.addEventListener('pointerdown', e => { dx = e.clientX; x0 = e.clientX; cam0 = cam; glisse = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (dx === null) return;
      if (Math.abs(e.clientX - x0) > 8) glisse = true;
      if (glisse) { const r = cv.getBoundingClientRect(), ech = echelle(); camLibre = cam0 - (e.clientX - x0) * (cv.width / r.width) / ech; }
    });
    cv.addEventListener('pointerup', e => {
      const etait = glisse; dx = null; if (etait) return;
      COA.audioOn && COA.audioOn();
      const x = versMonde(e); let best = -1, bd = 30;
      nds.forEach((d, k) => { const dd = Math.abs(d.x - x); if (dd < bd) { bd = dd; best = k; } });
      if (best < 0) return;
      if (best === ui()._sel && Math.abs(kx - nds[best].x) < 1) return jouerIci();
      if (!allerA(best)) ui().toast('Termine le niveau précédent pour l\'ouvrir');
    });
    addEventListener('keydown', e => {
      if ($('sSelect').classList.contains('hide')) return;
      const k = e.key, s = ui()._sel;
      if (k === 'ArrowRight' || k === 'ArrowLeft') { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); allerA(s + (k === 'ArrowRight' ? 1 : -1)); e.preventDefault(); }
      else if ((k === 'Enter' || k === 'ArrowUp' || k === ' ') && Math.abs(kx - kDest) < 1 && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { jouerIci(); e.preventDefault(); }
    });
    addEventListener('resize', taille);
  }
  // échelle : la carte remplit la hauteur, sauf en portrait (on garde ~380 px de large visibles)
  function echelle() { return Math.min(cv.height / R.H, cv.width / 380); }
  function taille() {
    if (!cv) return;
    const r = C.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
  }

  // ---------- branchement sur l'écran de sélection ----------
  const carte0 = COA.ui.carteMonde;
  COA.ui.carteMonde = function () {
    carte0.apply(this, arguments);
    C = $('carte'); if (!C) return;
    C.classList.add('monde2');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'cm'; ctx = cv.getContext('2d'); brancher(); }
    if (!nds.length) construireNoeuds();
    const s = COA.NIVEAUX.length + ':' + Object.keys((COA.jeu && COA.jeu.textures.list) || {}).length;
    if (!fond || s !== sig) { sig = s; construireNoeuds(); dessinerFond(); dessinerDevant(); }
    if (cv.parentNode !== C) C.appendChild(cv);
    taille();
    if (!actif) {
      // à l'ouverture : Kaïren part du dernier niveau joué et marche vers l'étape choisie
      const j = COA.jeu, dep = j && j.niv ? nds.findIndex(d => d.n.cle === j.niv.cle) : -1;
      // (seulement le chemin depuis l'étape d'avant : pas une longue marche à chaque ouverture)
      const sel = ui()._sel, k0 = dep >= sel - 2 && dep <= sel ? Math.max(dep, sel - 1) : sel;
      kx = nds[k0] ? nds[k0].x : 0; kDest = nds[ui()._sel] ? nds[ui()._sel].x : kx; kK = ui()._sel; camLibre = null;
      const ech = (echelle()) || 1; cam = kx - cv.width / ech / 2;
      actif = true; last = 0; requestAnimationFrame(image);
    } else kDest = nds[ui()._sel] ? nds[ui()._sel].x : kDest;
  };
  COA.carteMondeEtat = () => ({ kx, kDest, sel: ui()._sel, marche: !!kMarche, nds: nds.map(d => ({ cle: d.n.cle, x: d.x })) });
})();
