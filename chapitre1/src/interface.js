/* =====================================================================
   INTERFACE (HTML) : HUD, menus, écran d'évolution, messages.
   Ces écrans sont en HTML/CSS par-dessus le jeu Phaser : c'est plus
   simple à modifier et plus net sur iPhone.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const SCR = ['sTitle', 'sSelect', 'sShop', 'sPause', 'sDead', 'sClear', 'sHelp', 'sBoss', 'sBoutons', 'sJournal', 'sSauvegarde', 'sProgression', 'sAvis', 'sPerso'];
  const HEART = '<svg viewBox="0 0 20 18"><path d="M10 17 2 9a4.6 4.6 0 0 1 8-6 4.6 4.6 0 0 1 8 6z" fill="FILL" stroke="#ff8aa0" stroke-width="1.2"/></svg>';
  let lastSec = -1, toastT = null;
  const jeu = () => COA.jeu;

  const ui = COA.ui = {
    show(id) {
      if (id === 'sSelect') { ui._sel = undefined; ui._carteCentree = false; }
      SCR.forEach(s => $(s).classList.toggle('hide', s !== id));
      const playing = !id;
      $('hud').classList.toggle('hide', !(playing || id === 'sPause'));
      $('pad').classList.toggle('hide', !playing && id !== 'sBoutons');
      document.body.classList.toggle('apercu', id === 'sBoutons');
      if (playing || id === 'sBoutons') requestAnimationFrame(() => dispatchEvent(new Event('resize'))); // recentre le joystick une fois visible
      $('bossbar').classList.toggle('hide', !(jeu() && jeu().boss && (playing || id === 'sPause')));
      $('prog').classList.toggle('hide', !(jeu() && !jeu().boss && jeu().portail && (playing || id === 'sPause')));
      if (id) { ui.rafraichir(); const b = $(id).querySelector('.b'); if (b && !COA.isTouch) setTimeout(() => b.focus(), 30); }
    },
    toast(msg, gold) {
      const t = $('toast'); t.textContent = msg; t.classList.toggle('gold', !!gold); t.classList.add('on');
      clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1900);
    },
    majHUD() {
      const j = jeu(); if (!j || !j.pl) return;
      let h = ''; for (let i = 0; i < COA.maxHp(); i++) h += HEART.replace('FILL', i < j.pl.hp ? '#ff4d6d' : 'rgba(40,20,30,.6)');
      $('hearts').innerHTML = h;
      $('hc').textContent = j.run.cr;
      $('hr').textContent = j.runes.filter(r => r.got).length + '/' + j.runes.length;
    },
    // Jauge d'énergie : une case par charge, remplie selon la recharge
    majEnergie() {
      const j = jeu(); if (!j || !j.pl) return;
      const n = COA.maxEnergie(), el = $('energie');
      if (el.children.length !== n) el.innerHTML = '<i><b></b></i>'.repeat(n);
      const en = j.pl.en, cles = Math.round(en * 50);
      if (cles === ui._enCle) return; ui._enCle = cles;
      [...el.children].forEach((c, i) => { const f = COA.clamp(en - i, 0, 1); c.firstChild.style.width = (f * 100) + '%'; c.classList.toggle('plein', f >= 1); });
    },
    energieVide() { const el = $('energie'); el.classList.remove('vide'); void el.offsetWidth; el.classList.add('vide'); },
    // Barre de progression du niveau (sauvegardes, portail, position de Kaïren)
    preparerProg() {
      const j = jeu(), P = $('prog'); if (!j || !j.portail) return;
      const fin = j.portail.x; ui._progFin = fin; ui._progV = -1;
      P.querySelectorAll('s').forEach(e => e.remove());
      for (const c of j.cps) { const e = document.createElement('s'); e.style.left = (100 * c.x / fin) + '%'; P.appendChild(e); }
      const f = document.createElement('s'); f.className = 'fin'; f.style.left = 'calc(100% - 3px)'; P.appendChild(f);
    },
    majProg() {
      const j = jeu(); if (!j || !j.portail || !ui._progFin) return;
      const v = Math.round(1000 * COA.clamp((j.pl.x + j.pl.w / 2) / ui._progFin, 0, 1)); if (v === ui._progV) return; ui._progV = v;
      $('progBar').style.width = (v / 10) + '%'; $('progK').style.left = (v / 10) + '%';
    },
    majChrono() { ui.majProg(); const j = jeu(), s = Math.floor(j.run.time); if (s !== lastSec) { lastSec = s; $('ht').textContent = COA.fmt(j.run.time); } },
    debutNiveau() {
      lastSec = -1; ui._enCle = -1; ui.preparerProg(); ui.show(null); ui.majHUD(); ui.majEnergie();
      // Sans la cloche (quai principal) : pas de bouton CLOCHE ni ONDE, pas de jauge de Résonance
      const c = jeu().niv && jeu().niv.cle, pw = p => !c || COA.pouvoir(c, p);
      $('bA').classList.toggle('hide', !pw('coup')); $('bD').classList.toggle('hide', !pw('onde')); $('energie').classList.toggle('hide', !pw('onde'));
    },
    ecranVictoire(run, runesNiveau, runesTotal, cle) {
      const info = COA.infoNiveau(cle), boss = !!info.arene, suiv = COA.niveauSuivant(cle);
      $('cT').textContent = COA.fmt(run.time); $('cC').textContent = '+' + (run.gain !== undefined ? run.gain : run.cr); $('cK').textContent = run.kills;
      $('clrT').textContent = boss ? ((COA.persoActif && COA.persoActif().nom) || 'Kaïren') + ' triomphe !' : 'Niveau terminé';
      $('cRl').textContent = boss ? 'Vie restante' : 'Fragments de mémoire';
      $('cR').textContent = boss ? jeu().pl.hp + '/' + COA.maxHp() : runesNiveau + '/' + runesTotal;
      $('clrSub').textContent = boss ? info.arene + ' est vaincu !'
        : runesNiveau < runesTotal ? 'Des fragments de mémoire sont encore cachés dans ce niveau…' : 'Tous les fragments de mémoire de ce niveau sont retrouvés.';
      if (run.notes && run.notes.length) $('clrSub').textContent += ' · ' + run.notes.join(' · ');
      // Médaille de temps
      const S = COA.seuilsMedailles(cle), m = run.med || 0, best = (COA.etatNiveau(cle).med || 0);
      const ICO = ['', '🥉', '🥈', '🥇'];
      $('cMed').innerHTML = (m ? ICO[m] + ' Médaille ' + COA.NOMS_MEDAILLES[m - 1] : 'Pas de médaille cette fois') + (m < 3 ? ' <small>· ' + ['Bronze', 'Argent', 'Or'][m] + ' en ' + COA.fmt(S[m]) + (best > m ? ' · ta meilleure : ' + ICO[best] : '') + '</small>' : '');
      ui._finRuee = false;
      ui._suivant = suiv ? suiv.cle : null;
      $('cBoss').textContent = suiv ? (suiv.arene ? 'Affronter le boss' : 'Niveau ' + suiv.n + ' · ' + suiv.nom) : 'Niveau suivant';
      $('cBoss').classList.toggle('hide', !suiv);
      $('cShop').classList.toggle('gh', !!suiv);
      ui.show('sClear');
    },
    // Boss : carte d'annonce et barre de vie
    carteBoss(suite, kind) {
      const B = (COA.BOSS_INFO || {})[kind || 'geolier'];
      if (B) { $('bossNom').textContent = B.nom; $('bossConseils').innerHTML = B.conseils.map(c => '<li>' + c + '</li>').join(''); ui.imageBoss($('bossImg'), kind || 'geolier', 2); }
      ui._suiteBoss = suite; ui.show('sBoss');
    },
    // Image d'un boss (feuille de sprites intégrée) dans un élément HTML
    imageBoss(e, kind, z) {
      const B = (COA.BOSS_INFO || {})[kind], G = B && B.image && B.image();
      if (!G) { e.style.backgroundImage = ''; return; }
      e.style.backgroundImage = 'url(' + G.png + ')'; e.style.backgroundSize = (G.l * G.n * z) + 'px ' + (G.h * z) + 'px'; e.style.backgroundPosition = (-G.i * G.l * z) + 'px 0';
      if (e.tagName === 'EM') { e.style.width = G.l * z + 'px'; e.style.height = G.h * z + 'px'; e.style.marginLeft = (-G.l * z / 2) + 'px'; }
    },
    barreBoss(b) { ui.majBarreBoss(b); },
    majBarreBoss(b) { if (b) $('bossfill').style.width = (100 * b.pv / b.max) + '%'; },
    // Carte du monde : un nœud par niveau, un petit nœud par boss, une fiche pour le nœud choisi
    carteMonde() {
      const C = $('carte'); if (!C) return;
      const L = COA.NIVEAUX.filter(n => window.TileMaps && TileMaps[n.cle]);
      const PAS = 132, X0 = 60, W = X0 * 2 + PAS * (L.filter(n => !n.arene).length - 1) + 40;
      let i = -1; const pos = L.map(n => { if (!n.arene) i++; const x = X0 + i * PAS + (n.arene ? 62 : 0), y = n.arene ? 88 + Math.sin(i * 1.3 + 0.9) * 30 - 26 : 88 + Math.sin(i * 1.3) * 30; return { n, x, y }; });
      if (ui._sel === undefined) { const k = L.findIndex(n => COA.niveauOuvert(n.cle) && !COA.etatNiveau(n.cle).fait); ui._sel = k < 0 ? L.length - 1 : k; }
      const chemin = pos.map((p, k) => (k ? 'L' : 'M') + p.x + ' ' + p.y).join(' ');
      let h = `<div class="mc" style="width:${W}px"><svg width="${W}" height="176"><path d="${chemin}" fill="none" stroke="rgba(255,211,110,.45)" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/></svg>`;
      pos.forEach((p, k) => {
        const n = p.n, M = (COA.MONDES_PX || {})[n.monde], ouvert = COA.niveauOuvert(n.cle), fait = COA.etatNiveau(n.cle).fait;
        const art = !n.arene && M ? `background-image:url(${M.fonds[M.fonds.length - 1]}),linear-gradient(180deg,${M.config.ciel[0]},${M.config.ciel[1]});` : !n.arene ? 'background-image:linear-gradient(180deg,#0e2c2a,#14301f 70%,#3d8a4b);' : '';
        const boss = n.arene ? (((COA.lireNiveau(n.cle).objets || []).find(o => COA.BOSS_INFO[o.type]) || {}).type || '') : '';
        h += `<button class="nd${n.arene ? ' boss' : ''}${fait ? ' fait' : ''}${k === ui._sel ? ' sel' : ''}" data-sel="${k}" style="left:${p.x}px;top:${p.y}px;${art}" ${ouvert ? '' : 'disabled'} aria-label="${n.nom}">${n.arene ? '<em data-boss="' + boss + '"></em>' : '<b>' + (fait ? '✓' : n.n) + '</b><span>' + n.nom.replace(/^(Le |La |Les |L')/, '') + '</span>'}</button>`;
      });
      C.innerHTML = h + '</div>';
      C.querySelectorAll('em[data-boss]').forEach(e => ui.imageBoss(e, e.dataset.boss, 1));
      if (!ui._carteCentree) { ui._carteCentree = true; requestAnimationFrame(() => { C.scrollLeft = Math.max(0, pos[ui._sel].x - C.clientWidth / 2); }); }
      // fiche du nœud choisi
      const n = L[ui._sel], e = COA.etatNiveau(n.cle), ouvert = COA.niveauOuvert(n.cle);
      const runes = COA.runesDuNiveau(n.cle), nr = runes.filter(id => COA.PG.runes.includes(id)).length;
      const titre = n.arene ? 'Boss · ' + n.arene : 'Niveau ' + n.n + ' · ' + n.nom;
      const detail = !ouvert ? 'Termine le niveau précédent pour l\'ouvrir'
        : e.fait ? (n.arene ? 'Vaincu · record ' : 'Record ') + COA.fmt(e.best) + ' ' + ['', '🥉', '🥈', '🥇'][e.med || 0] + ((e.med || 0) < 3 ? ' · ' + ['bronze', 'argent', 'or'][e.med || 0] + ' en ' + COA.fmt(COA.seuilsMedailles(n.cle)[e.med || 0]) : '') + (runes.length ? ' · fragments ' + nr + '/' + runes.length + ((COA.PG.runesPrimes || []).includes(n.cle) ? ' ✓' : '') : '') + (!n.arene && (COA.PG.autels || []).includes(n.cle) ? ' · autel ✓' : '') + (COA.texteCapacite ? COA.texteCapacite(n.cle) : '')
        : n.arene ? n.nom + ' · le boss t\'attend' + (COA.texteCapacite ? COA.texteCapacite(n.cle) : '') : 'Jamais terminé' + (runes.length ? ' · ' + runes.length + ' fragments de mémoire cachés' : '');
      $('carteInfo').innerHTML = `<div class="tx"><b>${titre}</b><small>${detail}</small></div><button class="b" data-niv="${n.cle}" ${ouvert ? '' : 'disabled'}>${n.arene ? 'Combattre' : e.fait ? 'Rejouer' : 'Jouer'}</button>`;
      // difficulté
      $('diffs').innerHTML = Object.entries(COA.R.DIFFICULTES).map(([id, d]) => `<button data-diff="${id}" class="${(COA.PG.difficulte || 'normal') === id ? 'on' : ''}">${d.nom}</button>`).join('') + '<small>' + ({ facile: '+2 cœurs, boss moins résistants', normal: 'Le jeu tel qu\'il est pensé', difficile: 'Boss plus résistants, ennemis +1 PV, pas de soin aux sauvegardes' })[COA.PG.difficulte || 'normal'] + '</small>';
    },
    // Ancienne liste des niveaux (gardée cachée, au cas où)
    listeNiveaux() {
      ui.carteMonde();
      const L = $('lvList'); if (!L) return;
      L.innerHTML = COA.NIVEAUX.filter(n => window.TileMaps && TileMaps[n.cle]).map(n => {
        const e = COA.etatNiveau(n.cle), ouvert = COA.niveauOuvert(n.cle), M = (COA.MONDES_PX || {})[n.monde];
        const titre = n.arene ? 'Boss · ' + n.nom : n.n + ' · ' + n.nom;
        const runes = (COA.lireNiveau(n.cle).objets || []).filter(o => o.type === 'rune').map(o => COA.prop(o.o, 'id', ''));
        const nr = runes.filter(id => COA.PG.runes.includes(id)).length;
        const detail = !ouvert ? (n.arene ? 'Termine le niveau précédent pour l\'affronter' : 'Termine le niveau précédent')
          : e.fait ? (n.arene ? 'Vaincu · record ' : 'Record ') + COA.fmt(e.best) + (runes.length ? ' · fragments ' + nr + '/' + runes.length : '')
          : n.arene ? 'Le boss t\'attend' : 'Jamais terminé';
        const art = M ? `style="background-image:url(${M.fonds[M.fonds.length - 1]}),url(${M.fonds[0]}),linear-gradient(180deg,${M.config.ciel[0]},${M.config.ciel[1]})"` : '';
        return `<button class="card${n.arene ? ' lb' : ''}${M ? ' monde' : ''}" data-niv="${n.cle}" ${ouvert ? '' : 'disabled'}><div class="art" ${art}><i></i>${n.arene ? '<em data-boss="' + (((COA.lireNiveau(n.cle).objets || []).find(o => COA.BOSS_INFO[o.type]) || {}).type || '') + '"></em>' : ''}</div><div class="tx"><b>${titre}</b><small>${detail}</small></div></button>`;
      }).join('');
      L.querySelectorAll('em[data-boss]').forEach(e => ui.imageBoss(e, e.dataset.boss, 1));
    },
    keysHTML() {
      return COA.isTouch ?
        '<span><kbd>Joystick</kbd></span><span>Se déplacer : pose le pouce à gauche de l\'écran et incline-le</span><span><kbd>SAUT</kbd></span><span>Sauter · 2e appui en l\'air : Marche d\'onde (la cloche crée une marche sous tes pieds) · maintenir : saut plus haut</span><span><kbd>CLOCHE</kbd></span><span>Frapper avec la cloche · 3 appuis rapides : 3e coup plus fort</span><span><kbd>ONDE</kbd></span><span>Onde de choc : te propulse, repousse et blesse les ennemis proches, invulnérable · coûte 1 charge de Résonance (jauge cyan, qui se recharge toute seule)</span><span><kbd>II</kbd></span><span>Pause</span>' :
        '<span><kbd>← →</kbd> <kbd>Q D</kbd></span><span>Se déplacer</span><span><kbd>Espace</kbd> <kbd>Z</kbd> <kbd>↑</kbd></span><span>Sauter · 2e appui en l\'air : Marche d\'onde (la cloche crée une marche sous tes pieds) · maintenir : saut plus haut</span><span><kbd>X</kbd> <kbd>J</kbd></span><span>Frapper avec la cloche · 3 appuis rapides : 3e coup plus fort</span><span><kbd>C</kbd> <kbd>K</kbd> <kbd>Maj</kbd></span><span>Onde de choc : te propulse, repousse et blesse les ennemis proches, invulnérable · coûte 1 charge de Résonance (jauge cyan, qui se recharge toute seule)</span><span><kbd>Échap</kbd> <kbd>P</kbd></span><span>Pause</span>';
    },
    listeTenues() {
      const PG = COA.PG, act = COA.tenueActive();
      if (!Object.keys(COA.TENUES_IMG).length && COA.preparerTenues) COA.preparerTenues(() => ui.listeTenues());
      $('tenues').innerHTML = COA.TENUES.map(t => {
        const a = COA.TENUES_IMG[t.id], ok = COA.tenuePossedee(t), on = t.id === act.id;
        const info = t.boss ? 'Offerte : bats ' + ((COA.infoNiveau(t.boss) || {}).arene || 'le boss').replace(/^L/, 'l') : t.prix ? t.prix + ' éclats' : 'Tenue de départ';
        const btn = on ? '<button class="b gh" disabled>Portée</button>'
          : ok ? `<button class="b" data-tenue="${t.id}">Porter</button>`
          : t.boss ? '<button class="b gh" disabled>Verrouillée</button>'
          : `<button class="b" data-tenue="${t.id}" ${PG.bank < t.prix ? 'disabled' : ''}>Acheter · ${t.prix}</button>`;
        return `<div class="ten${on ? ' on' : ''}">${a ? `<img src="${a.apercu}" alt="">` : '<div style="height:96px"></div>'}<b>${t.nom}</b><small>${info}</small>${btn}</div>`;
      }).join('');
    },
    rafraichir() {
      const PG = COA.PG;
      document.querySelectorAll('.bk').forEach(e => e.textContent = PG.bank);
      ui.listeNiveaux();
      const F = COA.R.AUTEL_FRAGMENTS, fr = PG.fragments || 0, gratuit = fr >= F;
      $('ups').innerHTML = (fr || (PG.autels || []).length ? `<div class="frag">Fragments d'autel : <b>${fr}/${F}</b>${gratuit ? ' · touche « Gratuit » pour un palier offert' : ' · trouve les autels cachés dans les passages secrets'}</div>` : '') + COA.AMELIORATIONS.map(u => {
        const lv = PG.upg[u.id] || 0, mx = lv >= u.max, cost = mx ? 0 : u.c[lv];
        return `<div class="up"><div><b>${u.n}</b><span class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${u.d}</small></div><div>${gratuit && !mx ? `<button class="b gratuit" data-g="${u.id}">Gratuit</button> ` : ''}<button class="b${mx ? ' gh' : ''}" data-u="${u.id}" ${mx || PG.bank < cost ? 'disabled' : ''}>${mx ? 'Maximum' : 'Acheter · ' + cost}</button></div></div>`;
      }).join('');
      ui.listeTenues();
      $('deadSub').textContent = jeu() && jeu().boss ? (jeu().boss.phase >= 2 ? 'Tu reprendras le combat à la phase ' + jeu().boss.phase + '.' : 'Le combat contre le boss recommence depuis le début.') : 'Les éclats ramassés depuis le début du niveau sont conservés.';
      $('pMute').textContent = 'Son : ' + (COA.muted ? 'coupé' : 'activé');
      $('keys1').innerHTML = $('keys2').innerHTML = ui.keysHTML();
    }
  };

  // Boutons des menus
  COA.initInterface = function () {
    document.querySelectorAll('.ver').forEach(e => e.textContent = COA.VERSION);
    const on = (id, f) => $(id).addEventListener('click', f);
    const versMenu = (etat, ecran) => () => { jeu().menu(etat); ui.show(ecran); };
    on('goSelect', () => { COA.audioOn(); versMenu('select', 'sSelect')(); });
    on('goHelp', versMenu('help', 'sHelp'));
    on('helpBack', versMenu('title', 'sTitle'));
    on('selBack', versMenu('title', 'sTitle'));
    $('carte').addEventListener('click', e => { const b = e.target.closest('button[data-sel]'); if (!b || b.disabled) return; ui._sel = +b.dataset.sel; ui.carteMonde(); });
    $('carteInfo').addEventListener('click', e => { const b = e.target.closest('button[data-niv]'); if (!b || b.disabled) return; COA.audioOn(); jeu().startLevel(b.dataset.niv); });
    $('diffs').addEventListener('click', e => { const b = e.target.closest('button[data-diff]'); if (!b) return; COA.PG.difficulte = b.dataset.diff; COA.sauver(); ui.carteMonde(); });
    // « Donner mon avis » : formulaire en ligne (COA.AVIS_URL), version et niveau remplis automatiquement
    document.querySelectorAll('.avis').forEach(b => b.addEventListener('click', () => {
      const j = jeu(), niv = j && j.niv ? j.niv.cle : '', infos = 'version=' + encodeURIComponent(COA.VERSION) + '&niveau=' + encodeURIComponent(niv) + '&difficulte=' + encodeURIComponent(COA.PG.difficulte || 'normal') + '&appareil=' + encodeURIComponent(navigator.userAgent.slice(0, 120));
      if (COA.AVIS_URL) { window.open(COA.AVIS_URL + (COA.AVIS_URL.includes('?') ? '&' : '?') + infos, '_blank'); return; }
      const txt = 'La Cloche des Oubliés – ' + COA.VERSION + ' – niveau : ' + (niv || '-') + ' – difficulté : ' + (COA.PG.difficulte || 'normal');
      try { navigator.clipboard.writeText(txt); ui.toast('Formulaire pas encore relié : infos de version copiées', true); } catch (err) { ui.toast(txt); }
    }));
    $('lvList').addEventListener('click', e => { const b = e.target.closest('button[data-niv]'); if (!b || b.disabled) return; COA.audioOn(); jeu().startLevel(b.dataset.niv); });
    on('cBoss', () => { if (ui._suivant) jeu().startLevel(ui._suivant); });
    on('bossGo', () => { const f = ui._suiteBoss; ui._suiteBoss = null; if (f) f(); });
    on('goShop', versMenu('shop', 'sShop'));
    on('shopBack', versMenu('select', 'sSelect'));
    // « Continuer » : le dernier niveau ouvert
    on('shopPlay', () => { COA.audioOn(); const ouverts = COA.NIVEAUX.filter(n => window.TileMaps && TileMaps[n.cle] && COA.niveauOuvert(n.cle) && !n.arene); jeu().startLevel((ouverts.find(n => !COA.etatNiveau(n.cle).fait) || ouverts[ouverts.length - 1]).cle); });
    on('pRes', () => jeu().resume());
    on('pRestart', () => jeu().startLevel());
    on('pMenu', versMenu('select', 'sSelect'));
    on('pMute', () => { COA.muted = !COA.muted; COA.sauver(); ui.rafraichir(); });
    on('dRetry', () => jeu().reprendreSauvegarde());
    on('dMenu', versMenu('select', 'sSelect'));
    on('cShop', versMenu('shop', 'sShop'));
    on('cAgain', () => ui._finRuee ? COA.lancerRuee() : jeu().startLevel());
    on('cMenu', versMenu('select', 'sSelect'));
    on('bPause', () => jeu().pause());
    // Écran « Boutons tactiles » (depuis Pause ou Commandes)
    let retourBoutons = 'sPause';
    const majCurseurs = () => document.querySelectorAll('#regBtn input').forEach(i => {
      i.value = COA.boutons[i.dataset.k]; i.nextElementSibling.textContent = i.value + i.nextElementSibling.dataset.u;
    });
    const ouvrirBoutons = depuis => () => { retourBoutons = depuis; majCurseurs(); ui.show('sBoutons'); };
    on('pBtn', ouvrirBoutons('sPause'));
    on('hBtn', ouvrirBoutons('sHelp'));
    $('regBtn').addEventListener('input', e => {
      const i = e.target; if (!i.dataset.k) return;
      COA.boutons[i.dataset.k] = +i.value; i.nextElementSibling.textContent = i.value + i.nextElementSibling.dataset.u;
      COA.appliquerBoutons(); dispatchEvent(new Event('resize'));
    });
    on('btnDefaut', () => { COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT, { pos: {}, zoom: COA.boutons.zoom, calme: COA.boutons.calme, musique: COA.boutons.musique, effets: COA.boutons.effets }); COA.appliquerBoutons(); COA.placerBoutons(); majCurseurs(); dispatchEvent(new Event('resize')); });
    on('btnOk', () => { COA.sauver(); ui.show(retourBoutons); });
    $('ups').addEventListener('click', e => {
      const g = e.target.closest('button[data-g]');
      if (g) { const u = COA.AMELIORATIONS.find(x => x.id === g.dataset.g), PG = COA.PG; if (PG.upg[u.id] >= u.max || (PG.fragments || 0) < COA.R.AUTEL_FRAGMENTS) return; PG.fragments -= COA.R.AUTEL_FRAGMENTS; PG.upg[u.id]++; COA.sauver(); COA.SFX.buy(); ui.toast(u.n + ' offert par les autels !', true); ui.rafraichir(); return; }
      const b = e.target.closest('button[data-u]'); if (!b || b.disabled) return;
      const u = COA.AMELIORATIONS.find(x => x.id === b.dataset.u), lv = COA.PG.upg[u.id];
      if (lv >= u.max || COA.PG.bank < u.c[lv]) return;
      COA.PG.bank -= u.c[lv]; COA.PG.upg[u.id]++; COA.sauver(); COA.SFX.buy(); ui.toast(u.n + ' débloqué !', true); ui.rafraichir();
    });
    $('tenues').addEventListener('click', e => {
      const b = e.target.closest('button[data-tenue]'); if (!b || b.disabled) return;
      const t = COA.TENUES.find(x => x.id === b.dataset.tenue), PG = COA.PG;
      if (!COA.tenuePossedee(t)) {
        if (t.boss || PG.bank < t.prix) return;
        PG.bank -= t.prix; PG.tenues = (PG.tenues || []).concat(t.id); COA.SFX.buy(); ui.toast(t.nom + ' achetée !', true);
      }
      PG.tenue = t.id; COA.sauver(); ui.rafraichir();
    });
    // Mise en pause automatique si on quitte l'appli ou l'onglet
    addEventListener('blur', () => { COA.relacherTout(); if (jeu() && jeu().etat === 'play') jeu().pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && jeu() && jeu().etat === 'play') jeu().pause(); });
  };
})();
