/* =====================================================================
   LE MANGEUR DE NOMS (chapitre 7, S1E07 « L'Île sans ombre »)
   Combat choisi par okba le 25/12 : « Rendre les souvenirs ».
   Comme dans le script, on ne le bat pas par la force : on vide son garde-manger.
   - Des BULLES DE SOUVENIRS flottent dans l'arène (3, 4 puis 5 selon la phase).
     Kaïren les touche : elles s'envolent vers les maisons.
     Le Mangeur les chasse : s'il en attrape une, elle réapparaît ailleurs un peu plus tard.
   - Quand toutes les bulles de la vague sont rendues, il est PERDU (épuisé) :
     sa lueur brille, c'est le moment de le frapper (l'Onde de choc compte double).
   - Entre deux vagues, il lance des FILETS (qui ralentissent Kaïren) et balaie le sol de ses bras.
   Les chiffres se règlent dans COA.R.MANGEUR ci-dessous. Se branche sur le moteur commun (boss-mondes.js).
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, clamp = COA.clamp, ov = COA.ov;
  const M = COA.R.MANGEUR = {
    BULLES: [3, 4, 5],          // bulles par vague, selon la phase
    CHASSE: [55, 70, 90],       // vitesse du Mangeur quand il chasse une bulle (px/s)
    DUREE_CHASSE: 14,           // s : passé ce délai, il lance des filets et la chasse reprend plus tard
    RETOUR_MANGEE: 1.6,         // s avant qu'une bulle mangée réapparaisse ailleurs
    RALENTI_FILET: 1.4,         // s de ralenti quand un filet touche Kaïren
    EPUISE: 3.4                 // s pendant lesquelles il est perdu, garde-manger vide
  };

  COA.BOSS_MONDES.mangeur_noms = {
    nom: 'Le Mangeur de noms', pv: 30, w: 56, h: 104, coul: [90, 170, 235], proj: 'filet', sbire: null, chute: false,
    cycles: [['souvenirs', 'tir'], ['souvenirs', 'balayage', 'tir'], ['souvenirs', 'tir', 'balayage', 'tir']],
    vuln: { souvenirs: M.EPUISE }, phases: ['Il renifle plus vite…', 'Le Mangeur de noms a faim !'],
    conseils: ['Des <b>bulles de souvenirs</b> flottent dans l\'arène : touche-les pour les renvoyer chez leurs propriétaires.',
      'Le Mangeur les <b>chasse</b> : rends-les avant lui. Il lance aussi des <b>filets</b> qui te ralentissent.',
      'Quand il n\'y a plus rien à manger, il est <b>perdu</b> : sa lueur brille, frappe-le (l\'Onde de choc compte double) !'],
    astuce: 'Il est fait de filets : vide son garde-manger, rends d\'abord les souvenirs'
  };
  COA.BOSS_INFO = COA.BOSS_INFO || {};
  COA.BOSS_INFO.mangeur_noms = {
    nom: 'Le Mangeur de noms', conseils: COA.BOSS_MONDES.mangeur_noms.conseils,
    image: () => { const G = COA.defSpriteEnnemi && COA.defSpriteEnnemi('mangeur_noms'); return G && { png: G.png, l: G.taille || 128, h: G.taille || 128, n: 6, i: 2 }; }
  };

  const estLui = sc => sc.boss && sc.boss.kind === 'mangeur_noms';
  const astuce = (sc, cle, txt) => { sc.astucesMN = sc.astucesMN || {}; if (!sc.astucesMN[cle]) { sc.astucesMN[cle] = true; COA.ui.toast(txt, true); } };

  // Une place libre pour une bulle : au-dessus du sol de l'arène, à portée d'un saut, loin du Mangeur
  P.placeBulle = function (b) {
    for (let essai = 0; essai < 20; essai++) {
      const x = b.minX + 50 + Math.random() * (b.maxX - b.minX - 100), y = b.sol - 36 - Math.random() * 90;
      if (Math.abs(x - (b.x + b.w / 2)) > 90 || essai > 15) return { x, y };
    }
    return { x: (b.minX + b.maxX) / 2, y: b.sol - 60 };
  };
  P.vagueBulles = function (b) {
    const L = this.bulles = (this.bulles || []).filter(u => u.etat !== 'rendue');
    const n = M.BULLES[b.phase - 1] - L.length;
    for (let i = 0; i < n; i++) { const p = this.placeBulle(b); L.push({ x: p.x, y: p.y, y0: p.y, t: Math.random() * 6, etat: 'ici', attente: 0 }); }
  };

  const creer0 = P.creerBossMonde;
  P.creerBossMonde = function (o) {
    creer0.call(this, o);
    (this.sprBulles || []).forEach(s => s && s.destroy && s.destroy()); this.sprBulles = [];
    this.bulles = [];
  };

  const lancer0 = P.lancerAttaque;
  P.lancerAttaque = function (b) {
    if (estLui(this) && b.att === 'souvenirs') {
      this.vagueBulles(b); b.st = 'souvenirs'; b.stT = M.DUREE_CHASSE;
      astuce(this, 'bulles', 'Rends les souvenirs avant qu\'il les mange : touche les bulles !');
      COA.SFX.grognement(); return;
    }
    return lancer0.call(this, b);
  };

  const upd0 = P.updBossMonde;
  P.updBossMonde = function (dt) {
    upd0.call(this, dt);
    if (!estLui(this)) return;
    const b = this.boss, k = this.pl, L = this.bulles || [];
    if (b.st === 'vaincu') { L.forEach(u => { if (u.etat !== 'rendue') { u.etat = 'envol'; } }); }
    // bulles : flottent, s'envolent quand Kaïren les touche, réapparaissent après avoir été mangées
    for (const u of L) {
      u.t += dt;
      if (u.etat === 'ici') {
        u.y = u.y0 + Math.sin(u.t * 2.2) * 5;
        if (!k.dead && ov({ x: k.x, y: k.y, w: k.w, h: k.h }, { x: u.x - 11, y: u.y - 11, w: 22, h: 22 })) {
          u.etat = 'envol'; u.vy = -60; COA.SFX.coeur(); this.burst(u.x, u.y, 14, [200, 240, 255], 160);
        } else if (b.st !== 'vaincu' && b.vis && ov({ x: b.x + 6, y: b.y + 10, w: b.w - 12, h: b.h - 10 }, { x: u.x - 8, y: u.y - 8, w: 16, h: 16 })) {
          u.etat = 'mangee'; u.attente = M.RETOUR_MANGEE; this.burst(u.x, u.y, 18, [90, 170, 235], 180); COA.SFX.grognement();
          astuce(this, 'mangee', 'Il a avalé un souvenir ! Il réapparaîtra… rends-le avant lui.');
        }
      } else if (u.etat === 'envol') {
        u.vy -= 260 * dt; u.y += u.vy * dt; u.x += Math.sin(u.t * 6) * 30 * dt;
        if (Math.random() < 0.5) this.part({ x: u.x, y: u.y + 8, life: 0.4, s: 2, c: [200, 240, 255], dr: 0.9 });
        if (u.y < b.sol - 420) u.etat = 'rendue';
      } else if (u.etat === 'mangee') {
        u.attente -= dt;
        if (u.attente <= 0) { const p = this.placeBulle(b); Object.assign(u, { x: p.x, y: p.y, y0: p.y, etat: 'ici' }); this.burst(u.x, u.y, 10, [200, 240, 255], 120); }
      }
    }
    // la chasse : il file vers la bulle la plus proche
    if (b.st === 'souvenirs') {
      const ici = L.filter(u => u.etat === 'ici'), restantes = L.filter(u => u.etat === 'ici' || u.etat === 'mangee');
      if (!restantes.length) {
        this.bulles = L.filter(u => u.etat === 'envol');
        COA.ui.toast('Plus rien à manger : il est perdu, frappe-le !');
        this.finAttaque(b); return;
      }
      if (ici.length) {
        const cx = b.x + b.w / 2, cible = ici.reduce((m, u) => Math.abs(u.x - cx) < Math.abs(m.x - cx) ? u : m);
        b.dir = cible.x < cx ? -1 : 1;
        b.x += b.dir * M.CHASSE[b.phase - 1] * dt * (Math.abs(cible.x - cx) > 4 ? 1 : 0);
        b.x = clamp(b.x, b.minX, b.maxX - b.w);
      }
      b.y = b.sol - b.h; b.vy = 0;
      if (b.stT <= 0) { b.att = 'tir'; this.lancerAttaque(b); }
    }
  };

  // Les filets ralentissent Kaïren (le dash y échappe, comme pour l'Horloger)
  const projs0 = P.updProjs;
  P.updProjs = function (dt) {
    if (estLui(this)) {
      const k = this.pl, avant = k.hp;
      const filets = (this.projs || []).filter(p => p.nom === 'filet' && !p.fini);
      projs0.call(this, dt);
      if (k.hp < avant && filets.some(p => p.fini)) { this.ralenti = M.RALENTI_FILET; astuce(this, 'filet', 'Pris dans un filet : tu es ralenti !'); }
      return;
    }
    return projs0.call(this, dt);
  };

  // L'Onde de choc (dash) compte double quand il est perdu
  const frapper0 = P.frapperBossMonde;
  P.frapperBossMonde = function (k, hb, big) {
    return frapper0.call(this, k, hb, big || (estLui(this) && k.dashT > 0));
  };

  // Dessin des bulles : une boule de lumière avec une petite image dedans (visage, maison, bateau…)
  const dessin0 = P.dessinerBossMonde;
  P.dessinerBossMonde = function (Hl) {
    dessin0.call(this, Hl);
    if (!estLui(this)) return;
    const D = COA.PROF, L = this.bulles || [];
    if (!this.gBulles || !this.gBulles.scene) this.gBulles = this.add.graphics().setDepth(D.OBJETS + 0.2);
    const g = this.gBulles; g.clear();
    L.forEach((u, i) => {
      if (u.etat === 'mangee' || u.etat === 'rendue') return;
      const a = u.etat === 'envol' ? 0.7 : 0.9;
      g.fillStyle(0xbfeaff, 0.25 * a).fillCircle(u.x, u.y, 13);
      g.fillStyle(0xd8f4ff, 0.55 * a).fillCircle(u.x, u.y, 9);
      g.lineStyle(1, 0xffffff, 0.8 * a).strokeCircle(u.x, u.y, 9);
      g.fillStyle(0x4a6a8a, 0.8 * a);
      const m = i % 3;
      if (m === 0) { g.fillCircle(u.x, u.y - 1, 3); g.fillRect(u.x - 3, u.y + 2, 6, 3); }                 // visage
      else if (m === 1) { g.fillTriangle(u.x - 4, u.y, u.x + 4, u.y, u.x, u.y - 4); g.fillRect(u.x - 3, u.y, 6, 4); }   // maison
      else { g.fillTriangle(u.x - 5, u.y + 1, u.x + 5, u.y + 1, u.x + 3, u.y + 4); g.fillRect(u.x, u.y - 5, 1, 6); }      // bateau
      Hl.ajoute(u.x, u.y, 22, [190, 235, 255], 0.35 * a, D.OBJETS_HALO);
    });
  };
})();
