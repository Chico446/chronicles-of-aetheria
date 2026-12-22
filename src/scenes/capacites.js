/* =====================================================================
   CAPACITÉS DES BOSS (bêta 0.10) : chaque boss vaincu donne une capacité.
   Quatre d'entre elles ouvrent les SALLES DE RELIQUE du début des niveaux :
     cristal  (Geôlier)     : le dash brise les barrières de cristal
     plane    (Griffon)     : après le double saut, maintiens SAUT pour planer
     griffes  (Reine)       : contre un mur en l'air, glisse et saute pour rebondir
     spectre  (Roi Spectral): le dash traverse les barrières spectrales
   Les autres sont des atouts : flair du mineur, pas du désert, lueur, nageur,
   crampons, peau de braise, sablier.
   Objets Tiled : relique (point, propriété capacite), barriere (rectangle, genre),
   annexe (rectangle : zone de la salle, pour l'indice).
   Chiffres : COA.R.CAPA.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, C = COA.C, clamp = COA.clamp, ov = COA.ov, $ = id => document.getElementById(id);
  const CAPA = COA.R.CAPA = {
    PRIME: 100,              // éclats pour une relique (1re fois)
    PLANE_CHUTE: 40,         // vitesse de chute max en planant (px/s)
    MUR_GLISSE: 110,         // vitesse de glissade contre un mur (px/s)
    MUR_SAUT: [300, 520],    // impulsion du rebond mural (x, y)
    BRAISE: 820,             // propulsion d'un geyser avec la peau de braise
    SABLIER: 8,              // secondes en plus aux passages chronométrés
    LUEUR: 1.8,              // rayon de lumière ×
    NAGEUR: 0.5,             // courants et rafales ×
    FLAIR: 6                 // distance (tuiles) à laquelle les passages secrets scintillent
  };
  COA.CAPACITES = [
    { id: 'cristal', boss: 'arene', bossNom: 'le Geôlier de Cristal', nom: 'Dash brise-cristal', desc: 'Ton dash brise les barrières de cristal.', cle: true },
    { id: 'plane', boss: 'arene2', bossNom: "le Griffon d'Orage", nom: 'Plané', desc: 'Après ton double saut, garde SAUT appuyé pour planer.', cle: true },
    { id: 'griffes', boss: 'arene3', bossNom: 'la Reine Crapaude', nom: 'Pattes de crapaud', desc: 'Contre un mur en l\'air, tu glisses ; saute pour rebondir dessus.', cle: true },
    { id: 'mineur', boss: 'arene4', bossNom: 'le Ver de Cristal', nom: 'Flair du mineur', desc: 'Les passages secrets scintillent quand tu t\'en approches.' },
    { id: 'desert', boss: 'arene5', bossNom: 'le Pharaon-Scarabée', nom: 'Pas du désert', desc: 'Les sables mouvants ne te ralentissent plus.' },
    { id: 'lueur', boss: 'arene6', bossNom: 'la Mère-Champignon', nom: 'Lueur', desc: 'Ta lumière porte bien plus loin dans le noir.' },
    { id: 'nageur', boss: 'arene7', bossNom: 'le Léviathan', nom: 'Nageur', desc: 'Courants et rafales te poussent deux fois moins.' },
    { id: 'crampons', boss: 'arene8', bossNom: 'le Yéti des Glaces', nom: 'Crampons', desc: 'Tu ne glisses plus sur la glace.' },
    { id: 'spectre', boss: 'arene9', bossNom: 'le Roi Spectral', nom: 'Pas spectral', desc: 'Ton dash traverse les barrières spectrales.', cle: true },
    { id: 'braise', boss: 'arene10', bossNom: 'le Seigneur de Magma', nom: 'Peau de braise', desc: 'Les geysers te propulsent au lieu de te brûler.' },
    { id: 'sablier', boss: 'arene11', bossNom: "l'Horloger", nom: 'Sablier', desc: '+' + CAPA.SABLIER + ' s aux passages chronométrés.' }
  ];
  const capa = id => COA.CAPACITES.find(c => c.id === id);
  COA.aCapacite = id => { const c = capa(id), e = c && COA.PG.niv && COA.PG.niv[c.boss]; return !!(e && e.fait); };
  COA.nbReliques = () => (COA.PG.reliques || []).length;
  COA.RELIQUES_TOTAL = 11;

  // Texte pour la fiche de la carte du monde
  COA.texteCapacite = function (cle) {
    const c = COA.CAPACITES.find(x => x.boss === cle);
    if (c) return ' · capacité : ' + c.nom;
    const niv = COA.infoNiveau && COA.infoNiveau(cle), carte = typeof TileMaps !== 'undefined' && TileMaps[cle];
    const o = carte && carte.layers.find(l => l.type === 'objectgroup').objects.find(o => o.type === 'relique');
    if (!o || (niv && niv.arene)) return '';
    if ((COA.PG.reliques || []).includes(cle)) return ' · relique ✓';
    const id = (o.properties || []).find(p => p.name === 'capacite'), k = id && capa(id.value);
    return k ? (COA.aCapacite(k.id) ? ' · relique à prendre (' + k.nom + ')' : ' · relique 🔒 ' + k.nom) : '';
  };

  /* ---------- Création : barrières, reliques, salles ---------- */
  const creer0 = P.creerMecaniques;
  P.creerMecaniques = function () {
    creer0.call(this);
    (this.barrieres || []).forEach(B => B.zone.destroy());
    if (this.colBar) { this.physics.world.removeCollider(this.colBar); this.colBar = null; }
    const prop = COA.prop, cle = this.niv.cle, pris = (COA.PG.reliques || []).includes(cle);
    this.barrieres = this.niv.objets.filter(o => o.type === 'barriere').map(o => {
      const w = o.o.width || 32, h = o.o.height || 96, B = { genre: prop(o.o, 'genre', 'cristal'), x: o.x, y: o.y, w, h, casse: false, indice: 0 };
      B.zone = this.add.zone(o.x + w / 2, o.y + h / 2, w, h); this.physics.add.existing(B.zone);
      B.zone.body.setAllowGravity(false).setImmovable(true); B.zone.bar = B;
      return B;
    });
    this.reliques = this.niv.objets.filter(o => o.type === 'relique').map(o => ({ x: o.x, y: o.y, cap: prop(o.o, 'capacite', 'cristal'), pris }));
    this.annexes = this.niv.objets.filter(o => o.type === 'annexe').map(o => ({ x: o.x, y: o.y, w: o.o.width, h: o.o.height, cap: prop(o.o, 'capacite', 'cristal'), vue: false }));
    this.colBarAttente = this.barrieres.length > 0;
  };
  P.colliderBarrieres = function () {
    const k = () => this.pl;
    this.colBar = this.physics.add.collider(this.kZone, this.barrieres.map(B => B.zone),
      (kz, z) => {   // contact
        const B = z.bar, p = k(); if (B.casse) return;
        if (B.genre === 'cristal' && p.dashT > 0 && COA.aCapacite('cristal')) return this.briserBarriere(B);
        if (this.tm - B.indice > 4) {
          B.indice = this.tm; const c = capa(B.genre);
          COA.ui.toast(COA.aCapacite(B.genre) ? (B.genre === 'cristal' ? 'Fonce dedans avec ton dash !' : 'Traverse-la avec ton dash !')
            : 'Barrière ' + (B.genre === 'cristal' ? 'de cristal' : 'spectrale') + ' : il te faut « ' + c.nom + ' » (bats ' + c.bossNom + ')');
        }
      },
      (kz, z) => { const B = z.bar, p = k(); if (B.casse) return false; if (B.genre === 'spectre' && p.dashT > 0 && COA.aCapacite('spectre')) return false; return true; });
  };
  P.briserBarriere = function (B) {
    B.casse = true; B.zone.body.enable = false;
    this.shake(7); COA.SFX.impact && COA.SFX.impact('ver_cristal'); COA.SFX.secret();
    for (let i = 0; i < 4; i++) this.burst(B.x + B.w / 2, B.y + (i + 0.5) * B.h / 4, 14, [255, 140, 200], 240);
  };

  /* ---------- Mise à jour ---------- */
  const upd0 = P.updMecaniques;
  P.updMecaniques = function (dt) {
    upd0.call(this, dt);
    if (this.colBarAttente && this.kZone) { this.colliderBarrieres(); this.colBarAttente = false; }
    const k = this.pl; if (!k || k.dead) return;
    const kb = { x: k.x, y: k.y, w: k.w, h: k.h };
    // Reliques
    for (const r of this.reliques || []) {
      if (r.pris || !ov(kb, { x: r.x - 18, y: r.y - 36, w: 36, h: 36 })) continue;
      r.pris = true; const PG = COA.PG; PG.reliques = PG.reliques || [];
      if (!PG.reliques.includes(this.niv.cle)) { PG.reliques.push(this.niv.cle); PG.bank += CAPA.PRIME; COA.sauver(); }
      COA.SFX.secret(); this.shake(5); this.burst(r.x, r.y - 18, 50, C.GOLD, 280); this.figer(0.12);
      COA.ui.toast('Relique trouvée ! +' + CAPA.PRIME + ' éclats · ' + COA.nbReliques() + '/' + COA.RELIQUES_TOTAL, true); COA.ui.majHUD();
    }
    // Indice à l'entrée d'une salle de relique
    for (const a of this.annexes || []) {
      if (a.vue || !ov(kb, a) || (this.reliques || []).every(r => r.pris)) continue;
      a.vue = true; const c = capa(a.cap);
      COA.ui.toast(COA.aCapacite(a.cap) ? 'Une relique ! ' + c.desc : 'Une relique est enfermée ici… Il te faudra « ' + c.nom + ' » (bats ' + c.bossNom + ').', true);
    }
    // Flair du mineur : les passages secrets scintillent
    if (COA.aCapacite('mineur')) for (const z of this.secrets || []) {
      if (z.rev) continue; const B = z.B, T = COA.R.TUILE, cx = (B.tx1 + B.tx2 + 1) / 2 * T, cy = (B.ty1 + B.ty2 + 1) / 2 * T;
      if (Math.hypot(cx - k.x, cy - k.y) > CAPA.FLAIR * T || Math.random() > 0.12) continue;
      this.part({ x: (B.tx1 + Math.random() * (B.tx2 - B.tx1 + 1)) * T, y: (B.ty1 + Math.random() * (B.ty2 - B.ty1 + 1)) * T, vy: -20, life: 0.6, s: 2, c: C.GOLD });
    }
  };

  /* ---------- Effets sur Kaïren : plané, rebond mural, atouts ---------- */
  const zones0 = P.zonesKairo;
  P.zonesKairo = function (k) {
    const r = zones0.call(this, k);
    if (r.sable && COA.aCapacite('desert')) r.sable = false;
    if (r.glace && COA.aCapacite('crampons')) r.glace = false;
    if (r.fx && COA.aCapacite('nageur')) r.fx *= CAPA.NAGEUR;
    return r;
  };
  const updPlayer0 = P.updPlayer;
  P.updPlayer = function (k, dt) {
    const body = this.kZone && this.kZone.body;
    if (!body || k.dead) return updPlayer0.call(this, k, dt);
    const f = k.fRal || 1, sol = body.blocked.down || body.touching.down;
    // Pattes de crapaud : contact avec un mur en l'air
    if (COA.aCapacite('griffes') && !sol && !k.dashT) {
      const g = body.blocked.left || body.touching.left, d = body.blocked.right || body.touching.right;
      if (g || d) { k.murT = 0.12; k.murDir = g ? -1 : 1; }
    }
    k.murT = Math.max(0, (k.murT || 0) - dt);
    if (k.murT > 0 && !sol && COA.inp.jp && !k.dashT) {
      COA.inp.jp = 0; k.buf = 0; k.murT = 0;
      const vx = -k.murDir * CAPA.MUR_SAUT[0], vy = -CAPA.MUR_SAUT[1];
      body.setVelocity(vx * f, vy * f); k.face = -k.murDir; k.air = 0; k.airDash = 1; k.sq = 1.2;
      COA.SFX.jump(); this.dust(k.x + (k.murDir > 0 ? k.w : 0), k.y + k.h / 2, 6);
    }
    updPlayer0.call(this, k, dt);
    if (k.dead || k.onGround || k.dashT) { k.plane = false; return; }
    const dir = (COA.droite() ? 1 : 0) - (COA.gauche() ? 1 : 0);
    // glissade contre le mur (en poussant vers lui)
    if (k.murT > 0 && dir === k.murDir && k.vy > CAPA.MUR_GLISSE) {
      k.vy = CAPA.MUR_GLISSE; body.setVelocity(body.velocity.x, k.vy * f);
      if (Math.random() < 0.3) this.dust(k.x + (k.murDir > 0 ? k.w : 0), k.y + k.h * 0.3, 1);
    }
    // Plané : après le double saut, SAUT maintenu
    k.plane = COA.aCapacite('plane') && k.vy > CAPA.PLANE_CHUTE && COA.sautMaintenu() && k.air >= COA.maxAir();
    if (k.plane) {
      k.vy = CAPA.PLANE_CHUTE; body.setVelocity(body.velocity.x, (k.vy + (k.porteVy || 0)) * (k.fRal || 1));
      if (!this.astucePlane) { this.astucePlane = true; COA.ui.toast('Tu planes ! Relâche SAUT pour retomber'); }
      if (Math.random() < 0.5) this.part({ x: k.x + k.w / 2 - k.face * 8, y: k.y + 6, vx: -k.face * 40, vy: 20, life: 0.4, s: 2, c: [210, 240, 255] });
    }
  };

  /* ---------- Dessin : barrières et reliques ---------- */
  const dess0 = P.dessinerMecaniques;
  P.dessinerMecaniques = function (Hl, ox, oy) {
    dess0.call(this, Hl, ox, oy);
    if (this.gCapa && !this.gCapa.scene) this.gCapa = null;
    if (!this.gCapa) this.gCapa = this.add.graphics().setDepth(COA.PROF.OBJETS - 0.2);
    const g = this.gCapa, tm = this.tm, D = COA.PROF, W = this.W; g.clear();
    const vu = (x, w) => x + w > ox - 40 && x < ox + W + 40;
    for (const B of this.barrieres || []) {
      if (B.casse || !vu(B.x, B.w)) continue;
      if (B.genre === 'cristal') {
        g.fillStyle(0x8a3a6e, 1); g.fillRect(B.x + 4, B.y, B.w - 8, B.h);
        for (let y = B.y; y < B.y + B.h; y += 16) {
          g.fillStyle(0xff8cc8, 1); g.fillTriangle(B.x + 4, y + 16, B.x + B.w / 2, y, B.x + B.w - 4, y + 16);
          g.fillStyle(0xffd6ec, 1); g.fillRect(B.x + B.w / 2 - 2, y + 5, 3, 6);
        }
        g.lineStyle(1, 0x3a1030, 0.9); g.lineBetween(B.x + 10, B.y + 20, B.x + 20, B.y + 44); g.lineBetween(B.x + 20, B.y + 44, B.x + 12, B.y + 70);
        Hl.ajoute(B.x + B.w / 2, B.y + B.h / 2, 40, [255, 120, 190], 0.3, D.OBJETS_HALO);
      } else {
        const a = 0.45 + 0.15 * Math.sin(tm * 4);
        g.fillStyle(0x7fe6c8, a * 0.5); g.fillRect(B.x + 6, B.y, B.w - 12, B.h);
        g.lineStyle(2, 0xbffff0, a); for (let y = B.y + ((tm * 30) % 12); y < B.y + B.h; y += 12) g.lineBetween(B.x + 6, y, B.x + B.w - 6, y - 6);
        Hl.ajoute(B.x + B.w / 2, B.y + B.h / 2, 46, [140, 255, 210], 0.35, D.OBJETS_HALO);
      }
    }
    for (const r of this.reliques || []) {
      if (!vu(r.x - 20, 40)) continue;
      const a = r.pris ? 0.3 : 1, y = r.y - 4 + (r.pris ? 0 : Math.sin(tm * 3) * 2);
      g.fillStyle(0x6a4a1e, a); g.fillRect(r.x - 12, r.y - 6, 24, 6);                 // socle
      g.fillStyle(0xffc845, a); g.fillTriangle(r.x - 9, y - 6, r.x, y - 30, r.x + 9, y - 6);   // statuette
      g.fillStyle(0xfff0b0, a); g.fillCircle(r.x, y - 18, 4);
      g.fillStyle(0xd08a20, a); g.fillRect(r.x - 9, y - 8, 18, 3);
      if (!r.pris) { Hl.ajoute(r.x, y - 18, 50, [255, 210, 90], 0.45 + 0.15 * Math.sin(tm * 5), D.OBJETS_HALO); if (Math.random() < 0.15) this.part({ x: r.x + (Math.random() - .5) * 20, y: y - 18, vy: -40, life: 0.6, s: 2, c: C.GOLD }); }
    }
  };

  /* ---------- Écran de victoire : nouvelle capacité ---------- */
  const vict0 = COA.ui.ecranVictoire;
  COA.ui.ecranVictoire = function (run, a, b, cle) {
    const c = COA.CAPACITES.find(x => x.boss === cle), PG = COA.PG;
    PG.capaVues = PG.capaVues || [];
    const nouvelle = c && !PG.capaVues.includes(c.id);
    if (nouvelle) { PG.capaVues.push(c.id); COA.sauver(); }     // avant l'écran : la carte du monde ne la réannonce pas
    vict0.call(COA.ui, run, a, b, cle);
    const e = $('cCap'); if (!e) return;
    if (!nouvelle) { e.classList.add('hide'); return; }
    e.innerHTML = '✦ Nouvelle capacité : ' + c.nom + ' <small>· ' + c.desc + (c.cle ? ' Des reliques t\'attendent dans les anciens niveaux !' : '') + '</small>';
    e.classList.remove('hide');
  };
  /* ---------- Capacités déjà gagnées avant cette version : on les annonce une fois sur la carte ---------- */
  const carte0 = COA.ui.carteMonde;
  COA.ui.carteMonde = function () {
    const r = carte0.apply(COA.ui, arguments), PG = COA.PG;
    PG.capaVues = PG.capaVues || [];
    const nouv = COA.CAPACITES.filter(c => COA.aCapacite(c.id) && !PG.capaVues.includes(c.id));
    if (nouv.length) {
      nouv.forEach(c => PG.capaVues.push(c.id)); COA.sauver();
      COA.ui.toast('Capacités gagnées sur les boss : ' + nouv.map(c => c.nom).join(', ') + '. Des reliques t\'attendent au début des niveaux !', true);
    }
    return r;
  };
})();
