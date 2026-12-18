/* =====================================================================
   INTERFACE (HTML) : HUD, menus, écran d'évolution, messages.
   Ces écrans sont en HTML/CSS par-dessus le jeu Phaser : c'est plus
   simple à modifier et plus net sur iPhone.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const SCR = ['sTitle', 'sSelect', 'sShop', 'sPause', 'sDead', 'sClear', 'sHelp', 'sBoss', 'sBoutons'];
  const HEART = '<svg viewBox="0 0 20 18"><path d="M10 17 2 9a4.6 4.6 0 0 1 8-6 4.6 4.6 0 0 1 8 6z" fill="FILL" stroke="#ff8aa0" stroke-width="1.2"/></svg>';
  let lastSec = -1, toastT = null;
  const jeu = () => COA.jeu;

  const ui = COA.ui = {
    show(id) {
      SCR.forEach(s => $(s).classList.toggle('hide', s !== id));
      const playing = !id;
      $('hud').classList.toggle('hide', !(playing || id === 'sPause'));
      $('pad').classList.toggle('hide', !playing && id !== 'sBoutons');
      document.body.classList.toggle('apercu', id === 'sBoutons');
      if (playing || id === 'sBoutons') requestAnimationFrame(() => dispatchEvent(new Event('resize'))); // recentre le joystick une fois visible
      $('bossbar').classList.toggle('hide', !(jeu() && jeu().boss && (playing || id === 'sPause')));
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
      const n = COA.R.ENERGIE_MAX, el = $('energie');
      if (el.children.length !== n) el.innerHTML = '<i><b></b></i>'.repeat(n);
      const en = j.pl.en, cles = Math.round(en * 50);
      if (cles === ui._enCle) return; ui._enCle = cles;
      [...el.children].forEach((c, i) => { const f = COA.clamp(en - i, 0, 1); c.firstChild.style.width = (f * 100) + '%'; c.classList.toggle('plein', f >= 1); });
    },
    energieVide() { const el = $('energie'); el.classList.remove('vide'); void el.offsetWidth; el.classList.add('vide'); },
    majChrono() { const j = jeu(), s = Math.floor(j.run.time); if (s !== lastSec) { lastSec = s; $('ht').textContent = COA.fmt(j.run.time); } },
    debutNiveau() { lastSec = -1; ui._enCle = -1; ui.show(null); ui.majHUD(); ui.majEnergie(); },
    ecranVictoire(run, runesNiveau, runesTotal, cle) {
      const boss = cle === 'arene';
      $('cT').textContent = COA.fmt(run.time); $('cC').textContent = '+' + run.cr; $('cK').textContent = run.kills;
      $('clrT').textContent = boss ? 'Kairo triomphe !' : 'Niveau terminé';
      $('cRl').textContent = boss ? 'Vie restante' : 'Runes secrètes';
      $('cR').textContent = boss ? jeu().pl.hp + '/' + COA.maxHp() : runesNiveau + '/' + runesTotal;
      $('clrSub').textContent = boss ? 'Le Geôlier de Cristal est vaincu : la forêt d\'Aetheria est libérée.'
        : COA.PG.runes.length < runesTotal ? 'Des runes secrètes sont encore cachées dans la forêt…' : 'Toutes les runes secrètes sont trouvées.';
      $('cBoss').classList.toggle('hide', boss);
      $('cShop').classList.toggle('gh', !boss);
      ui.show('sClear');
    },
    // Boss : carte d'annonce et barre de vie
    carteBoss(suite) { ui._suiteBoss = suite; ui.show('sBoss'); },
    barreBoss(b) { ui.majBarreBoss(b); },
    majBarreBoss(b) { if (b) $('bossfill').style.width = (100 * b.pv / b.max) + '%'; },
    keysHTML() {
      return COA.isTouch ?
        '<span><kbd>Joystick</kbd></span><span>Se déplacer : pose le pouce à gauche de l\'écran et incline-le</span><span><kbd>SAUT</kbd></span><span>Sauter · 2e appui en l\'air : double saut · maintenir : saut plus haut</span><span><kbd>ÉPÉE</kbd></span><span>Attaquer · 3 appuis rapides : combo électrique</span><span><kbd>DASH</kbd></span><span>Ruée électrique, invulnérable · coûte 1 charge d\'énergie (jauge bleue, 1 charge revient par seconde)</span><span><kbd>II</kbd></span><span>Pause</span>' :
        '<span><kbd>← →</kbd> <kbd>Q D</kbd></span><span>Se déplacer</span><span><kbd>Espace</kbd> <kbd>Z</kbd> <kbd>↑</kbd></span><span>Sauter · 2e appui en l\'air : double saut · maintenir : saut plus haut</span><span><kbd>X</kbd> <kbd>J</kbd></span><span>Attaquer · 3 appuis rapides : combo électrique</span><span><kbd>C</kbd> <kbd>K</kbd> <kbd>Maj</kbd></span><span>Dash, invulnérable · coûte 1 charge d\'énergie (jauge bleue, 1 charge revient par seconde)</span><span><kbd>Échap</kbd> <kbd>P</kbd></span><span>Pause</span>';
    },
    rafraichir() {
      const PG = COA.PG;
      document.querySelectorAll('.bk').forEach(e => e.textContent = PG.bank);
      $('lv1i').textContent = PG.done ? ('Record ' + COA.fmt(PG.best) + ' · runes ' + PG.runes.length + '/2') : 'Jamais terminé';
      $('ups').innerHTML = COA.AMELIORATIONS.map(u => {
        const lv = PG.upg[u.id], mx = lv >= u.max, cost = mx ? 0 : u.c[lv];
        return `<div class="up"><div><b>${u.n}</b><span class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${u.d}</small></div><button class="b${mx ? ' gh' : ''}" data-u="${u.id}" ${mx || PG.bank < cost ? 'disabled' : ''}>${mx ? 'Maximum' : 'Acheter · ' + cost}</button></div>`;
      }).join('');
      $('lvB').disabled = !PG.done;
      $('lvBi').textContent = !PG.done ? 'Termine le niveau 1 pour l\'affronter' : PG.boss ? 'Vaincu · record ' + COA.fmt(PG.bossBest) : 'Le boss t\'attend';
      $('deadSub').textContent = jeu() && jeu().boss ? 'Le combat contre le Geôlier recommence depuis le début.' : 'Les éclats ramassés depuis le début du niveau sont conservés.';
      $('pMute').textContent = 'Son : ' + (COA.muted ? 'coupé' : 'activé');
      $('keys1').innerHTML = $('keys2').innerHTML = ui.keysHTML();
    }
  };

  // Boutons des menus
  COA.initInterface = function () {
    const on = (id, f) => $(id).addEventListener('click', f);
    const versMenu = (etat, ecran) => () => { jeu().menu(etat); ui.show(ecran); };
    on('goSelect', () => { COA.audioOn(); versMenu('select', 'sSelect')(); });
    on('goHelp', versMenu('help', 'sHelp'));
    on('helpBack', versMenu('title', 'sTitle'));
    on('selBack', versMenu('title', 'sTitle'));
    on('lv1', () => { COA.audioOn(); jeu().startLevel('niveau1'); });
    on('lvB', () => { COA.audioOn(); jeu().startLevel('arene'); });
    on('cBoss', () => jeu().startLevel('arene'));
    on('bossGo', () => { const f = ui._suiteBoss; ui._suiteBoss = null; if (f) f(); });
    // Images du boss (feuille de sprites intégrée) : image 4 = « prépare la charge »
    if (COA.SPRITES_BOSS) for (const [id, z] of [['bossImg', 2], ['lvBimg', 1]]) {
      const e = $(id), G = COA.SPRITES_BOSS.geolier;
      e.style.backgroundImage = 'url(' + G.png + ')'; e.style.backgroundSize = (G.l * 9 * z) + 'px ' + (G.h * z) + 'px'; e.style.backgroundPosition = (-G.prepare * G.l * z) + 'px 0';
    }
    on('goShop', versMenu('shop', 'sShop'));
    on('shopBack', versMenu('select', 'sSelect'));
    on('shopPlay', () => { COA.audioOn(); jeu().startLevel('niveau1'); });
    on('pRes', () => jeu().resume());
    on('pRestart', () => jeu().startLevel());
    on('pMenu', versMenu('select', 'sSelect'));
    on('pMute', () => { COA.muted = !COA.muted; COA.sauver(); ui.rafraichir(); });
    on('dRetry', () => jeu().reprendreSauvegarde());
    on('dMenu', versMenu('select', 'sSelect'));
    on('cShop', versMenu('shop', 'sShop'));
    on('cAgain', () => jeu().startLevel());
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
    on('btnDefaut', () => { COA.boutons = Object.assign({}, COA.BOUTONS_DEFAUT); COA.appliquerBoutons(); majCurseurs(); dispatchEvent(new Event('resize')); });
    on('btnOk', () => { COA.sauver(); ui.show(retourBoutons); });
    $('ups').addEventListener('click', e => {
      const b = e.target.closest('button[data-u]'); if (!b || b.disabled) return;
      const u = COA.AMELIORATIONS.find(x => x.id === b.dataset.u), lv = COA.PG.upg[u.id];
      if (lv >= u.max || COA.PG.bank < u.c[lv]) return;
      COA.PG.bank -= u.c[lv]; COA.PG.upg[u.id]++; COA.sauver(); COA.SFX.buy(); ui.toast(u.n + ' débloqué !', true); ui.rafraichir();
    });
    // Mise en pause automatique si on quitte l'appli ou l'onglet
    addEventListener('blur', () => { COA.relacherTout(); if (jeu() && jeu().etat === 'play') jeu().pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && jeu() && jeu().etat === 'play') jeu().pause(); });
  };
})();
