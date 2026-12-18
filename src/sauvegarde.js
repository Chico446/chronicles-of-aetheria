/* Sauvegarde de la progression dans le navigateur (localStorage) */
(function () {
  const CLE = 'coa-phaser-v1';
  const defaut = () => ({ bank: 0, upg: { hp: 0, dmg: 0, dash: 0, jump: 0 }, best: 0, runes: [], done: false, plays: 0, boss: false, bossBest: 0 });

  COA.PG = defaut();
  COA.muted = false;
  // Réglages des boutons tactiles (écran « Boutons tactiles ») : gardés même si on efface la progression
  COA.BOUTONS_DEFAUT = { taille: 100, ecart: 10, joystick: 100, marge: 18, opacite: 82 };
  COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT);

  COA.charger = function () {
    try {
      const d = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (d && d.PG) {
        COA.PG = Object.assign(defaut(), d.PG);
        COA.PG.upg = Object.assign(defaut().upg, d.PG.upg || {});
        COA.muted = !!d.muted;
      }
      if (d && d.boutons) COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT, d.boutons);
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

  // Valeurs qui dépendent des améliorations achetées
  COA.maxHp = () => COA.R.VIE_DE_BASE + COA.PG.upg.hp;
  COA.dmgBase = () => 1 + COA.PG.upg.dmg;
  COA.rechargeEnergie = () => COA.PG.upg.dash ? COA.R.ENERGIE_RECHARGE_AMELIOREE : COA.R.ENERGIE_RECHARGE; // s par charge
  COA.maxAir = () => 1 + COA.PG.upg.jump;
})();
