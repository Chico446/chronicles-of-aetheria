/* =====================================================================
   ÉCRAN PROGRESSION (tout ce qui reste à trouver) et FORMULAIRE D'AVIS
   intégré (aucun serveur : le texte part par le menu Partager de l'iPhone,
   ou est copié ; si COA.AVIS_URL est rempli, l'ancien formulaire en ligne reste utilisé).
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- Calcul de la progression ---------- */
  COA.progression = function () {
    const PG = COA.PG, L = [];
    let pts = 0, max = 0;
    const compte = (ok, poids) => { max += poids || 1; if (ok) pts += poids || 1; };
    for (const n of COA.NIVEAUX) {
      const e = COA.etatNiveau(n.cle), arene = !!n.arene, objs = COA.lireNiveau(n.cle).objets || [];
      const runes = COA.runesDuNiveau(n.cle), nr = runes.filter(id => PG.runes.includes(id)).length;
      const aRel = objs.some(o => o.type === 'relique'), aSig = objs.some(o => o.type === 'signature');
      const l = {
        cle: n.cle, titre: arene ? 'Boss · ' + n.arene : 'Niveau ' + n.n + ' · ' + n.nom, arene, fait: !!e.fait, med: e.med || 0,
        runes: runes.length ? nr + '/' + runes.length : '', autel: !arene && (PG.autels || []).includes(n.cle),
        relique: aRel ? (PG.reliques || []).includes(n.cle) : null, signature: aSig ? (PG.signatures || []).includes(n.cle) : null
      };
      compte(l.fait, 3); compte(l.med >= 3, 1); compte(l.med >= 1, 1);
      if (runes.length) compte(nr === runes.length, 1);
      if (!arene) compte(l.autel, 1);
      if (aRel) compte(l.relique, 2);
      if (aSig) compte(l.signature, 1);
      L.push(l);
    }
    const capas = (COA.CAPACITES || []).map(c => ({ nom: c.nom, desc: c.desc, ok: COA.aCapacite(c.id), boss: c.bossNom, cle: !!c.cle }));
    const tenues = (PG.tenues || []).length;
    return { L, capas, pct: Math.floor(100 * pts / Math.max(1, max)), reliques: (PG.reliques || []).length, tenues };
  };

  function afficher() {
    const S = COA.progression(), ICO = ['·', '🥉', '🥈', '🥇'];
    $('prgTotal').textContent = 'Jeu complété à ' + S.pct + ' % · reliques ' + S.reliques + '/' + (COA.RELIQUES_TOTAL || 11) + ' · capacités ' + S.capas.filter(c => c.ok).length + '/' + S.capas.length;
    $('prgNiv').innerHTML = '<tr><th></th><th>Médaille</th><th>Fragments</th><th>Autel</th><th>Passage</th><th>Relique</th></tr>' + S.L.map(l =>
      `<tr class="${l.fait ? '' : 'off'}"><td>${echap(l.titre)}</td><td>${l.fait ? ICO[l.med] : '—'}</td><td>${l.runes || ''}</td><td>${l.arene ? '' : l.autel ? '✓' : '·'}</td><td>${l.signature === null ? '' : l.signature ? '✓' : '·'}</td><td>${l.relique === null ? '' : l.relique ? '✓' : '·'}</td></tr>`).join('');
    $('prgCapa').innerHTML = S.capas.map(c => `<li class="${c.ok ? 'ok' : ''}"><b>${c.ok ? '✦' : '🔒'} ${echap(c.nom)}</b> <small>${c.ok ? echap(c.desc) : 'bats ' + echap(c.boss)}${c.cle ? ' · ouvre des salles de relique' : ''}</small></li>`).join('');
  }

  /* ---------- Formulaire d'avis ---------- */
  const QUESTIONS = [
    { id: 'plaisir', q: 'Tu t\'es amusé ?', n: ['Pas du tout', 'Bof', 'Oui', 'Beaucoup', 'Énormément'] },
    { id: 'difficulte', q: 'La difficulté ?', n: ['Trop facile', 'Facile', 'Juste bien', 'Difficile', 'Trop dure'] },
    { id: 'commandes', q: 'Les commandes tactiles ?', n: ['Pénibles', 'Moyennes', 'Correctes', 'Bonnes', 'Parfaites'] },
    { id: 'clarte', q: 'Tu comprenais quoi faire ?', n: ['Jamais', 'Rarement', 'Souvent', 'Presque toujours', 'Toujours'] },
    { id: 'envie', q: 'Envie de continuer à jouer ?', n: ['Non', 'Peu', 'Un peu', 'Oui', 'Carrément'] }
  ];
  let rep = {}, retour = 'sTitle';
  function ouvrirAvis(depuis) {
    retour = depuis || 'sTitle'; rep = {};
    $('avQ').innerHTML = QUESTIONS.map(Q => `<div class="avq"><span>${Q.q}</span><div class="diffs" data-q="${Q.id}">${Q.n.map((t, i) => `<button data-v="${i + 1}">${t}</button>`).join('')}</div></div>`).join('');
    $('avPlus').value = ''; $('avMoins').value = ''; $('avMsg').textContent = '';
    COA.ui.show('sAvis');
  }
  COA.texteAvis = function () {
    const j = COA.jeu, S = COA.progression();
    const lignes = ['Avis sur La Cloche des Oubliés · ' + COA.VERSION, ''];
    for (const Q of QUESTIONS) lignes.push(Q.q + ' ' + (rep[Q.id] ? Q.n[rep[Q.id] - 1] + ' (' + rep[Q.id] + '/5)' : '—'));
    lignes.push('', 'Ce que j\'ai préféré : ' + ($('avPlus').value.trim() || '—'), 'Ce qui m\'a gêné : ' + ($('avMoins').value.trim() || '—'), '');
    lignes.push('Progression : ' + S.pct + ' % · niveaux finis ' + S.L.filter(l => l.fait).length + '/' + S.L.length + ' · difficulté ' + (COA.PG.difficulte || 'normal') + ' · dernier niveau ' + (j && j.niv ? j.niv.cle : '-'));
    lignes.push('Appareil : ' + navigator.userAgent.slice(0, 140) + ' · écran ' + innerWidth + '×' + innerHeight);
    if (COA.texteJournal) lignes.push('', COA.texteJournal().split('\nDétail')[0]);
    return lignes.join('\n');
  };

  const init0 = COA.initInterface;
  COA.initInterface = function () {
    init0();
    const on = (id, f) => $(id).addEventListener('click', f), ui = COA.ui;
    on('tProg', () => { afficher(); ui.show('sProgression'); });
    on('prgRetour', () => ui.show('sTitle'));
    // les boutons « Donner mon avis » ouvrent le formulaire intégré (sauf si un formulaire en ligne est configuré)
    document.querySelectorAll('.avis').forEach(b => b.addEventListener('click', e => {
      if (COA.AVIS_URL) return;
      e.stopImmediatePropagation();
      const ouvert = ['sPause', 'sClear', 'sTitle'].find(id => !$(id).classList.contains('hide'));
      ouvrirAvis(ouvert);
    }, true));
    $('avQ').addEventListener('click', e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const g = b.parentElement; rep[g.dataset.q] = +b.dataset.v;
      g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
    on('avEnvoyer', () => {
      const t = COA.texteAvis();
      if (navigator.share) { navigator.share({ title: 'Avis Cloche des Oubliés', text: t }).then(() => $('avMsg').textContent = 'Merci !', () => {}); return; }
      try { navigator.clipboard.writeText(t).then(() => $('avMsg').textContent = 'Avis copié : colle-le dans un message pour le développeur. Merci !', () => $('avMsg').textContent = 'Copie impossible ici.'); }
      catch (err) { $('avMsg').textContent = 'Copie impossible ici.'; }
    });
    on('avRetour', () => ui.show(retour));
  };
  COA.ouvrirAvis = ouvrirAvis;
})();
