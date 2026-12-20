/* =====================================================================
   TESTS AUTOMATIQUES DU JEU (navigateur sans écran, Playwright)
   Lancer :  npm test            (tout)
             npm test -- boss    (seulement les tests dont le nom contient « boss »)
   Chaque test ouvre le jeu dans un onglet neuf (sauvegarde vide) et échoue
   à la moindre erreur JavaScript.
   ===================================================================== */
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const filtre = process.argv.slice(2).join(' ');
const TESTS = [];
const test = (nom, fn) => TESTS.push({ nom, fn });
const attendre = ms => new Promise(r => setTimeout(r, ms));
function verifier(cond, msg) { if (!cond) throw new Error(msg); }

// ---------- outils communs ----------
async function ouvrir(nav) {
  const ctx = await nav.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.erreurs = [];
  // RALENTI=6 npm test : simule une machine lente (comme les serveurs GitHub)
  if (process.env.RALENTI) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.RALENTI });
  p.on('pageerror', e => p.erreurs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) p.erreurs.push(m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.COA && COA.jeu && COA.jeu.niv, null, { timeout: 15000 });
  await attendre(300);
  return p;
}
// Lance un niveau, saute la carte de boss / les scènes, Kairo invincible
async function lancer(p, cle, avant) {
  await p.evaluate(([cle, avant]) => {
    const PG = COA.PG; PG.niv = {}; PG.reliques = [];
    for (const x of COA.NIVEAUX) if (!/^arene/.test(x.cle)) PG.niv[x.cle] = { fait: true, best: 100 };
    for (const c of avant || []) PG.niv[c] = { fait: true, best: 100 };
    COA.jeu.startLevel(cle);
  }, [cle, avant || []]);
  await attendre(500);
  await p.evaluate(() => { const j = COA.jeu; if (j.etat !== 'play') { j.etat = 'play'; j.physics.world.resume(); COA.ui.show(null); } j.pl.hp = 999; });
}
const invincible = p => p.evaluate(() => { COA.jeu.pl.hp = 999; });

// ---------- les tests ----------
test('chargement : écran titre et version', async p => {
  const v = await p.evaluate(() => [COA.VERSION, COA.jeu.etat, COA.NIVEAUX.length]);
  verifier(/bêta/.test(v[0]), 'version absente');
  verifier(v[1] === 'title', 'le jeu ne démarre pas sur le titre : ' + v[1]);
  verifier(v[2] >= 22, 'liste des niveaux incomplète : ' + v[2]);
});

test('cartes : les 22 niveaux et arènes se chargent', async p => {
  const cles = await p.evaluate(() => COA.NIVEAUX.map(n => n.cle));
  for (const c of cles) {
    await lancer(p, c); await attendre(250);
    const r = await p.evaluate(() => { const j = COA.jeu; return { cle: j.niv.cle, boss: !!j.boss, portail: !!j.portail, x: j.pl.x }; });
    verifier(r.cle === c, c + ' : carte non chargée');
    verifier(/^arene/.test(c) ? r.boss : r.portail, c + ' : ' + (/^arene/.test(c) ? 'boss' : 'portail') + ' introuvable');
  }
});

test('parcours : du portail du niveau 3 à la Reine Crapaude, puis victoire', async p => {
  await lancer(p, 'niveau3');
  await p.evaluate(() => { const j = COA.jeu; j.kZone.body.reset(j.portail.x, j.portail.y - 30); });
  await p.waitForFunction(() => COA.jeu.niv.cle === 'arene3', null, { timeout: 12000 });
  await attendre(800);
  await p.evaluate(() => { const j = COA.jeu; if (j.etat !== 'play') { j.etat = 'play'; j.physics.world.resume(); COA.ui.show(null); } j.pl.hp = 99; });
  await attendre(1500);
  await p.evaluate(() => { const j = COA.jeu, b = j.boss; b.pv = 1; b.st = 'epuise'; b.stT = 3; j.pl.hit = new Set(); j.frapperBoss(j.pl, { x: b.x, y: b.y, w: b.w, h: b.h }, false); });
  await p.waitForFunction(() => COA.jeu.etat === 'clear', null, { timeout: 8000 });
  const r = await p.evaluate(() => [COA.etatNiveau('arene3').fait, document.getElementById('cCap').textContent]);
  verifier(r[0], 'victoire non enregistrée');
  verifier(/Pattes de crapaud/.test(r[1]), 'capacité non annoncée : ' + r[1]);
});

