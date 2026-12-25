/* =====================================================================
   PONT entre l'appli et le jeu. Chargé dans la COPIE du jeu, après src/main.js.
   Le code du jeu n'est pas modifié : on enveloppe quelques fonctions de COA.
   Appli → jeu : jouer { niveau, PG, vues, cadeaux }, touche { nom, key }
   Jeu → appli : pret, en-jeu, etat { PG }, fini { niveau, PG, … }, retour { PG }
   ===================================================================== */
(function () {
  if (window.parent === window) return;            // jeu ouvert seul : rien ne change
  const dire = (type, d) => parent.postMessage(Object.assign({ app: 'cloche', type, PG: JSON.parse(JSON.stringify(COA.PG)) }, d), '*');
  const $ = id => document.getElementById(id);
  let cadeaux = [], pret = false, parti = false;

  // Un foulard se gagne quand tous les secrets de son niveau sont trouvés
  function donner() {
    for (const c of cadeaux) if (c.secrets.length && c.secrets.every(id => COA.PG.runes.includes(id)) && !(COA.PG.tenues || []).includes(c.tenue)) {
      COA.PG.tenues = (COA.PG.tenues || []).concat(c.tenue); return true;
    }
  }
  const sauver0 = COA.sauver;
  COA.sauver = function () { donner(); sauver0(); if (pret) dire('etat'); };

  const quitter = () => { if (parti) return; parti = true; if (COA.musique) COA.musique.arreter(); dire('retour'); };

  // Les écrans titre / carte / boutique sont remplacés par l'accueil de l'appli
  const show0 = COA.ui.show;
  COA.ui.show = function (id) {
    if (id === 'sTitle' && !pret) { show0(null); $('hud').classList.add('hide'); $('pad').classList.add('hide'); $('sTitle').classList.add('hide'); pret = true; dire('pret'); return; }
    if (['sTitle', 'sSelect', 'sShop'].includes(id)) return quitter();
    show0(id);
  };
  // Fin de niveau ou boss vaincu : la scène « après » du jeu, puis l'écran de fin de l'appli
  COA.ui.ecranVictoire = function (run, a, b, cle) {
    COA.jouerScenes([cle + ':apres'], () => {
      if (parti) return; parti = true; if (COA.musique) COA.musique.arreter();
      dire('fini', { niveau: cle, temps: COA.fmt(run.time), eclats: run.gain !== undefined ? run.gain : run.cr, medaille: run.med || 0 });
    });
  };
  for (const id of ['pMenu', 'dMenu']) if ($(id)) $(id).textContent = 'Revenir à l\'épisode';

  addEventListener('message', e => {
    const m = e.data; if (e.source !== parent || !m || m.app !== 'cloche') return;
    if (m.type === 'touche') return void document.body.dispatchEvent(new KeyboardEvent(m.nom, { key: m.key, repeat: m.repeat, bubbles: true, cancelable: true }));
    if (m.type !== 'jouer') return;
    if (m.PG) Object.assign(COA.PG, m.PG);
    cadeaux = m.cadeaux || [];
    COA.PG.scenesVues = [...new Set((COA.PG.scenesVues || []).concat(m.vues || []))];
    COA.audioOn(); window.focus();
    COA.jeu.startLevel(m.niveau);
    dire('en-jeu');
  });
})();
