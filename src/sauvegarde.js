/* Sauvegarde de la progression dans le navigateur (localStorage) */
(function () {
  const CLE = 'coa-phaser-v1';
  const defaut = () => ({ bank: 0, upg: { hp: 0, dmg: 0, dash: 0, jump: 0 }, best: 0, runes: [], done: false, plays: 0, boss: false, bossBest: 0 });

  COA.PG = defaut();
  COA.muted = false;

  COA.charger = function () {
    try {
      const d = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (d && d.PG) {
        COA.PG = Object.assign(defaut(), d.PG);
        COA.PG.upg = Object.assign(defaut().upg, d.PG.upg || {});
        COA.muted = !!d.muted;
      }
    } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
  };
  COA.sauver = function () {
    try { localStorage.setItem(CLE, JSON.stringify({ PG: COA.PG, muted: COA.muted })); } catch (e) {}
  };

  // Valeurs qui dépendent des améliorations achetées
  COA.maxHp = () => COA.R.VIE_DE_BASE + COA.PG.upg.hp;
  COA.dmgBase = () => 1 + COA.PG.upg.dmg;
  COA.dashCool = () => COA.PG.upg.dash ? COA.R.DASH_RECHARGE_AMELIOREE : COA.R.DASH_RECHARGE;
  COA.maxAir = () => 1 + COA.PG.upg.jump;
})();