// Indicateur de la mécanique propre à chaque boss (phase 2 puis 3)
const MECA = {
  arene3: 'm.vase > 0', arene4: 'm.cristaux.length > 0', arene5: "(j.zones||[]).some(z => z.type === 'sable' && z.x0 !== undefined && z.w > z.w0)",
  arene6: 'j.nuitCible === 1', arene7: 'j.bossVent !== 0', arene8: 'm.boules.length > 0', arene9: 'm.copies.length > 0',
  arene10: 'm.laveY !== null && m.laveY < b.sol - 10', arene11: 'j.ralenti > 0'
};
test('boss : chaque boss 3 à 11 déclenche sa mécanique et prend des dégâts', async p => {
  for (const [a, cond] of Object.entries(MECA)) {
    await lancer(p, a);
    await p.evaluate(() => { const b = COA.jeu.boss; b.phase = 2; b.pv = Math.round(b.max * 0.6); b.suite = 0; b.stT = 0.3; });
    let vu = false;
    for (let i = 0; i < 60 && !vu; i++) {
      await attendre(250);
      if (i === 30) await p.evaluate(() => { const b = COA.jeu.boss; b.phase = 3; b.pv = Math.round(b.max * 0.3); b.suite = 0; });
      vu = await p.evaluate(c => { const j = COA.jeu, b = j.boss, m = j.bm; j.pl.hp = 999; return eval(c); }, cond);
    }
    verifier(vu, a + ' : mécanique jamais vue (' + cond + ')');
    const d = await p.evaluate(() => { const j = COA.jeu, b = j.boss, avant = b.pv; b.st = 'epuise'; b.stT = 2; j.pl.hit = new Set(); j.frapperBoss(j.pl, { x: b.x, y: b.y, w: b.w, h: b.h }, false); return avant - b.pv; });
    verifier(d > 0, a + ' : aucun dégât quand il est épuisé');
  }
});

// Pilote automatique : chaque salle de relique doit être fermée sans la capacité et ouverte avec
async function essaiRelique(p, cle, type, capas) {
  await lancer(p, cle, capas);
  return p.evaluate(async type => {
    const j = COA.jeu, inp = COA.inp, r = j.reliques[0], T = 32, B = (j.barrieres || [])[0];
    const set = d => { inp.kr = d > 0; inp.kl = d < 0; };
    let t = 0, phase = 0, dir = 1;
    if (type === 'cristal' || type === 'spectre') j.kZone.body.reset(B.x - 50, B.y + B.h - 24);
    else if (type === 'plane') { const x0 = Math.round(r.x / T - 26.5), g = r.y / T + 9; j.kZone.body.reset((x0 + 8) * T + 10, (g - 12) * T - 24); }
    else { const x0 = Math.round(r.x / T - 18.5), g = r.y / T + 10; j.kZone.body.reset((x0 + 14) * T, g * T - 24); r.g = g; }
    await new Promise(res => setTimeout(res, 300));
    return new Promise(res => {
      // piloté image par image (événement du jeu) : indépendant de la vitesse de la machine
      const pas = () => {
        const k = j.pl; t += 16; k.hp = 999;
        if (type === 'cristal' || type === 'spectre') { set(1); if (t > 150 && t < 200) inp.dp = 1; }
        else if (type === 'plane') {
          if (t === 16) { set(1); inp.jp = 1; inp.kjh = true; }
          if (phase === 0 && k.vy > -50 && t > 200) { inp.jp = 1; phase = 1; }
          if (k.x > r.x - 70) inp.kjh = false; if (k.x > r.x - 40) set(0);
          // posé sur l'îlot mais à côté de la relique (machine lente : il a glissé plus loin) : marcher vers elle
          if (phase === 1 && k.onGround && k.y < r.y - 20 && Math.abs(k.x - r.x) > 12) set(Math.sign(r.x - k.x));
        } else {
          if (t === 16) { set(1); inp.jp = 1; inp.kjh = true; }
          if (k.y < (r.g - 9.5) * T) set(1);
          else if (k.murT > 0 && !k.onGround) { dir = -k.murDir; set(dir); inp.jp = 1; }
        }
        if (r.pris || t > 6000) { j.events.off('preupdate', pas); set(0); inp.kjh = false; res({ pris: r.pris, diag: j.niv.cle + ' t=' + t + ' Kairo ' + Math.round(k.x) + ',' + Math.round(k.y) + ' relique ' + Math.round(r.x) + ',' + Math.round(r.y) + ' capas ' + (COA.CAPACITES || []).filter(c => COA.aCapacite(c.id)).map(c => c.id).join('+') }); }
      };
      j.events.on('preupdate', pas);
    });
  }, type);
}
test('reliques : fermées sans la capacité, ouvertes avec (4 types)', async p => {
  for (const [cle, type, boss] of [['niveau2', 'cristal', 'arene'], ['niveau1', 'plane', 'arene2'], ['niveau3', 'griffes', 'arene3'], ['niveau4', 'spectre', 'arene9']]) {
    let e = await essaiRelique(p, cle, type, []);
    verifier(!e.pris, cle + ' : relique prise SANS la capacité ' + type + ' (' + e.diag + ')');
    e = await essaiRelique(p, cle, type, [boss]);
    verifier(e.pris, cle + ' : relique impossible AVEC la capacité ' + type + ' (' + e.diag + ')');
  }
});

