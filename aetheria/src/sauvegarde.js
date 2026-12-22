/* Sauvegarde de la progression dans le navigateur (localStorage) */
(function () {
  const CLE = 'coa-phaser-v1';
  const defaut = () => ({ bank: 0, upg: { hp: 0, dmg: 0, dash: 0, jump: 0, energie: 0, aimant: 0 }, tenue: 'orage', tenues: ['orage'], difficulte: 'normal', runesPrimes: [], autels: [], fragments: 0, signatures: [], reliques: [], capaVues: [], scenesVues: [], rueeFaite: false, rueeBest: 0, best: 0, runes: [], done: false, plays: 0, boss: false, bossBest: 0, niv: {} });

  COA.PG = defaut();
  COA.muted = false;
  // Réglages des boutons tactiles (écran « Boutons tactiles ») : gardés même si on efface la progression
  COA.BOUTONS_DEFAUT = { taille: 100, ecart: 10, joystick: 100, marge: 18, opacite: 82, pos: {}, zoom: 100, calme: false, musique: 100, effets: 100 };
  COA.volMusique = () => (COA.boutons.musique ?? 100) / 100;
  COA.volEffets = () => (COA.boutons.effets ?? 100) / 100;
  COA.calme = () => !!COA.boutons.calme;   // « Réduire secousses et flashs »
  COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT);

  COA.charger = function () {
    try {
      const d = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (d && d.PG) {
        COA.PG = Object.assign(defaut(), d.PG);
        COA.PG.upg = Object.assign(defaut().upg, d.PG.upg || {});
        COA.muted = !!d.muted;
        // Anciennes sauvegardes (un seul niveau) : on reprend leur progression
        const N = COA.PG.niv = COA.PG.niv || {};
        if (COA.PG.done && !N.niveau1) N.niveau1 = { fait: true, best: COA.PG.best };
        if (COA.PG.boss && !N.arene) N.arene = { fait: true, best: COA.PG.bossBest };
      }
      if (d && d.boutons) COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT, d.boutons);
      COA.boutons.pos = Object.assign({}, COA.boutons.pos || {});
    } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
  };
  COA.sauver = function () {
    try { localStorage.setItem(CLE, JSON.stringify({ PG: COA.PG, muted: COA.muted, boutons: COA.boutons })); } catch (e) {}
  };

  // Applique les réglages des boutons tactiles (variables CSS lues par index.html)
  COA.appliquerBoutons = function () {
    const b = COA.boutons, st = document.documentElement.style;
    st.setProperty('--tbs', b.taille / 100); st.setProperty('--tbg', b.ecart + 'px');
    st.setProperty('--joys', b.joystick / 100); st.setProperty('--tbm', b.marge + 'px'); st.setProperty('--tbo', b.opacite / 100);
  };

  // Progression par niveau : { fait, best } ; un niveau est ouvert si celui d'avant est terminé
  COA.etatNiveau = cle => COA.PG.niv[cle] || { fait: false, best: 0 };
  COA.niveauOuvert = cle => { const i = COA.NIVEAUX.findIndex(n => n.cle === cle); return i <= 0 || COA.etatNiveau(COA.NIVEAUX[i - 1].cle).fait; };
  /* Fin d'un niveau ou d'un boss : éclats gagnés (moitié si on rejoue sans battre son record),
     prime des runes, record. Renvoie les messages à afficher. */
  COA.runesDuNiveau = cle => (COA.lireNiveau(cle).objets || []).filter(o => o.type === 'rune').map(o => COA.prop(o.o, 'id', ''));
  COA.toutesLesRunes = () => COA.NIVEAUX.filter(n => window.TileMaps && TileMaps[n.cle]).flatMap(n => COA.runesDuNiveau(n.cle));
  COA.finPartie = function (cle, run) {
    const R = COA.R, PG = COA.PG, e = COA.etatNiveau(cle), deja = e.fait, record = !deja || run.time < e.best, notes = [];
    let gain = run.cr;
    if (deja && !record) { gain = Math.ceil(run.cr * R.REJOUER_GAIN); notes.push('Niveau déjà terminé : éclats ÷2 (bats ton record pour tout garder)'); }
    else if (deja && record) notes.push('Nouveau record !');
    // Médailles de temps : prime la 1re fois pour chaque médaille gagnée
    const medAvant = e.med || 0, med = COA.medaille(cle, run.time); run.med = med;
    if (med > medAvant) {
      let prime = 0; for (let m = medAvant; m < med; m++) prime += R.MEDAILLE_PRIME[m];
      gain += prime; notes.push('Médaille ' + COA.NOMS_MEDAILLES[med - 1] + ' : +' + prime + ' éclats !');
    }
    const ids = COA.runesDuNiveau(cle); PG.runesPrimes = PG.runesPrimes || [];
    if (ids.length && ids.every(id => PG.runes.includes(id)) && !PG.runesPrimes.includes(cle)) {
      PG.runesPrimes.push(cle); gain += R.PRIME_RUNES; notes.push('Toutes les runes du niveau : +' + R.PRIME_RUNES + ' éclats !');
      if (COA.toutesLesRunes().every(id => PG.runes.includes(id))) notes.push('Toutes les runes d\'Aetheria : tenue « Gardien des runes » débloquée !');
    }
    PG.bank += gain; run.gain = gain; run.notes = notes;
    COA.finirNiveau(cle, run.time);
    if (med > medAvant) PG.niv[cle].med = med;
    return notes;
  };
  /* Médailles de temps : 0 = aucune, 1 = bronze, 2 = argent, 3 = or */
  COA.NOMS_MEDAILLES = ['de bronze', "d'argent", "d'or"];
  COA.tempsOr = function (cle) {
    const R = COA.R, info = COA.infoNiveau(cle), niv = COA.lireNiveau(cle);
    if (info.arene) {
      const o = niv.objets.find(o => o.type === 'geolier' || o.type === 'griffon' || (COA.BOSS_MONDES && COA.BOSS_MONDES[o.type]));
      const pv = !o ? 50 : o.type === 'geolier' ? R.BOSS.PV : o.type === 'griffon' ? R.GRIFFON.PV : COA.BOSS_MONDES[o.type].pv;
      return Math.round(R.MEDAILLE_BOSS_BASE + COA.pvBoss(pv) * R.MEDAILLE_BOSS_PV);
    }
    const p = niv.objets.find(o => o.type === 'portail'), cp = niv.objets.find(o => o.type === 'checkpoint');
    const dist = (p ? p.x : niv.COLS * 32) - (cp ? cp.x : 0);
    return Math.round(dist / (R.VITESSE_COURSE * R.MEDAILLE_ALLURE));
  };
  COA.seuilsMedailles = cle => { const o = COA.tempsOr(cle); return COA.R.MEDAILLE_FACTEURS.map(f => Math.round(o * f)); }; // [bronze, argent, or]
  COA.medaille = (cle, t) => { const S = COA.seuilsMedailles(cle); return t <= S[2] ? 3 : t <= S[1] ? 2 : t <= S[0] ? 1 : 0; };
  /* Autels cachés : fragments (3 = un palier d'amélioration gratuit) */
  COA.fragmentsDispo = () => COA.PG.fragments || 0;
  /* Ruée des boss : ouverte quand les 11 boss sont vaincus */
  COA.ARENES = () => COA.NIVEAUX.filter(n => n.arene && window.TileMaps && TileMaps[n.cle]).map(n => n.cle);
  COA.rueeOuverte = () => COA.ARENES().every(c => COA.etatNiveau(c).fait);
  /* Difficulté (écran de sélection) */
  COA.diff = () => COA.R.DIFFICULTES[COA.PG.difficulte] || COA.R.DIFFICULTES.normal;
  COA.pvBoss = n => Math.max(1, Math.round(n * COA.diff().boss));
  COA.finirNiveau = function (cle, temps) {
    const e = COA.PG.niv[cle] = COA.PG.niv[cle] || { fait: false, best: 0 };
    e.best = e.fait ? Math.min(e.best, temps) : temps; e.fait = true;
    if (cle === 'niveau1') { COA.PG.done = true; COA.PG.best = e.best; }
    if (cle === 'arene') { COA.PG.boss = true; COA.PG.bossBest = e.best; }
  };

  // Valeurs qui dépendent des améliorations achetées
  COA.maxHp = () => COA.R.VIE_DE_BASE + COA.PG.upg.hp + COA.diff().coeurs;
  COA.dmgBase = () => 1 + COA.PG.upg.dmg;
  COA.rechargeEnergie = () => COA.R.ENERGIE_RECHARGE / COA.R.ENERGIE_RECHARGE_PALIERS[COA.PG.upg.dash || 0]; // s par charge
  COA.maxEnergie = () => COA.R.ENERGIE_MAX + (COA.PG.upg.energie || 0);
  COA.porteeAimant = () => COA.R.AIMANT_PORTEE[COA.PG.upg.aimant || 0];
  /* Tenues : achetées ou offertes par un boss vaincu */
  COA.tenuePossedee = t => t.prix === 0 || (t.ruee && COA.PG.rueeFaite) || (t.runes && COA.toutesLesRunes().every(id => COA.PG.runes.includes(id))) || (COA.PG.tenues || []).includes(t.id) || (t.boss && COA.etatNiveau(t.boss).fait);
  COA.tenueActive = () => COA.TENUES.find(t => t.id === COA.PG.tenue && COA.tenuePossedee(t)) || COA.TENUES[0];
  COA.maxAir = () => 1 + COA.PG.upg.jump;
})();
