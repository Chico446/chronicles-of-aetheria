/* =====================================================================
   AJOUTS DU 19/12 (bêta 0.7)
   - Journal des morts (où et comment Kaïren meurt, à envoyer à Claude)
   - Autels cachés (fragments → palier d'amélioration gratuit)
   - Ruée des boss (les 11 boss à la suite)
   - Réglages : zoom de caméra, réduire secousses et flashs, boutons déplaçables
   Les médailles de temps sont dans src/sauvegarde.js et src/interface.js.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id), R = COA.R;
  const P = COA.SceneJeu.prototype;

  /* ---------- Nom lisible d'un ennemi ---------- */
  const NOMS = { s: 'Gobelin', b: 'Gobelin à bouclier', w: 'Chauve-souris', g: 'Golem de mousse' };
  COA.nomEnnemi = e => (e.def && e.def.nom) || NOMS[e.k] || 'Ennemi';

  /* =================================================================
     JOURNAL DES MORTS
     ================================================================= */
  const CLE_J = 'cloche-journal-v1', MAX_J = 400;
  let journal = [];
  try { journal = JSON.parse(localStorage.getItem(CLE_J) || '[]') || []; } catch (e) { journal = []; }
  const sauverJ = () => { try { localStorage.setItem(CLE_J, JSON.stringify(journal)); } catch (e) {} };
  COA.journal = () => journal;
  COA.noterMort = function (sc, cause) {
    const k = sc.pl, x = k.x + k.w / 2, fin = sc.portail ? sc.portail.x : sc.MAPW;
    journal.push({
      n: sc.niv.cle, col: Math.round(x / 32), p: Math.round(100 * COA.clamp(x / fin, 0, 1)), c: cause,
      ph: sc.boss ? sc.boss.phase : 0, d: COA.PG.difficulte || 'normal', r: COA.ruee ? 1 : 0, t: Date.now()
    });
    if (journal.length > MAX_J) journal.splice(0, journal.length - MAX_J);
    sauverJ();
  };
  function compte(liste, f) { const m = new Map(); for (const x of liste) { const k = f(x); m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1]); }
  function resume() {
    const parNiv = compte(journal, e => e.n), L = [];
    for (const n of COA.NIVEAUX) {
      const morts = journal.filter(e => e.n === n.cle); if (!morts.length) continue;
      const titre = n.arene ? 'Boss · ' + n.arene : 'Niveau ' + n.n + ' · ' + n.nom;
      const causes = compte(morts, e => e.c).slice(0, 3).map(([c, v]) => c + ' ×' + v).join(', ');
      const zones = n.arene ? compte(morts, e => 'phase ' + (e.ph || 1)).map(([c, v]) => c + ' ×' + v).join(', ')
        : compte(morts, e => Math.floor(e.p / 5) * 5).slice(0, 3).map(([z, v]) => {
          const cols = morts.filter(e => Math.floor(e.p / 5) * 5 === z).map(e => e.col);
          return z + '-' + (z + 5) + ' % (col. ' + Math.min(...cols) + '-' + Math.max(...cols) + ') ×' + v;
        }).join(', ');
      L.push({ cle: n.cle, titre, n: morts.length, causes, zones });
    }
    return { total: journal.length, L, parNiv };
  }
  COA.texteJournal = function () {
    const S = resume();
    let t = 'Journal des morts · La Cloche des Oubliés ' + COA.VERSION + ' · ' + S.total + ' morts\n';
    for (const l of S.L) t += '\n' + l.cle + ' (' + l.titre + ') : ' + l.n + ' morts\n  causes : ' + l.causes + '\n  ' + (l.cle.startsWith('arene') ? 'phases' : 'zones') + ' : ' + l.zones + '\n';
    t += '\nDétail (niveau;colonne;%;cause;phase;difficulté;ruée)\n' + journal.map(e => [e.n, e.col, e.p, e.c, e.ph, e.d, e.r].join(';')).join('\n');
    return t;
  };
  function afficherJournal() {
    const S = resume();
    $('jrnTotal').textContent = S.total ? S.total + (S.total > 1 ? ' morts enregistrées' : ' mort enregistrée') + ' sur cet appareil' : 'Aucune mort enregistrée pour l\'instant. Bonne nouvelle !';
    $('jrnListe').innerHTML = S.L.map(l => `<div class="jl"><b>${l.titre}</b><span class="jn">${l.n}</span><small>Causes : ${l.causes}</small><small>${l.cle.startsWith('arene') ? 'Phases' : 'Zones'} : ${l.zones}</small></div>`).join('');
  }

  /* =================================================================
     AUTELS CACHÉS : un par niveau (pas dans les arènes), dans le dernier passage secret
     ================================================================= */
  COA.trouverAutel = function (sc) {
    const info = COA.infoNiveau(sc.niv.cle); if (info.arene) return null;
    const o = sc.niv.objets.find(o => o.type === 'autel');   // placé à la main dans Tiled (prioritaire)
    let pos = o ? { x: o.x, y: o.y } : null;
    if (!pos) {
      const Z = sc.secrets.map(z => z.B).sort((a, b) => b.tx1 - a.tx1), at = sc.niv.at;
      for (const B of Z) {
        for (let tx = B.tx1 + 1; tx <= B.tx2 && !pos; tx++) for (let ty = B.ty2; ty >= B.ty1 && !pos; ty--)
          if (at(tx, ty) === 4 && at(tx, ty + 1) === 1 && at(tx, ty - 1) === 4) pos = { x: tx * 32 + 16, y: (ty + 1) * 32 };
        if (!pos) for (let tx = B.tx1; tx <= B.tx2 && !pos; tx++) for (let ty = B.ty2; ty >= B.ty1 && !pos; ty--)
          if (at(tx, ty) === 4 && at(tx, ty + 1) === 1) pos = { x: tx * 32 + 16, y: (ty + 1) * 32 };
        if (pos) break;
      }
    }
    if (!pos) return null;
    return Object.assign(pos, { cle: sc.niv.cle, pris: (COA.PG.autels || []).includes(sc.niv.cle) });
  };
  COA.prendreAutel = function (sc, A) {
    const PG = COA.PG; A.pris = true; PG.autels = (PG.autels || []).concat(A.cle); PG.fragments = (PG.fragments || 0) + 1; COA.sauver();
    COA.SFX.secret(); sc.burst(A.x, A.y - 26, 40, [190, 140, 255], 220);
    const n = PG.fragments, F = R.AUTEL_FRAGMENTS;
    COA.ui.toast(n >= F ? 'Autel ancien : ' + n + ' fragments ! Un palier gratuit t\'attend dans l\'Évolution de Kaïren' : 'Autel ancien : fragment d\'autel (' + n + '/' + F + ')', true);
  };
  COA.dessinerAutel = function (p, H, tm, A) {
    const x = A.x, y = A.y, D = COA.PROF;
    p.fillStyle = '#3a3346'; p.fillRect(x - 11, y - 18, 22, 18);
    p.fillStyle = '#4d4560'; p.fillRect(x - 14, y - 22, 28, 5); p.fillRect(x - 13, y - 3, 26, 3);
    p.fillStyle = '#2a2433'; p.fillRect(x - 7, y - 15, 2, 10); p.fillRect(x + 5, y - 15, 2, 10);
    p.fillStyle = A.pris ? '#5b4d78' : '#c79bff'; p.fillRect(x - 2, y - 13, 4, 4);
    if (!A.pris) {
      const oy = y - 34 + Math.sin(tm * 2.4) * 3;
      H.ajoute(x, oy, 26, [190, 140, 255], 0.55 + Math.sin(tm * 3) * 0.1, D.OBJETS_HALO);
      p.fillStyle = '#e9dcff'; p.fillRect(x - 4, oy - 4, 8, 8); p.fillStyle = '#a874ff'; p.fillRect(x - 4, oy + 2, 8, 2); p.fillRect(x + 2, oy - 4, 2, 8);
    }
  };

  /* =================================================================
     RUÉE DES BOSS
     ================================================================= */
  COA.ruee = null;
  COA.lancerRuee = function () {
    if (!COA.rueeOuverte()) return;
    const j = COA.jeu; j.repriseBoss = null;
    COA.ruee = { i: 0, liste: COA.ARENES(), temps: 0, hp: null, kills: 0 };
    COA.ui._finRuee = false;
    j._rueeInterne = true; j.startLevel(COA.ruee.liste[0]); j._rueeInterne = false;
  };
  const startLevel0 = P.startLevel;
  P.startLevel = function (cle) {
    const ru = COA.ruee;
    if (ru && !this._rueeInterne) {
      if (!cle || cle === this.niv.cle) return COA.lancerRuee();   // « Recommencer » ou mort : la ruée repart du 1er boss
      COA.ruee = null;                                               // un autre niveau : on quitte la ruée
    }
    startLevel0.call(this, cle);
    if (COA.ruee && this.boss) {
      const r = COA.ruee;
      if (r.hp !== null) { this.pl.hp = Math.min(COA.maxHp(), r.hp + R.RUEE_SOIN); COA.ui.majHUD(); }
      this.time.delayedCall(250, () => COA.ui.toast('Ruée des boss · ' + (r.i + 1) + '/' + r.liste.length, true));
    }
  };
  const debutCombat0 = P.debutCombat;
  P.debutCombat = function () {
    if (COA.ruee) { this.cartesVues = this.cartesVues || {}; this.cartesVues[this.boss.kind] = true; }
    return debutCombat0.call(this);
  };
  const menu0 = P.menu;
  P.menu = function (etat) { COA.ruee = null; return menu0.call(this, etat); };
  const victoire0 = P.victoireBoss;
  P.victoireBoss = function () {
    const r = COA.ruee;
    if (!r) return victoire0.call(this);
    if (this.etat !== 'play') return;
    this.etat = 'clear'; this.physics.world.pause();
    const PG = COA.PG, run = this.run;
    r.temps += run.time; r.hp = this.pl.hp; r.kills += run.kills; r.i++;
    PG.bank += run.cr; COA.sauver();
    if (r.i < r.liste.length) {
      const cam = this.cameras.main, v = COA.calme() ? 0 : 255;
      COA.ui.toast('Boss vaincu ! Au suivant…', true);
      this.time.delayedCall(900, () => cam.fadeOut(400, v, v, v));
      this.time.delayedCall(1350, () => { if (this.etat !== 'clear' || COA.ruee !== r) return; this._rueeInterne = true; this.startLevel(r.liste[r.i]); this._rueeInterne = false; cam.fadeIn(450, v, v, v); });
      return;
    }
    // Ruée terminée
    COA.SFX.triomphe();
    const premiere = !PG.rueeFaite, record = !PG.rueeBest || r.temps < PG.rueeBest;
    if (premiere) { PG.rueeFaite = true; PG.bank += R.RUEE_PRIME; }
    if (record) PG.rueeBest = r.temps;
    COA.sauver(); COA.ruee = null;
    $('cT').textContent = COA.fmt(r.temps); $('cC').textContent = '+' + (premiere ? R.RUEE_PRIME : 0); $('cK').textContent = r.kills;
    $('cRl').textContent = 'Boss vaincus'; $('cR').textContent = r.liste.length + '/' + r.liste.length;
    $('clrT').textContent = 'Ruée terminée !';
    $('clrSub').textContent = (premiere ? 'Les 11 boss sont tombés : tenue « Champion de la Ruée » débloquée et +' + R.RUEE_PRIME + ' éclats ! ' : '') + (record ? 'Nouveau record de ruée.' : 'Record : ' + COA.fmt(PG.rueeBest));
    $('cMed').textContent = '';
    $('cBoss').classList.add('hide'); $('cShop').classList.remove('gh');
    COA.ui._finRuee = true; COA.ui.show('sClear');
  };

  /* =================================================================
     BOUTONS DÉPLAÇABLES AU DOIGT
     ================================================================= */
  const MOBILES = ['bD', 'bA', 'bJ', 'joy'];
  COA.placerBoutons = function () {
    const pos = COA.boutons.pos || {};
    for (const id of MOBILES) { const e = $(id), p = pos[id]; if (e) e.style.transform = p ? 'translate(' + p[0] + 'px,' + p[1] + 'px)' : ''; }
  };
  let glisse = null;
  function debutDeplacer() {
    document.body.classList.add('deplace'); $('sBoutons').classList.add('hide'); $('barDeplace').classList.remove('hide');
  }
  function finDeplacer() {
    document.body.classList.remove('deplace'); $('barDeplace').classList.add('hide'); $('sBoutons').classList.remove('hide'); COA.sauver();
    dispatchEvent(new Event('resize'));
  }
  document.addEventListener('pointerdown', e => {
    if (!document.body.classList.contains('deplace')) return;
    const el = e.target.closest('.tb, #joy'); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    const p = (COA.boutons.pos || {})[el.id] || [0, 0];
    glisse = { el, id: el.id, x0: e.clientX, y0: e.clientY, p0: p.slice(), pid: e.pointerId };
    el.classList.add('glisse');
  }, true);
  document.addEventListener('pointermove', e => {
    if (!glisse || e.pointerId !== glisse.pid) return;
    e.preventDefault();
    const dx = Math.round(glisse.p0[0] + e.clientX - glisse.x0), dy = Math.round(glisse.p0[1] + e.clientY - glisse.y0);
    COA.boutons.pos = Object.assign({}, COA.boutons.pos, { [glisse.id]: [dx, dy] }); COA.placerBoutons();
  }, true);
  const lacher = e => { if (!glisse || e.pointerId !== glisse.pid) return; glisse.el.classList.remove('glisse'); glisse = null; e.stopPropagation(); };
  document.addEventListener('pointerup', lacher, true); document.addEventListener('pointercancel', lacher, true);


  /* =================================================================
     SAUVEGARDE EXPORTABLE : un code texte qui contient toute la progression
     (pour passer de Safari à l'app de l'écran d'accueil, changer d'appareil, ou m'envoyer une partie)
     ================================================================= */
  const somme = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  COA.exporterSauvegarde = function () {
    const json = JSON.stringify({ v: 1, PG: COA.PG, muted: COA.muted, ver: COA.VERSION });
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return 'COA1-' + somme(b64) + '-' + b64;
  };
  COA.lireCode = function (code) {
    const m = String(code || '').replace(/\s+/g, '').match(/^COA1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/);
    if (!m) return { err: 'Ce texte n\'est pas un code de sauvegarde (il commence par COA1-).' };
    if (somme(m[2]) !== m[1]) return { err: 'Le code est incomplet ou abîmé : recopie-le en entier.' };
    try { const d = JSON.parse(decodeURIComponent(escape(atob(m[2])))); if (!d.PG || typeof d.PG !== 'object') throw 0; return { d }; }
    catch (e) { return { err: 'Le code est illisible.' }; }
  };
  const resumePG = PG => {
    const niv = Object.values(PG.niv || {}).filter(e => e.fait).length;
    return niv + ' niveaux et boss terminés · ' + (PG.bank || 0) + ' éclats · ' + (PG.runes || []).length + ' fragments';
  };
  COA.importerSauvegarde = function (d) {
    const ancien = COA.PG;
    localStorage.setItem('cloche-oublies-v1', JSON.stringify({ PG: d.PG, muted: !!d.muted, boutons: COA.boutons }));
    COA.charger();
    if (!COA.PG || !COA.PG.niv) { COA.PG = ancien; COA.sauver(); return false; }
    COA.sauver(); return true;
  };

  /* =================================================================
     Branchement des écrans (appelé une fois l'interface prête)
     ================================================================= */
  const initInterface0 = COA.initInterface;
  COA.initInterface = function () {
    initInterface0();
    const on = (id, f) => $(id).addEventListener('click', f), ui = COA.ui;
    // Journal des morts
    let retourJ = 'sPause';
    const ouvrirJ = depuis => () => { retourJ = depuis; afficherJournal(); ui.show('sJournal'); };
    on('pJournal', ouvrirJ('sPause')); on('tJournal', ouvrirJ('sTitle'));
    on('jrnRetour', () => ui.show(retourJ));
    on('jrnCopier', () => {
      const t = COA.texteJournal();
      const ok = () => ui.toast('Journal copié : colle-le dans ta conversation avec Claude', true);
      try { navigator.clipboard.writeText(t).then(ok, () => { $('jrnTexte').value = t; $('jrnTexte').classList.remove('hide'); $('jrnTexte').select(); }); }
      catch (e) { $('jrnTexte').value = t; $('jrnTexte').classList.remove('hide'); }
    });
    on('jrnEffacer', () => {
      if ($('jrnEffacer').dataset.sur !== '1') { $('jrnEffacer').dataset.sur = '1'; $('jrnEffacer').textContent = 'Toucher encore pour effacer'; return; }
      journal = []; sauverJ(); $('jrnEffacer').dataset.sur = ''; $('jrnEffacer').textContent = 'Effacer le journal'; afficherJournal();
    });
    // Sauvegarde exportable
    let codeLu = null;
    const ouvrirSauv = () => { codeLu = null; $('svCode').value = COA.exporterSauvegarde(); $('svInfo').textContent = 'Cette partie : ' + resumePG(COA.PG); $('svColler').value = ''; $('svMsg').textContent = ''; $('svCharger').textContent = 'Charger ce code'; ui.show('sSauvegarde'); };
    on('tSauv', ouvrirSauv); on('svRetour', () => ui.show('sTitle'));
    on('svCopier', () => {
      const t = $('svCode').value;
      try { navigator.clipboard.writeText(t).then(() => ui.toast('Code copié', true), () => { $('svCode').select(); ui.toast('Sélectionne le code et copie-le'); }); }
      catch (e) { $('svCode').select(); }
    });
    on('svPartager', () => { const t = $('svCode').value; if (navigator.share) navigator.share({ title: 'Sauvegarde Cloche des Oubliés', text: t }).catch(() => {}); else $('svCopier').click(); });
    $('svColler').addEventListener('input', () => { codeLu = null; $('svMsg').textContent = ''; $('svCharger').textContent = 'Charger ce code'; });
    on('svColle', () => { try { navigator.clipboard.readText().then(t => { $('svColler').value = t; $('svColler').dispatchEvent(new Event('input')); }, () => ui.toast('Colle le code à la main dans la case')); } catch (e) { ui.toast('Colle le code à la main dans la case'); } });
    on('svCharger', () => {
      const r = COA.lireCode($('svColler').value);
      if (r.err) { $('svMsg').textContent = r.err; codeLu = null; return; }
      if (!codeLu) { codeLu = r.d; $('svMsg').textContent = 'Code valide : ' + resumePG(r.d.PG) + '. Il remplacera ta partie actuelle (' + resumePG(COA.PG) + '). Touche encore pour confirmer.'; $('svCharger').textContent = 'Confirmer le remplacement'; return; }
      const ok = COA.importerSauvegarde(codeLu); codeLu = null;
      if (ok) { ui.toast('Sauvegarde chargée !', true); ouvrirSauv(); if (COA.preparerTenues) COA.preparerTenues(); }
      else $('svMsg').textContent = 'Échec du chargement : ta partie actuelle est conservée.';
    });
    // Ruée des boss
    on('goRuee', () => { COA.audioOn(); COA.lancerRuee(); });
    // Réglages : zoom et confort
    $('zooms').addEventListener('click', e => { const b = e.target.closest('button[data-z]'); if (!b) return; COA.boutons.zoom = +b.dataset.z; COA.sauver(); majReglages(); dispatchEvent(new Event('resize')); });
    $('volMus').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; COA.boutons.musique = +b.dataset.v; COA.sauver(); majReglages(); });
    $('volEff').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; COA.boutons.effets = +b.dataset.v; COA.sauver(); COA.majVolumes && COA.majVolumes(); majReglages(); COA.SFX.dj && COA.SFX.dj(); });
    on('calme', () => { COA.boutons.calme = !COA.boutons.calme; COA.sauver(); majReglages(); });
    on('btnDeplacer', debutDeplacer);
    on('depOk', finDeplacer);
    on('depReset', () => { COA.boutons.pos = {}; COA.placerBoutons(); });
    COA.placerBoutons();
  };
  function majReglages() {
    document.querySelectorAll('#zooms button').forEach(b => b.classList.toggle('on', +b.dataset.z === (COA.boutons.zoom || 100)));
    document.querySelectorAll('#volMus button').forEach(b => b.classList.toggle('on', +b.dataset.v === (COA.boutons.musique ?? 100)));
    document.querySelectorAll('#volEff button').forEach(b => b.classList.toggle('on', +b.dataset.v === (COA.boutons.effets ?? 100)));
    $('calme').textContent = COA.boutons.calme ? 'Activé' : 'Désactivé'; $('calme').classList.toggle('on', !!COA.boutons.calme);
  }
  COA.majReglages = majReglages;

  // Écrans à mettre à jour à chaque affichage
  const rafraichir0 = COA.ui.rafraichir;
  COA.ui.rafraichir = function () {
    rafraichir0();
    const r = COA.ruee, b = $('goRuee');
    if (b) { const ok = COA.rueeOuverte(); b.disabled = !ok; b.textContent = ok ? 'Ruée des boss' + (COA.PG.rueeBest ? ' · record ' + COA.fmt(COA.PG.rueeBest) : '') : 'Ruée des boss 🔒'; }
    if (r) { $('deadSub').textContent = 'La ruée s\'arrête au boss ' + (r.i + 1) + '/' + r.liste.length + '. Elle recommence depuis le premier boss.'; $('dRetry').textContent = 'Recommencer la ruée'; }
    else $('dRetry').textContent = 'Reprendre au point de sauvegarde';
    $('pRestart').textContent = r ? 'Recommencer la ruée' : 'Recommencer le niveau';
    majReglages();
  };
})();