test('scènes : montrées une fois, Passer, puis carte de boss', async p => {
  await p.evaluate(() => {
    COA.SCENES = { 'niveau2:avant': [{ qui: 'A', texte: 'un' }, { qui: 'B', texte: 'deux', cote: 'droite' }], 'arene2:avant': [{ qui: 'G', texte: 'boss' }] };
    COA.PG.scenesVues = [];
  });
  await p.evaluate(() => { COA.jeu.startLevel('niveau2'); }); await attendre(300);
  verifier(await p.evaluate(() => COA.sceneEnCours() && COA.jeu.etat === 'scene'), 'scène de début de niveau absente');
  await p.click('#scene .passer'); await attendre(200);
  verifier(await p.evaluate(() => !COA.sceneEnCours() && COA.jeu.etat === 'play'), 'Passer ne relance pas le jeu');
  await p.evaluate(() => COA.jeu.startLevel()); await attendre(200);
  verifier(await p.evaluate(() => !COA.sceneEnCours()), 'scène rejouée une 2e fois');
  await p.evaluate(() => { COA.PG.niv.niveau1 = { fait: true }; COA.PG.niv.arene = { fait: true }; COA.PG.niv.niveau2 = { fait: true }; COA.ui.show(null); COA.jeu.startLevel('arene2'); }); await attendre(300);
  verifier(await p.evaluate(() => COA.sceneEnCours()), 'scène d\'avant boss absente');
  await p.click('#scene .passer'); await attendre(300);
  verifier(await p.evaluate(() => !document.getElementById('sBoss').classList.contains('hide')), 'carte de boss absente après la scène');
});

