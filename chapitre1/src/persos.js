/* =====================================================================
   PERSONNAGES JOUABLES : Kaïren, Lysa (après le chapitre 3), Brann (après le chapitre 5).
   Décidé par okba le 21/12 : choix du personnage avant chaque niveau (pour rejouer).
   Canon (projet vidéo, 22/12) : Lysa jouable SANS pouvoir (mécanique, cartes) ; Brann = Le Poids.
   Seul Kaïren porte la cloche : les limites de pouvoirs par niveau (COA.NIVEAUX[].pouvoirs) ne valent que pour lui.
   Réglages : COA.PERSOS ci-dessous (vitesse, saut, portée et dégâts du coup).
   ===================================================================== */
(function () {
  const R = COA.R, $ = id => document.getElementById(id);
  COA.PERSOS = [
    { id: 'kairen', nom: 'Kaïren', arme: 'la cloche', texte: 'La cloche : coups, Onde de choc et Marche d\'onde, selon ce que le niveau permet.' },
    { id: 'lysa', nom: 'Lysa', depuis: 'c3_incendie', arme: 'son couteau', vitesse: 1.08, saut: 1.1, portee: 0.8, degats: 0, secrets: true,
      texte: 'Sans pouvoir. Plus vive, saute plus haut, frappe au couteau et marque les cachettes sur sa carte.' },
    { id: 'brann', nom: 'Brann', depuis: 'c5_tour', arme: 'son ancre', vitesse: 0.88, saut: 0.94, portee: 1.3, degats: 1, poids: true,
      texte: 'Le Poids : l\'ancre frappe fort et loin. POIDS écrase le sol (en l\'air : chute lourde). Le courant ne le pousse pas. Plus lent.' }
  ];
  COA.persoDebloque = p => !p.depuis || COA.etatNiveau(p.depuis).fait;
  COA.persosDispo = () => COA.PERSOS.filter(COA.persoDebloque);
  // Un niveau peut imposer son personnage (COA.NIVEAUX[].perso), quand l'histoire le veut (ex. c11_balises : Brann)
  const impose = () => { const j = COA.jeu, c = j && j.niv && j.niv.cle, n = c && COA.infoNiveau(c); return n && n.perso ? COA.PERSOS.find(q => q.id === n.perso) : null; };
  const choisi = () => { const p = COA.PERSOS.find(q => q.id === COA.PG.perso); return p && COA.persoDebloque(p) ? p : COA.PERSOS[0]; };
  COA.persoActif = () => impose() || choisi();
  COA.persoPour = cle => { const n = cle && COA.infoNiveau(cle); return (n && n.perso && COA.PERSOS.find(q => q.id === n.perso)) || choisi(); };
  const kairen = () => COA.persoActif().id === 'kairen';

  // Pouvoirs : la cloche est à Kaïren. Lysa n'a que son couteau ; Brann, son ancre et le Poids (bouton ONDE renommé POIDS).
  const pouvoir0 = COA.pouvoir;
  COA.pouvoir = (cle, p) => { const P = COA.persoPour(cle); if (P.id === 'lysa') return p === 'coup'; if (P.id === 'brann') return p === 'coup' || p === 'onde'; return pouvoir0(cle, p); };
  const dmg0 = COA.dmgBase; COA.dmgBase = () => dmg0() + (COA.persoActif().degats || 0);
  const sansCloche0 = COA.sansCloche; COA.sansCloche = sc => kairen() && sansCloche0(sc);
  const bandages0 = COA.bandages; COA.bandages = sc => kairen() && bandages0(sc);

  // Planche du personnage (même découpage que Kaïren) ; les tenues (foulard) ne concernent que Kaïren
  const texKairo0 = COA.texKairo;
  COA.texKairo = function (scene) {
    const P = COA.persoActif(); if (P.id === 'kairen') return texKairo0(scene);
    const S = COA.PERSO_SPRITES && COA.PERSO_SPRITES[P.id], key = 'perso-' + P.id, tex = scene.textures; if (!S) return texKairo0(scene);
    if (tex.exists(key)) return key;
    if (!S.img) { S.img = new Image(); S.img.src = S.png; }
    if (!S.img.complete || !S.img.naturalWidth) return null;
    tex.addSpriteSheet(key, S.img, { frameWidth: S.taille, frameHeight: S.taille }); tex.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  };

  const P = COA.SceneJeu.prototype;
  // Texte d'un bouton tactile (le nœud texte après l'icône)
  const libelle = (id, txt) => {
    const bt = $(id); if (!bt) return; const n = [...bt.childNodes].reverse().find(x => x.nodeType === 3); if (!n) return;
    if (bt.dataset.txt === undefined) bt.dataset.txt = n.textContent; n.textContent = txt || bt.dataset.txt;
  };

  // Vitesse, saut et Onde de choc (= « pas lourd » de Brann) : réglages du personnage pendant sa mise à jour
  const upd0 = P.updPlayer;
  P.updPlayer = function (k, dt) {
    const Q = COA.persoActif();
    if (Q.id === 'kairen') return upd0.call(this, k, dt);
    const inp = COA.inp, b = this.kZone && this.kZone.body;
    // Brann en l'air : POIDS = chute lourde, puis onde au sol
    if (Q.poids && inp.dp && b && !(b.blocked.down || b.touching.down) && !k.dashT && !k.slam && k.en >= R.ENERGIE_DASH) {
      inp.dp = 0; k.en -= R.ENERGIE_DASH; k.slam = true; COA.SFX.dash();
    }
    const sauve = { v: R.VITESSE_COURSE, va: R.VITESSE_COURSE_ATTAQUE, s: R.IMPULSION_SAUT, d: R.DASH_VITESSE };
    R.VITESSE_COURSE *= Q.vitesse || 1; R.VITESSE_COURSE_ATTAQUE *= Q.vitesse || 1; R.IMPULSION_SAUT *= Q.saut || 1;
    if (Q.poids) R.DASH_VITESSE *= 0.4;   // au sol, le Poids est un pas lourd, pas une ruée
    try { upd0.call(this, k, dt); } finally { R.VITESSE_COURSE = sauve.v; R.VITESSE_COURSE_ATTAQUE = sauve.va; R.IMPULSION_SAUT = sauve.s; R.DASH_VITESSE = sauve.d; }
    if (k.slam && !k.dead && b) {
      if (k.onGround) {
        k.slam = false; this.ondeDeChoc(k); this.ondeDeChoc(k); this.shake(6); this.dust(k.x + k.w / 2, k.y + k.h, 16); k.sq = 0.7;
      } else { k.vx *= 0.9; b.setVelocity(k.vx, 980); }
    }
  };
  // Brann : le courant ne le pousse pas
  const cour0 = P.appliquerCourants;
  if (cour0) P.appliquerCourants = function (k, z, dt) { if (COA.persoActif().poids) return; return cour0.call(this, k, z, dt); };

  // Choix du personnage avant chaque niveau (quand plusieurs sont débloqués), puis le niveau et sa scène d'ouverture
  const start0 = P.startLevel;
  P.startLevel = function (cle) {
    const suite = this.niv && (COA.infoNiveau(this.niv.cle) || {}).suite === cle;   // niveau -> arène enchaînés : même personnage
    if (cle && !suite && !(COA.infoNiveau(cle) || {}).perso && !COA.ruee && !this._persoChoisi && COA.persosDispo().length > 1 && $('sPerso')) {
      const sc = this;
      COA.ui.show('sPerso');
      const liste = $('persoListe'), actif = COA.persoActif().id;
      liste.innerHTML = COA.persosDispo().map(p => {
        const S = p.id === 'kairen' ? COA.KAIRO_SPRITES : COA.PERSO_SPRITES[p.id];
        return '<button class="perso' + (p.id === actif ? ' actif' : '') + '" data-perso="' + p.id + '"><i style="background-image:url(' + S.png + ')"></i><b>' + p.nom + '</b><small>' + p.texte + '</small></button>';
      }).join('');
      liste.onclick = e => {
        const bt = e.target.closest('button[data-perso]'); if (!bt) return;
        liste.onclick = null; COA.PG.perso = bt.dataset.perso; if (COA.sauver) COA.sauver();
        sc._persoChoisi = true; try { sc.startLevel(cle); } finally { sc._persoChoisi = false; }
      };
      return;
    }
    start0.call(this, cle);
    const Q = COA.persoActif();
    if (Q.secrets && this.secrets && this.secrets.length && !this.boss) {
      // sa carte MARQUE les cachettes (contour doré, dessiné par src/scenes/secrets.js) ; à elle de les ouvrir
      this.time.delayedCall(400, () => COA.ui.toast('Lysa repère ' + this.secrets.length + (this.secrets.length > 1 ? ' cachettes' : ' cachette') + ' sur sa carte', true));
    }
    const dT = $('deadT'); if (dT) dT.textContent = Q.nom + ' est à terre';
    libelle('bD', Q.poids ? 'POIDS' : null); libelle('bA', Q.id === 'lysa' ? 'COUTEAU' : Q.poids ? 'ANCRE' : null);
  };
})();
