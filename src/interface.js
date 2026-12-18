/* =====================================================================
   INTERFACE (HTML) : HUD, menus, écran d'évolution, messages.
   Ces écrans sont en HTML/CSS par-dessus le jeu Phaser : c'est plus
   simple à modifier et plus net sur iPhone.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const SCR = ['sTitle', 'sSelect', 'sShop', 'sPause', 'sDead', 'sClear', 'sHelp'];
  const HEART = '<svg viewBox="0 0 20 18"><path d="M10 17 2 9a4.6 4.6 0 0 1 8-6 4.6 4.6 0 0 1 8 6z" fill="FILL" stroke="#ff8aa0" stroke-width="1.2"/></svg>';
  let lastSec = -1, toastT = null;
  const jeu = () => COA.jeu;

  const ui = COA.ui = {
    show(id) {
      SCR.forEach(s => $(s).classList.toggle('hide', s !== id));
      const playing = !id;
      $('hud').classList.toggle('hide', !(playing || id === 'sPause'));
      $('pad').classList.toggle('hide', !playing);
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
    majChrono() { const j = jeu(), s = Math.floor(j.run.time); if (s !== lastSec) { lastSec = s; $('ht').textContent = COA.fmt(j.run.time); } },
    debutNiveau() { lastSec = -1; ui.show(null); ui.majHUD(); },
    ecranVictoire(run, runesNiveau, runesTotal) {
      $('cT').textContent = COA.fmt(run.time); $('cC').textContent = '+' + run.cr;
      $('cR').textContent = runesNiveau + '/' + runesTotal; $('cK').textContent = run.kills;
      $('clrSub').textContent = COA.PG.runes.length < runesTotal ? 'Des runes secrètes sont encore cachées dans la forêt…' : 'Toutes les runes secrètes sont trouvées.';
      ui.show('sClear');
    },
    keysHTML() {
      return COA.isTouch ?
        '<span><kbd>Joystick</kbd></span><span>Se déplacer : pose le pouce à gauche de l\'écran et incline-le</span><span><kbd>SAUT</kbd></span><span>Sauter · 2e appui en l\'air : double saut · maintenir : saut plus haut</span><span><kbd>ÉPÉE</kbd></span><span>Attaquer · 3 appuis rapides : combo électrique</span><span><kbd>DASH</kbd></span><span>Ruée électrique, invulnérable pendant le dash</span><span><kbd>II</kbd></span><span>Pause</span>' :
        '<span><kbd>← →</kbd> <kbd>Q D</kbd></span><span>Se déplacer</span><span><kbd>Espace</kbd> <kbd>Z</kbd> <kbd>↑</kbd></span><span>Sauter · 2e appui en l\'air : double saut · maintenir : saut plus haut</span><span><kbd>X</kbd> <kbd>J</kbd></span><span>Attaquer · 3 appuis rapides : combo électrique</span><span><kbd>C</kbd> <kbd>K</kbd> <kbd>Maj</kbd></span><span>Dash, invulnérable pendant le dash</span><span><kbd>Échap</kbd> <kbd>P</kbd></span><span>Pause</span>';
    },
    rafraichir() {
      const PG = COA.PG;
      document.querySelectorAll('.bk').forEach(e => e.textContent = PG.bank);
      $('lv1i').textContent = PG.done ? ('Record ' + COA.fmt(PG.best) + ' · runes ' + PG.runes.length + '/2') : 'Jamais terminé';
      $('ups').innerHTML = COA.AMELIORATIONS.map(u => {
        const lv = PG.upg[u.id], mx = lv >= u.max, cost = mx ? 0 : u.c[lv];
        return `<div class="up"><div><b>${u.n}</b><span class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${u.d}</small></div><button class="b${mx ? ' gh' : ''}" data-u="${u.id}" ${mx || PG.bank < cost ? 'disabled' : ''}>${mx ? 'Maximum' : 'Acheter · ' + cost}</button></div>`;
      }).join('');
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
    on('lv1', () => { COA.audioOn(); jeu().startLevel(); });
    on('goShop', versMenu('shop', 'sShop'));
    on('shopBack', versMenu('select', 'sSelect'));
    on('shopPlay', () => { COA.audioOn(); jeu().startLevel(); });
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