test('progression et avis : écran de progression, formulaire d\'avis', async p => {
  await p.evaluate(() => { const PG = COA.PG; PG.niv.niveau1 = { fait: true, best: 100, med: 3 }; PG.niv.arene = { fait: true, best: 50, med: 1 }; PG.reliques = ['niveau1']; });
  await p.click('#tProg'); await attendre(200);
  const tot = await p.textContent('#prgTotal');
  verifier(/complété à \d+ %/.test(tot) && /reliques 1\//.test(tot) && /capacités 1\//.test(tot), 'résumé faux : ' + tot);
  verifier(await p.locator('#prgNiv tr').count() >= 23, 'tableau des niveaux incomplet');
  await p.click('#prgRetour'); await p.click('#sTitle .avis'); await attendre(200);
  verifier(await p.isVisible('#sAvis'), 'le formulaire d\'avis ne s\'ouvre pas');
  await p.click('#avQ [data-q=plaisir] [data-v="5"]'); await p.fill('#avMoins', 'test');
  const t = await p.evaluate(() => COA.texteAvis());
  verifier(/Énormément \(5\/5\)/.test(t) && /gêné : test/.test(t) && /Progression : /.test(t), 'texte d\'avis incomplet');
  await p.click('#avRetour'); verifier(await p.isVisible('#sTitle'), 'retour au titre raté');
});

test('mémoire : changer de niveau ne garde pas les anciens décors', async p => {
  const n = () => p.evaluate(() => Object.keys(COA.jeu.textures.list).filter(k => /^terrain-/.test(k)).length);
  for (const c of ['niveau5', 'arene5', 'niveau8', 'arene8', 'niveau10', 'niveau2']) { await p.evaluate(c => COA.jeu.startLevel(c), c); await attendre(250); }
  const cles = await p.evaluate(() => [...new Set(Object.keys(COA.jeu.textures.list).filter(k => /^terrain-/.test(k)).map(k => k.split('-')[1]))]);
  verifier(cles.length <= 2, 'décors encore en mémoire : ' + cles.join(', '));
});

test('carte du monde : Kairo marche d\'un niveau à l\'autre, puis on joue', async p => {
  await p.evaluate(() => { for (const c of ['niveau1', 'arene', 'niveau2']) COA.PG.niv[c] = { fait: true, best: 100 }; });
  await p.click('#goSelect'); await attendre(400);
  let e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(e.sel === 3 && e.nds.length >= 22, 'étape de départ fausse : ' + e.sel);
  await p.keyboard.press('ArrowLeft'); await attendre(100);
  e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(e.sel === 2 && e.marche, 'Kairo ne marche pas vers l\'étape d\'avant');
  await attendre(1600);
  e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(!e.marche && Math.abs(e.kx - e.nds[2].x) < 1, 'Kairo n\'est pas arrivé');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await attendre(100);
  verifier((await p.evaluate(() => COA.carteMondeEtat().sel)) === 3, 'une étape fermée a été atteinte');
  // toucher l'étape où se tient Kairo = jouer
  await attendre(1600);
  const cx = await p.evaluate(() => { const r = document.querySelector('#carte canvas').getBoundingClientRect(); return r.left + r.width / 2; });
  await p.mouse.click(cx, 200); await attendre(500);
  const etat = await p.evaluate(() => [COA.jeu.niv.cle, document.getElementById('sSelect').classList.contains('hide')]);
  verifier(etat[0] === 'arene2' && etat[1], 'toucher l\'étape ne lance pas le niveau : ' + etat.join(' '));
});

test('sauvegarde : export puis import sur un autre appareil', async (p, nav) => {
  await p.evaluate(() => { COA.PG.bank = 1234; COA.PG.niv = { niveau1: { fait: true, best: 90 } }; COA.PG.reliques = ['niveau2']; COA.sauver(); document.getElementById('tSauv').click(); });
  await attendre(300);
  const code = await p.evaluate(() => document.getElementById('svCode').value);
  verifier(/^COA1-/.test(code), 'code de sauvegarde invalide');
  const p2 = await ouvrir(nav);
  await p2.evaluate(() => document.getElementById('tSauv').click());
  await p2.fill('#svColler', code.slice(0, -5)); await p2.click('#svCharger');
  verifier(/abîmé|incomplet|invalide|reconnu/i.test(await p2.textContent('#svMsg')), 'code abîmé accepté');
  await p2.fill('#svColler', code); await p2.click('#svCharger'); await p2.click('#svCharger'); await attendre(300);
  const r = await p2.evaluate(() => [COA.PG.bank, COA.etatNiveau('niveau1').fait, (COA.PG.reliques || []).length]);
  verifier(r[0] === 1234 && r[1] && r[2] === 1, 'import incomplet : ' + JSON.stringify(r));
  verifier(!p2.erreurs.length, 'erreurs sur le 2e appareil : ' + p2.erreurs.join(' | '));
});

// ---------- exécution ----------
(async () => {
  const nav = await chromium.launch();
  let ok = 0, ko = 0; const t0 = Date.now();
  for (const t of TESTS) {
    if (filtre && !t.nom.includes(filtre)) continue;
    const d = Date.now(); let p;
    try {
      p = await ouvrir(nav);
      await t.fn(p, nav);
      verifier(!p.erreurs.length, 'erreurs JavaScript : ' + p.erreurs.slice(0, 3).join(' | '));
      ok++; console.log('✓ ' + t.nom + '  (' + ((Date.now() - d) / 1000).toFixed(1) + ' s)');
    } catch (e) { ko++; console.log('✗ ' + t.nom + '\n    ' + e.message.split('\n')[0]); }
    if (p) await p.context().close();
  }
  await nav.close();
  console.log('\n' + ok + ' réussi(s), ' + ko + ' échoué(s) en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  process.exit(ko ? 1 : 0);
})();
