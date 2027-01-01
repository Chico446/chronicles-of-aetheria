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
// Lance un niveau, saute la carte de boss / les scènes, Kaïren invincible
async function lancer(p, cle, avant) {
  await p.evaluate(([cle, avant]) => {
    const PG = COA.PG; PG.niv = {}; PG.reliques = []; PG.scenesVues = Object.keys(COA.SCENES || {});
    for (const x of COA.NIVEAUX) if (!x.arene) PG.niv[x.cle] = { fait: true, best: 100 };
    for (const c of avant || []) PG.niv[c] = { fait: true, best: 100 };
    COA.jeu._persoChoisi = true; try { COA.jeu.startLevel(cle); } finally { COA.jeu._persoChoisi = false; }
  }, [cle, avant || []]);
  await attendre(500);
  await p.evaluate(() => { const j = COA.jeu; if (j.etat !== 'play') { j.etat = 'play'; j.physics.world.resume(); COA.ui.show(null); } j.pl.hp = 999; });
}

// ---------- les tests (chapitre 1 : Brèche-Lune) ----------
test('chargement : écran titre, nom et version', async p => {
  const v = await p.evaluate(() => [COA.VERSION, COA.jeu.etat, COA.NIVEAUX.length, document.title, !!COA.KAIRO_SPRITES && COA.KAIRO_SPRITES.taille]);
  verifier(/chapitres 1 à 12/.test(v[0]), 'version absente : ' + v[0]);
  const pt = await p.evaluate(() => ['Mère Orla', 'Tilo', 'Dargan', 'Elya', 'Kaïren', 'Nima'].filter(q => !Object.values(COA.SCENES).flat().some(L => L.qui === q && /^data:image\/png/.test(L.image || ''))));
  verifier(!pt.length, 'portraits pixel art manquants : ' + pt.join(', '));
  const sv = await p.evaluate(() => ['souvenir:c1_quai-rune1', 'souvenir:c1_quai-rune2', 'souvenir:c1_plage-rune1', 'souvenir:c1_plage-rune2'].filter(c => !(COA.SCENES[c] || []).length));
  verifier(!sv.length, 'souvenirs manquants : ' + sv.join(', '));
  // vidéo validée E01 : rencontres du quai pendant la course, insert de la boussole « E. Sol » avant « Six ans, Elya »
  const ren = await p.evaluate(() => (COA.infoNiveau('c1_quai').rencontres || []).map(r => r.scene).filter(c => (COA.SCENES[c] || []).length));
  verifier(ren.join() === 'c1_quai:orla,c1_quai:marin,c1_quai:tilo', 'rencontres du quai : ' + ren.join());
  const bo = await p.evaluate(() => { const L = COA.SCENES['c1_quai:apres'], i = L.findIndex(l => l.vignette), j = L.findIndex(l => /^Six ans, Elya/.test(l.texte)); return [i, j, /^data:image\/png/.test(i >= 0 ? L[i].vignette() : '')]; });
  verifier(bo[0] >= 0 && bo[0] < bo[1] && bo[2], 'boussole « E. Sol » absente avant « Six ans, Elya » : ' + bo);
  verifier(await p.evaluate(() => !(COA.SCENES.intro || []).some(l => l.qui === 'Mère Orla')), 'Orla doit parler sur le quai, pas dans l\'intro');
  verifier(v[1] === 'title', 'le jeu ne démarre pas sur le titre : ' + v[1]);
  verifier(v[2] === 40, 'chapitres 1, 7 et 8 (3 niveaux + 1 arène), chapitre 11 (4 niveaux), chapitres 2 à 6, 9, 10 et 12 (3 niveaux chacun) attendus : ' + v[2]);
  verifier(v[3] === 'La Cloche des Oubliés', 'titre de page : ' + v[3]);
  verifier(v[4] === 64, 'Kaïren doit être en cellule 64 px : ' + v[4]);
});

test('cartes : les 3 niveaux et l\'arène se chargent', async p => {
  const L = await p.evaluate(() => COA.NIVEAUX.map(n => [n.cle, !!n.arene]));
  for (const [c, arene] of L) {
    await lancer(p, c); await attendre(250);
    const r = await p.evaluate(() => { const j = COA.jeu; return { cle: j.niv.cle, boss: !!j.boss, portail: !!j.portail, noyes: j.enemies.filter(e => e.type === 'noye' || (e.def && e.def.nom === 'Noyé')).length, frag: j.runes.length }; });
    verifier(r.cle === c, c + ' : carte non chargée');
    verifier(arene ? r.boss : r.portail, c + ' : ' + (arene ? 'boss' : 'portail') + ' introuvable');
    if (c === 'c1_ancien_quai') verifier(r.frag === 4, 'l\'ancien quai doit cacher 4 fragments de mémoire : ' + r.frag);
    if (c === 'c1_plage') verifier(r.noyes >= 2, 'la plage des épaves doit avoir des Noyés : ' + r.noyes);
  }
});

test('chapitre 2 : coquillages-échos, rencontres et scènes du script E02', async p => {
  await lancer(p, 'c2_falaise'); await attendre(300);
  const r = await p.evaluate(async () => {
    const j = COA.jeu, att = ms => new Promise(res => setTimeout(res, ms)), echos = j.plats.filter(q => q.mode === 'echo');
    if (!echos.length) return { n: 0 };
    const i = j.plats.indexOf(echos[0]), e = () => j.plats[i], k = j.pl, avant = [e().etat, e().zone.body.enable];
    // le temps du jeu avance moins vite que l'horloge sur une machine lente : on attend l'état, avec une limite
    const attendreEtat = async (et, max) => { const t0 = performance.now(); while (e().etat !== et && performance.now() - t0 < max) await att(50); };
    k.hp = 999; j.kZone.body.reset(e().x - 40, e().y - 40); await att(200); j.ondeDeChoc(k); await attendreEtat('ok', 4000);
    const pendant = [e().etat, e().zone.body.enable];
    j.kZone.body.reset(e().x - 200, e().y - 400); await attendreEtat('cachee', 20000);
    return { n: echos.length, avant, pendant, apres: [e().etat, e().zone.body.enable] };
  });
  verifier(r.n >= 4, 'coquillages-échos dans la falaise : ' + r.n);
  verifier(r.avant[0] === 'cachee' && !r.avant[1], 'un coquillage-écho doit être invisible au départ : ' + r.avant);
  verifier(r.pendant[0] === 'ok' && r.pendant[1], 'une Onde de choc proche doit le rendre solide : ' + r.pendant);
  verifier(r.apres[0] === 'cachee' && !r.apres[1], 'il doit redevenir invisible après ECHO_DUREE : ' + r.apres);
  const sc = await p.evaluate(() => [(COA.infoNiveau('c2_quais').rencontres || []).map(x => x.scene).filter(c => (COA.SCENES[c] || []).length).length,
    ['c2_quais:avant', 'c2_quais:apres', 'c2_falaise:apres', 'c2_maree:apres'].filter(c => !(COA.SCENES[c] || []).length),
    /Et lui aussi, il nous voit/.test((COA.SCENES['c2_maree:apres'] || []).map(l => l.texte).join(' '))]);
  verifier(sc[0] === 4, 'rencontres de la séquence 1 de l\'E02 : ' + sc[0]);
  verifier(!sc[1].length, 'scènes manquantes : ' + sc[1].join(', '));
  verifier(sc[2], 'dernière réplique de l\'E02 absente');  // gros plans du début de l'E02 validé (coffre, porte, abri des échos, plaque, anneau de la cloche)
  const vg = await p.evaluate(() => ['c2_quais:apres', 'c2_falaise:apres', 'c2_maree:apres'].flatMap(c => COA.SCENES[c].filter(l => l.vignette).map(l => l.vignette())).filter(u => /^data:image/.test(u || '')).length);
  verifier(vg === 13, 'gros plans du chapitre 2 : ' + vg + ' sur 13');
  // comptine de Nima (ré5, fa5, mi5) : jouée au chapitre 2 et reprise au chapitre 7
  const cp = await p.evaluate(() => [typeof COA.SFX.comptine, ['c2_maree:apres', 'c7_port:apres'].map(c => COA.SCENES[c].filter(l => l.son === 'comptine').length).join(',')]);
  verifier(cp[0] === 'function' && cp[1] === '1,1', 'comptine de Nima : ' + cp.join(' / '));
  // début de l'E02 validé : mains bandées au chapitre 2 seulement (rangée « bandages » de la planche)
  const fr = async () => p.evaluate(() => COA.jeu.sprKairo && +COA.jeu.sprKairo.frame.name);
  const B = await p.evaluate(() => COA.KAIRO_SPRITES.bandages);
  verifier(B === 26 && await fr() >= B, 'chapitre 2 : Kaïren doit avoir les mains bandées (image ' + await fr() + ')');
  await lancer(p, 'c3_toits'); await attendre(300);
  verifier(await fr() < 13, 'chapitre 3 : Kaïren ne doit plus porter les bandages du chapitre 2 (image ' + await fr() + ')');
});

test('chapitre 3 : sans Résonance, hommes de main et scènes du script E03', async p => {
  const r = await p.evaluate(() => [['c3_toits', 'c3_entrepots', 'c3_incendie'].filter(c => ['coup', 'onde', 'marche'].some(x => COA.pouvoir(c, x))),
    ['c3_toits:apres', 'c3_entrepots:avant', 'c3_entrepots:apres', 'c3_incendie:apres'].filter(c => !(COA.SCENES[c] || []).length),
    /Kaïren… viens voir/.test((COA.SCENES['c3_incendie:apres'] || []).map(l => l.texte).join(' '))]);
  verifier(!r[0].length, 'la cloche ne doit pas servir au chapitre 3 : ' + r[0].join(', '));
  verifier(!r[1].length, 'scènes manquantes : ' + r[1].join(', '));
  verifier(r[2], 'dernière réplique de l\'E03 absente');
  await lancer(p, 'c3_incendie'); await attendre(300);
  verifier(await p.evaluate(() => (COA.jeu.sigs || []).some(s => s.genre === 'poursuite')), 'l\'incendie doit avoir son passage « Le feu »');
});

test('chapitre 4 : filet de Résonance (Onde seule au phare inversé) et scènes du script E04', async p => {
  const r = await p.evaluate(() => [
    ['c4_cap', 'c4_maree'].filter(c => ['coup', 'onde', 'marche'].some(x => COA.pouvoir(c, x))),
    COA.pouvoir('c4_phare', 'onde') && !COA.pouvoir('c4_phare', 'coup') && !COA.pouvoir('c4_phare', 'marche'),
    ['c4_cap:avant', 'c4_cap:apres', 'c4_phare:avant', 'c4_phare:apres', 'c4_maree:apres'].filter(c => !(COA.SCENES[c] || []).length),
    /Quelqu'un de vivant/.test((COA.SCENES['c4_maree:apres'] || []).map(l => l.texte).join(' '))]);
  verifier(!r[0].length, 'pas de cloche au cap ni pendant la fuite : ' + r[0].join(', '));
  verifier(r[1], 'le phare inversé ne permet que l\'Onde');
  verifier(!r[2].length, 'scènes manquantes : ' + r[2].join(', '));
  verifier(r[3], 'dernière réplique de l\'E04 absente');
  await lancer(p, 'c4_phare'); await attendre(300);
  verifier(await p.evaluate(() => COA.jeu.plats.some(q => q.mode === 'echo')), 'coquillages-échos absents du phare inversé');
  await lancer(p, 'c4_maree'); await attendre(300);
  verifier(await p.evaluate(() => (COA.jeu.sigs || []).some(s => s.genre === 'poursuite')), 'la fuite doit avoir son passage « La marée remonte »');
});

test('chapitre 5 : « Garde ta cloche » à la tour de treuil, scènes du script E05', async p => {
  const r = await p.evaluate(() => [
    COA.pouvoir('c5_tour', 'marche') && !COA.pouvoir('c5_tour', 'onde') && !COA.pouvoir('c5_tour', 'coup'),
    ['c5_route:avant', 'c5_route:apres', 'c5_village:avant', 'c5_tour:avant', 'c5_tour:apres'].filter(c => !(COA.SCENES[c] || []).length),
    /porteur de la cloche/.test((COA.SCENES['c5_tour:apres'] || []).map(l => l.texte).join(' '))]);
  verifier(r[0], 'à la tour, seule la Marche d\'onde');
  verifier(!r[1].length, 'scènes manquantes : ' + r[1].join(', '));
  verifier(r[2], 'dernière réplique de l\'E05 absente');
  await lancer(p, 'c5_tour'); await attendre(300);
  verifier(await p.evaluate(() => (COA.jeu.sigs || []).some(s => s.genre === 'montee')), 'la tour doit avoir sa montée de l\'eau noire');
});

test('chapitre 6 : tempête, hall obscur, plancher chronométré et scènes du script E06', async p => {
  const r = await p.evaluate(() => [
    ['c6_depot', 'c6_echos'].filter(c => ['coup', 'onde', 'marche'].some(x => COA.pouvoir(c, x))),
    ['c6_tempete:avant', 'c6_tempete:apres', 'c6_depot:avant', 'c6_depot:apres', 'c6_echos:avant', 'c6_echos:apres'].filter(c => !(COA.SCENES[c] || []).length),
    /Pourquoi nous as-tu laissés/.test((COA.SCENES['c6_echos:apres'] || []).map(l => l.texte).join(' '))]);
  verifier(!r[0].length, 'pas de cloche dans le dépôt : ' + r[0].join(', '));
  verifier(!r[1].length, 'scènes manquantes : ' + r[1].join(', '));
  verifier(r[2], 'dernière réplique de l\'E06 absente');
  for (const [cle, genre] of [['c6_tempete', 'tempete'], ['c6_depot', 'obscur'], ['c6_echos', 'chrono']]) {
    await lancer(p, cle); await attendre(300);
    verifier(await p.evaluate(g => (COA.jeu.sigs || []).some(s => s.genre === g), genre), cle + ' : passage « ' + genre + ' » absent');
  }
});

test('chapitre 7 : le Mangeur de noms, rendre les souvenirs puis frapper', async p => {
  const sc = await p.evaluate(() => ['c7_port:avant', 'c7_port:apres', 'c7_ruelles:avant', 'c7_colline:apres', 'c7_citerne:apres'].filter(c => !(COA.SCENES[c] || []).length));
  verifier(!sc.length, 'scènes manquantes : ' + sc.join(', '));
  await lancer(p, 'c7_citerne'); await attendre(300);
  const r0 = await p.evaluate(() => { const b = COA.jeu.boss; return b && [b.kind, b.pv]; });
  verifier(r0 && r0[0] === 'mangeur_noms', 'boss de la citerne absent : ' + JSON.stringify(r0));
  // la vague de souvenirs : on attend qu'il les lance (état d'attente raccourci)
  await p.evaluate(() => { const b = COA.jeu.boss; b.st = 'pause'; b.stT = 0; });
  await p.waitForFunction(() => COA.jeu.boss.st === 'souvenirs' && (COA.jeu.bulles || []).filter(u => u.etat === 'ici').length >= 3, null, { timeout: 8000 });
  // invulnérable tant que les souvenirs ne sont pas rendus
  const avant = await p.evaluate(() => { const j = COA.jeu, b = j.boss, k = j.pl; k.inv = 9; j.frapperBossMonde(k, { x: b.x, y: b.y, w: b.w, h: b.h }, true); return b.pv; });
  verifier(avant === r0[1], 'le Mangeur ne doit pas prendre de dégâts tant qu\'il a des souvenirs');
  // Kaïren touche chaque bulle (on gèle le boss pour qu'il n'en mange pas)
  for (let n = 0; n < 12; n++) {
    const reste = await p.evaluate(() => { const j = COA.jeu, b = j.boss; b.x = b.minX; const u = (j.bulles || []).find(v => v.etat === 'ici' || v.etat === 'mangee');
      if (!u) return 0; if (u.etat === 'mangee') u.attente = 0; else j.kZone.body.reset(u.x - j.pl.w / 2, u.y - j.pl.h / 2); return (j.bulles || []).filter(v => v.etat === 'ici' || v.etat === 'mangee').length; });
    if (!reste) break; await attendre(250);
  }
  await p.waitForFunction(() => COA.jeu.boss.st === 'epuise', null, { timeout: 6000 }).catch(() => {});
  const r = await p.evaluate(() => { const j = COA.jeu, b = j.boss, k = j.pl; const st = b.st; k.hit = new Set(); j.frapperBossMonde(k, { x: b.x, y: b.y, w: b.w, h: b.h }, true); return [st, b.pv]; });
  verifier(r[0] === 'epuise', 'souvenirs rendus : il devait être perdu (état ' + r[0] + ')');
  verifier(r[1] < r0[1], 'perdu, il doit prendre des dégâts : ' + r[1] + ' / ' + r0[1]);
});

test('chapitre 8 : le Siphon, briser les tubes puis frapper', async p => {
  const sc = await p.evaluate(() => ['c8_marche:avant', 'c8_marche:apres', 'c8_etals:apres', 'c8_cale:avant', 'c8_cale:apres', 'c8_barque:apres'].filter(c => !(COA.SCENES[c] || []).length));
  verifier(!sc.length, 'scènes manquantes : ' + sc.join(', '));
  await lancer(p, 'c8_barque'); await attendre(300);
  const r0 = await p.evaluate(() => { const b = COA.jeu.boss; return b && [b.kind, b.pv]; });
  verifier(r0 && r0[0] === 'siphon', 'boss de la barque absent : ' + JSON.stringify(r0));
  await p.evaluate(() => { const b = COA.jeu.boss; b.st = 'pause'; b.stT = 0; });
  await p.waitForFunction(() => COA.jeu.boss.st === 'tubes' && (COA.jeu.tubes || []).filter(u => u.intact).length === 3, null, { timeout: 8000 });
  // tant que les tubes coulent, il est intouchable
  const avant = await p.evaluate(() => { const j = COA.jeu, b = j.boss, k = j.pl; k.inv = 9; k.hit = new Set(); j.frapperBossMonde(k, { x: b.x, y: b.y, w: b.w, h: b.h }, true); return b.pv; });
  verifier(avant === r0[1], 'le Siphon ne doit pas prendre de dégâts tant que les tubes sont intacts');
  // on brise chaque tube d'un coup
  const n = await p.evaluate(() => { const j = COA.jeu, k = j.pl; let n = 0;
    for (const u of j.tubes) { k.hit = new Set(); j.frapperBossMonde(k, { x: u.x - 10, y: u.pied - 30, w: 20, h: 20 }, false); if (!u.intact) n++; } return n; });
  verifier(n === 3, 'tubes brisés : ' + n);
  await p.waitForFunction(() => COA.jeu.boss.st === 'epuise', null, { timeout: 3000 }).catch(() => {});
  const r = await p.evaluate(() => { const j = COA.jeu, b = j.boss, k = j.pl; const st = b.st; k.hit = new Set(); j.frapperBossMonde(k, { x: b.x, y: b.y, w: b.w, h: b.h }, true); return [st, b.pv]; });
  verifier(r[0] === 'epuise', 'tubes brisés : il devait s\'effondrer (état ' + r[0] + ')');
  verifier(r[1] < r0[1], 'effondré, il doit prendre des dégâts : ' + r[1] + ' / ' + r0[1]);
});

test('chapitre 9 : la cloche muette, aucun pouvoir dans le Bassin d\'Hal', async p => {
  const r = await p.evaluate(() => ({
    sc: ['c9_gradins:avant', 'c9_gradins:apres', 'c9_bassin:apres', 'c9_passage:avant', 'c9_passage:apres'].filter(c => !(COA.SCENES[c] || []).length),
    pv: ['c9_gradins', 'c9_bassin', 'c9_passage'].filter(c => ['coup', 'onde', 'marche'].some(p => COA.pouvoir(c, p)))
  }));
  verifier(!r.sc.length, 'scènes manquantes : ' + r.sc.join(', '));
  verifier(!r.pv.length, 'la cloche devait être muette : ' + r.pv.join(', '));
});

test('chapitre 10 : infiltration chez les Veilleurs, gardes à esquiver, aucun pouvoir', async p => {
  const r = await p.evaluate(() => ({
    sc: ['c10_saline:avant', 'c10_saline:apres', 'c10_archives:avant', 'c10_archives:apres', 'c10_alarme:avant', 'c10_alarme:apres'].filter(c => !(COA.SCENES[c] || []).length),
    pv: ['c10_saline', 'c10_archives', 'c10_alarme'].filter(c => ['coup', 'onde', 'marche'].some(p => COA.pouvoir(c, p)))
  }));
  verifier(!r.sc.length, 'scènes manquantes : ' + r.sc.join(', '));
  verifier(!r.pv.length, 'Kaïren ne fait pas sonner la cloche contre des gardes : ' + r.pv.join(', '));
  await lancer(p, 'c10_archives'); await attendre(300);
  const g = await p.evaluate(() => COA.jeu.enemies.map(e => e.type + '|' + (e.def && e.def.nom)).join(','));
  verifier(/Veilleur de garde/.test(g), 'Veilleurs de garde attendus dans les archives : ' + g);
});

test('chapitre 11 : la marée noire, Résonance dosée (coups et Onde, pas de Marche d\'onde), Noyés aux récifs', async p => {
  const r = await p.evaluate(() => ({
    sc: ['c11_baie:avant', 'c11_baie:apres', 'c11_recifs:avant', 'c11_recifs:apres', 'c11_tour:avant', 'c11_tour:apres'].filter(c => !(COA.SCENES[c] || []).length),
    pv: ['c11_baie', 'c11_recifs', 'c11_tour'].filter(c => !COA.pouvoir(c, 'coup') || !COA.pouvoir(c, 'onde') || COA.pouvoir(c, 'marche'))
  }));
  verifier(!r.sc.length, 'scènes manquantes : ' + r.sc.join(', '));
  verifier(!r.pv.length, 'pouvoirs attendus : coups et Onde seulement : ' + r.pv.join(', '));
  await lancer(p, 'c11_recifs'); await attendre(300);
  const g = await p.evaluate(() => COA.jeu.enemies.length);
  verifier(g >= 3, 'Noyés attendus aux récifs : ' + g);
});

test('chapitre 12 : la route d\'Elya, fin de la saison 1 sans ennemi, phrase finale', async p => {
  const r = await p.evaluate(() => ({
    sc: ['c12_chaussee:avant', 'c12_chaussee:apres', 'c12_observatoire:avant', 'c12_observatoire:apres', 'c12_rosace:avant', 'c12_rosace:apres'].filter(c => !(COA.SCENES[c] || []).length),
    fin: (COA.SCENES['c12_rosace:apres'] || []).some(l => /PREMIÈRE MER FUT CRÉÉE POUR CACHER LA SECONDE/.test(l.texte))
  }));
  verifier(!r.sc.length, 'scènes manquantes : ' + r.sc.join(', '));
  verifier(r.fin, 'la phrase finale de la saison 1 manque');
  await lancer(p, 'c12_observatoire'); await attendre(300);
  const g = await p.evaluate(() => COA.jeu.enemies.length);
  verifier(g === 0, 'aucun ennemi attendu dans l\'observatoire : ' + g);
});

test('personnages : Lysa et Brann jouables après leurs chapitres, choix avant le niveau', async p => {
  const r0 = await p.evaluate(() => { COA.PG.niv = {}; COA.PG.perso = 'kairen'; return COA.persosDispo().map(q => q.id).join(','); });
  verifier(r0 === 'kairen', 'au début, Kaïren seul : ' + r0);
  await p.evaluate(() => { COA.PG.niv.c3_incendie = { fait: true, best: 60 }; COA.PG.niv.c5_tour = { fait: true, best: 60 }; COA.PG.scenesVues = Object.keys(COA.SCENES); COA.jeu.startLevel('c6_depot'); });
  await attendre(200);
  const vu = await p.evaluate(() => !document.getElementById('sPerso').classList.contains('hide') && document.querySelectorAll('#persoListe button').length);
  verifier(vu === 3, 'écran « Qui joue ? » avec 3 personnages attendu : ' + vu);
  await p.click('#persoListe button[data-perso="brann"]'); await attendre(600);
  const b = await p.evaluate(() => ({ id: COA.persoActif().id, onde: COA.pouvoir('c6_depot', 'onde'), marche: COA.pouvoir('c6_depot', 'marche'), cle: COA.jeu.niv.cle, tex: COA.jeu.sprKairo && COA.jeu.sprKairo.texture.key, poids: document.getElementById('bD').textContent.trim() }));
  verifier(b.id === 'brann' && b.cle === 'c6_depot', 'Brann dans le dépôt attendu : ' + JSON.stringify(b));
  verifier(b.onde && !b.marche, 'Brann : Poids oui, Marche d\'onde non : ' + JSON.stringify(b));
  verifier(b.poids === 'POIDS' && b.tex === 'perso-brann', 'bouton POIDS et planche de Brann : ' + JSON.stringify(b));
  await p.evaluate(() => { COA.PG.perso = 'lysa'; COA.jeu._persoChoisi = true; COA.jeu.startLevel('c2_quais'); COA.jeu._persoChoisi = false; });
  await attendre(300);
  const l = await p.evaluate(() => ({ onde: COA.pouvoir('c2_quais', 'onde'), coup: COA.pouvoir('c2_quais', 'coup'), rev: COA.jeu.secrets.every(z => !z.rev), n: COA.jeu.secrets.length }));
  verifier(!l.onde && l.coup && l.rev && l.n > 0, 'Lysa : couteau seul, cachettes marquées mais fermées : ' + JSON.stringify(l));
  await p.evaluate(() => { COA.PG.perso = 'kairen'; COA.PG.niv = {}; });
});

test('chapitre 11 : les Balises, joué avec Brann, la passe s\'ouvre une fois les balises étouffées', async p => {
  await lancer(p, 'c11_balises');
  const r = await p.evaluate(() => { const j = COA.jeu; const n = j.balises.length, id = COA.persoActif().id; j.clearLevel(); const ferme = j.etat === 'play';
    j.balises.forEach(b => { j.pl.x = b.x - j.pl.w / 2; j.pl.y = b.y - j.pl.h; j.ondeDeChoc(j.pl); });
    const reste = COA.balisesRestantes(j); j.clearLevel(); return { n, id, ferme, reste, etat: j.etat }; });
  verifier(r.id === 'brann' && r.n === 4, 'Brann et 4 balises attendus : ' + JSON.stringify(r));
  verifier(r.ferme && r.reste === 0 && r.etat !== 'play', 'passe fermée puis ouverte : ' + JSON.stringify(r));
  await p.evaluate(() => { COA.jeu._persoChoisi = true; COA.jeu.startLevel('c11_recifs'); COA.jeu._persoChoisi = false; });
  verifier(await p.evaluate(() => COA.persoActif().id) === 'kairen', 'hors des Balises, on revient au personnage choisi');
});

test('cachettes : mur fissuré à frapper, anneau d\'amarrage, fragment en écho', async p => {
  await lancer(p, 'c2_quais');
  const f = await p.evaluate(() => { const j = COA.jeu, z = j.secrets.find(z => z.type === 'fissure'); if (!z) return 'aucun mur fissuré';
    const solide = z.solide && !!z.corps; const k = j.pl;
    for (let i = 0; i < 6 && z.solide; i++) { j.kZone.body.reset(z.B.x - k.w / 2 - 4, z.B.y + z.B.h - k.h / 2 - 1); k.face = 1; k.dashT = 0; j.startSwing(k, 1); k.atkT = k.atkDur * 0.9; j.updPlayer(k, 0.001); }
    return solide && !z.solide && z.rev ? 'ok' : JSON.stringify({ solide, pv: z.pv, s: z.solide }); });
  verifier(f === 'ok', 'mur fissuré : solide puis brisé par les coups : ' + f);
  await lancer(p, 'c1_quai');
  const l = await p.evaluate(() => { const j = COA.jeu, z = j.secrets.find(z => z.type === 'levier'); if (!z) return 'aucun anneau';
    const solide = z.solide; j.kZone.body.reset(z.levier.x, z.levier.y - j.pl.h / 2 - 1); return new Promise(r => setTimeout(() => r(solide && !z.solide ? 'ok' : 'toujours fermé'), 700)); });
  verifier(l === 'ok', 'anneau d\'amarrage : ' + l);
  await lancer(p, 'c5_route');
  const e = await p.evaluate(() => { const j = COA.jeu, z = j.secrets.find(z => z.type === 'echo'); if (!z || !z.runeEcho) return 'aucun écho'; const r = z.runeEcho, cache = r.y < -1000;
    j.pl.x = r.x - j.pl.w / 2; j.pl.y = r.y0 - j.pl.h; j.ondeDeChoc(j.pl); return cache && r.y > 0 ? 'ok' : 'non révélé'; });
  verifier(e === 'ok', 'fragment en écho : ' + e);
});

test('pouvoirs : rien aux niveaux 1 et 2 (cloche muette), Onde de choc et Marche d\'onde au niveau 3', async p => {
  const sansCloche = async cle => {
    await lancer(p, cle); await attendre(300);
    const r = await p.evaluate(async () => {
      const j = COA.jeu, k = j.pl, inp = COA.inp; inp.dp = 1; inp.ap = 1;
      await new Promise(res => setTimeout(res, 120));
      return { dash: k.dashT > 0, atk: k.atkT > 0, bA: document.getElementById('bA').classList.contains('hide'), en: document.getElementById('energie').classList.contains('hide') };
    });
    verifier(!r.dash && !r.atk, cle + ' : Kaïren utilise la cloche alors qu\'elle doit rester muette : ' + JSON.stringify(r));
    verifier(r.bA && r.en, cle + ' : boutons CLOCHE / jauge de Résonance visibles sans la cloche');
  };
  const marche = async () => p.evaluate(async () => {
    const j = COA.jeu, k = j.pl, att = ms => new Promise(res => setTimeout(res, ms)); j.marchesOnde = [];
    for (let i = 0; i < 4 && !(j.marchesOnde || []).length; i++) {   // en l'air, hors du temps de grâce (coyote) : 2e saut = Marche d'onde
      j.kZone.body.reset(k.x, k.y - 120); k.onGround = false; await att(60); k.coyote = 0; k.air = 0; k.buf = 0;
      COA.inp.jp = 1; await att(150);
    }
    return (j.marchesOnde || []).length > 0;
  });
  await sansCloche('c1_quai');
  const img = () => p.evaluate(() => COA.jeu.sprKairo && +COA.jeu.sprKairo.frame.name);
  verifier(await img() >= 13, 'au quai principal, le sprite de Kaïren montre la cloche (image ' + await img() + ')');
  await sansCloche('c1_plage');
  verifier(await img() < 13, 'à la plage, Kaïren devrait tenir la cloche (image ' + await img() + ')');
  verifier(!(await marche()), 'la Marche d\'onde marche déjà à la plage des épaves (niveau 2)');
  await lancer(p, 'c1_ancien_quai'); await attendre(300);
  let r = await p.evaluate(async () => {
    const j = COA.jeu, k = j.pl, e = j.enemies.find(x => !x.dead);
    j.kZone.body.reset(e.x - 30, e.y + e.h - k.h); k.en = 3;
    await new Promise(res => setTimeout(res, 150));
    const pv0 = e.hp; COA.inp.dp = 1;
    await new Promise(res => setTimeout(res, 200));
    return { onde: (j.ondesChoc || []).length > 0 || k.dashT > 0, touche: e.dead || e.hp < pv0 };
  });
  verifier(r.onde && r.touche, 'l\'Onde de choc ne repousse pas le Noyé : ' + JSON.stringify(r));
  // Un Noyé vaincu se dissout en lumière (son âme monte)
  r = await p.evaluate(async () => { const j = COA.jeu, e = j.enemies.find(x => !x.dead); j.killEnemy(e); await new Promise(res => setTimeout(res, 100)); return (j.ames || []).length; });
  verifier(r > 0, 'le Noyé vaincu ne libère pas son âme');
  verifier(await marche(), 'pas de Marche d\'onde à l\'ancien quai');
});

for (const [cle, nom, mini] of [['c1_plage', 'au niveau 2, chaque Noyé', 5], ['c3_entrepots', 'aux entrepôts, chaque homme de main', 4]])
test('esquive : ' + nom + ' se passe d\'un simple saut, sans pouvoir', async p => {
  await lancer(p, cle); await attendre(300);
  // position de départ de chaque Noyé : il patrouille sur un sol plat d'au moins 9 cases de chaque côté
  const x0 = await p.evaluate(() => COA.jeu.enemies.map(e => [e.x, e.y + e.h]));
  const n = x0.length;
  verifier(n >= mini && n <= 6, 'nombre d\'ennemis à esquiver (' + cle + ') : ' + n);
  for (let i = 0; i < n; i++) {
    const r = await p.evaluate(async ([i, x0, pied]) => {
      const j = COA.jeu, k = j.pl, e = j.enemies[i], inp = COA.inp, att = ms => new Promise(res => setTimeout(res, ms));
      k.hp = 3; k.inv = 0;
      j.kZone.body.reset(Math.min(x0, e.x) - 150, pied - k.h - 2); await att(250);   // départ à gauche du Noyé
      // le robot décide à chaque image du jeu (événement 'update'), donc indépendamment de la vitesse de la machine
      inp.kr = 1; let saute = false, fini = false;
      const robot = () => {
        const d = e.x - (k.x + k.w);
        // comme un joueur : en contrebas du plat d'un Noyé, il attend qu'il s'éloigne, monte sur son plat, puis saute par-dessus
        // (sauter depuis le bas sur un Noyé qui s'éloigne fait retomber sur lui : échec vu en CI le 25/12)
        const memeSol = Math.abs((k.y + k.h) - (e.y + e.h)) < 8;
        inp.kr = (!saute && !memeSol && (d < 90 || e.dir < 0 && d < 150)) ? 0 : 1;
        if (!saute && d < 56 && d > -10 && k.onGround && memeSol) { inp.jp = 1; inp.kjh = 1; saute = true; }
        else if (!saute && d >= 56 && k.onGround && j.kZone.body.blocked.right) { inp.jp = 1; inp.kjh = 1; }   // marche bloquée loin du Noyé : on la monte
        if (k.onGround && k.vy >= 0 && !inp.jp) inp.kjh = 0;
        if ((k.x > e.x + e.w + 24 && k.onGround) || k.hp < 3) fini = true;
      };
      j.events.on('update', robot);
      const t0 = performance.now();
      while (!fini && performance.now() - t0 < 15000) await att(30);
      j.events.off('update', robot);
      inp.kr = 0; inp.kjh = 0;
      return { passe: k.x > e.x + e.w + 24, hp: k.hp, saute, x: Math.round(e.x / 32), kx: Math.round(k.x / 32), ky: Math.round(k.y / 32), sol: k.onGround, dir: e.dir };
    }, [i, x0[i][0], x0[i][1]]);
    if (process.env.DETAIL) console.log('   Noyé', i + 1, JSON.stringify(r));
    verifier(r.passe && r.saute && r.hp === 3, 'Noyé ' + (i + 1) + ' (case ' + r.x + ') pas esquivé d\'un saut : ' + JSON.stringify(r));
  }
});

test('parcours : du portail de l\'ancien quai au Collecteur, puis victoire et foulard', async p => {
  await lancer(p, 'c1_ancien_quai');
  // la scène de fin du niveau 3 (Orla met Tilo à l'abri) doit se jouer avant l'arène, malgré l'enchaînement direct
  await p.evaluate(() => { const PG = COA.PG; PG.scenesVues = PG.scenesVues.filter(c => c !== 'c1_ancien_quai:apres' && c !== 'c1_arene:avant'); });
  await p.evaluate(() => { const j = COA.jeu; j.kZone.body.reset(j.portail.x, j.portail.y - 30); });
  // le texte s'écrit lettre à lettre : on attend la phrase entière (la machine de CI est lente)
  await p.waitForFunction(() => COA.sceneEnCours() && /Orla le met à l'abri/.test(document.querySelector('#scene .texte').textContent), null, { timeout: 8000 }).catch(() => {});
  const tx = await p.evaluate(() => document.querySelector('#scene .texte').textContent);
  verifier(/Orla le met à l'abri/.test(tx), 'scène de fin du niveau 3 absente : ' + tx);
  const fo = await p.evaluate(() => { const f = COA.jeu.cameras.main.fadeEffect; return !!(f.isRunning || f.isComplete); });
  verifier(!fo, 'la scène de fin du niveau 3 s\'affiche sur l\'écran du fondu (blanc)');
  await p.click('#scene .passer');
  await p.waitForFunction(() => COA.jeu.niv.cle === 'c1_arene', null, { timeout: 12000 });
  await attendre(800);
  if (await p.evaluate(() => COA.sceneEnCours())) await p.click('#scene .passer');   // Elya avant le combat
  await attendre(800);
  await p.evaluate(() => { const j = COA.jeu; if (j.etat !== 'play') { j.etat = 'play'; j.physics.world.resume(); COA.ui.show(null); } j.pl.hp = 99; });
  await attendre(1500);
  await p.evaluate(() => { const j = COA.jeu, b = j.boss; b.pv = 1; b.st = 'epuise'; b.stT = 3; j.pl.hit = new Set(); j.frapperBoss(j.pl, { x: b.x, y: b.y, w: b.w, h: b.h }, false); });
  await p.waitForFunction(() => COA.jeu.etat === 'clear' || COA.sceneEnCours(), null, { timeout: 8000 });
  const r = await p.evaluate(() => [COA.etatNiveau('c1_arene').fait, COA.tenuePossedee(COA.TENUES.find(t => t.id === 'collecteur'))]);
  verifier(r[0], 'victoire non enregistrée');
  verifier(r[1], 'foulard du Collecteur non débloqué');
});

test('boss : le Collecteur balaie, frappe le sol, et prend des dégâts à genoux', async p => {
  await lancer(p, 'c1_arene');
  const vus = new Set();
  for (let i = 0; i < 70 && vus.size < 2; i++) {
    await attendre(200);
    const st = await p.evaluate(() => { const j = COA.jeu, b = j.boss; j.pl.hp = 999; if (b.st === 'attente') { b.stT = 0; } return b.st; });
    if (['balayage', 'saut'].includes(st)) vus.add(st);
  }
  verifier(vus.size === 2, 'attaques vues : ' + [...vus].join(', '));
  const d = await p.evaluate(() => { const j = COA.jeu, b = j.boss, avant = b.pv; b.st = 'epuise'; b.stT = 2; j.pl.hit = new Set(); j.frapperBoss(j.pl, { x: b.x, y: b.y, w: b.w, h: b.h }, false); return avant - b.pv; });
  verifier(d > 0, 'aucun dégât quand il est à genoux');
});

test('scènes : intro au 1er niveau, Passer, puis carte de boss', async p => {
  await p.evaluate(() => { COA.PG.scenesVues = []; COA.jeu.startLevel('c1_quai'); }); await attendre(300);
  verifier(await p.evaluate(() => COA.sceneEnCours() && COA.jeu.etat === 'scene' && /deux mers/.test(document.querySelector('#scene .texte').textContent + COA.SCENES.intro[0].texte)), 'scène d\'intro absente');
  await p.click('#scene .passer'); await attendre(200);
  verifier(await p.evaluate(() => !COA.sceneEnCours() && COA.jeu.etat === 'play'), 'Passer ne relance pas le jeu');
  await p.evaluate(() => COA.jeu.startLevel()); await attendre(200);
  verifier(await p.evaluate(() => !COA.sceneEnCours()), 'scène rejouée une 2e fois');
  await p.evaluate(() => { for (const c of ['c1_quai', 'c1_plage', 'c1_ancien_quai']) COA.PG.niv[c] = { fait: true }; COA.ui.show(null); COA.jeu.startLevel('c1_arene'); }); await attendre(300);
  verifier(await p.evaluate(() => COA.sceneEnCours()), 'scène d\'avant boss absente');
  await p.click('#scene .passer'); await attendre(300);
  verifier(await p.evaluate(() => !document.getElementById('sBoss').classList.contains('hide')), 'carte de boss absente après la scène');
});

test('progression et avis : écran de progression, formulaire d\'avis', async p => {
  await p.evaluate(() => { const PG = COA.PG; PG.niv.c1_quai = { fait: true, best: 100, med: 3 }; });
  await p.click('#tProg'); await attendre(200);
  const tot = await p.textContent('#prgTotal');
  verifier(/complété à \d+ %/.test(tot), 'résumé faux : ' + tot);
  verifier(await p.locator('#prgNiv tr').count() >= 4, 'tableau des niveaux incomplet');
  await p.click('#prgRetour'); await p.click('#sTitle .avis'); await attendre(200);
  verifier(await p.isVisible('#sAvis'), 'le formulaire d\'avis ne s\'ouvre pas');
  await p.click('#avQ [data-q=plaisir] [data-v="5"]'); await p.fill('#avMoins', 'test');
  const t = await p.evaluate(() => COA.texteAvis());
  verifier(/Énormément \(5\/5\)/.test(t) && /gêné : test/.test(t) && /Progression : /.test(t), 'texte d\'avis incomplet');
  await p.click('#avRetour'); verifier(await p.isVisible('#sTitle'), 'retour au titre raté');
});

test('mémoire : changer de niveau ne garde pas les anciens décors', async p => {
  for (const c of ['c1_quai', 'c1_plage', 'c1_arene', 'c1_quai']) { await p.evaluate(c => COA.jeu.startLevel(c), c); await attendre(250); }
  const cles = await p.evaluate(() => [...new Set(Object.keys(COA.jeu.textures.list).filter(k => /^terrain-/.test(k)).map(k => k.split('-')[1]))]);
  verifier(cles.length <= 2, 'décors encore en mémoire : ' + cles.join(', '));
});

test('carte du monde : Kaïren marche d\'un niveau à l\'autre, puis on joue', async p => {
  await p.evaluate(() => { for (const c of ['c1_quai', 'c1_plage']) COA.PG.niv[c] = { fait: true, best: 100 }; });
  await p.click('#goSelect'); await attendre(400);
  let e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(e.sel === 2 && e.nds.length === 40, 'étape de départ fausse : ' + e.sel + ' / ' + e.nds.length);
  await p.keyboard.press('ArrowLeft'); await attendre(100);
  e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(e.sel === 1 && e.marche, 'Kaïren ne marche pas vers l\'étape d\'avant');
  await p.waitForFunction(() => !COA.carteMondeEtat().marche, null, { timeout: 10000 }).catch(() => {});   // marche ~2 s, plus sur une machine lente
  e = await p.evaluate(() => COA.carteMondeEtat());
  verifier(!e.marche && Math.abs(e.kx - e.nds[1].x) < 1, 'Kaïren n\'est pas arrivé');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await attendre(100);
  verifier((await p.evaluate(() => COA.carteMondeEtat().sel)) === 2, 'une étape fermée a été atteinte');
  await p.waitForFunction(() => !COA.carteMondeEtat().marche, null, { timeout: 10000 }).catch(() => {});
  const cx = await p.evaluate(() => { const r = document.querySelector('#carte canvas').getBoundingClientRect(); return r.left + r.width / 2; });
  await p.mouse.click(cx, 240);
  await p.waitForFunction(() => COA.jeu.niv.cle === 'c1_ancien_quai', null, { timeout: 8000 }).catch(() => {});
  const etat = await p.evaluate(() => [COA.jeu.niv.cle, document.getElementById('sSelect').classList.contains('hide')]);
  verifier(etat[0] === 'c1_ancien_quai' && etat[1], 'toucher l\'étape ne lance pas le niveau : ' + etat.join(' '));
});

test('sauvegarde : export puis import sur un autre appareil', async (p, nav) => {
  await p.evaluate(() => { COA.PG.bank = 1234; COA.PG.niv = { c1_quai: { fait: true, best: 90 } }; COA.PG.reliques = ['c1_plage']; COA.sauver(); document.getElementById('tSauv').click(); });
  await attendre(300);
  const code = await p.evaluate(() => document.getElementById('svCode').value);
  verifier(/^COA1-/.test(code), 'code de sauvegarde invalide');
  const p2 = await ouvrir(nav);
  await p2.evaluate(() => document.getElementById('tSauv').click());
  await p2.fill('#svColler', code.slice(0, -5)); await p2.click('#svCharger');
  verifier(/abîmé|incomplet|invalide|reconnu/i.test(await p2.textContent('#svMsg')), 'code abîmé accepté');
  await p2.fill('#svColler', code); await p2.click('#svCharger'); await p2.click('#svCharger'); await attendre(300);
  const r = await p2.evaluate(() => [COA.PG.bank, COA.etatNiveau('c1_quai').fait, (COA.PG.reliques || []).length]);
  verifier(r[0] === 1234 && r[1] && r[2] === 1, 'import incomplet : ' + JSON.stringify(r));
  verifier(!p2.erreurs.length, 'erreurs sur le 2e appareil : ' + p2.erreurs.join(' | '));
});

// ---------- appli unique (épisodes + jeu) : npm run appli ----------
async function ouvrirAppli(nav, vue) {
  require('child_process').execFileSync(process.execPath, [path.resolve(__dirname, '..', 'outils', 'preparer-appli.js')]);
  const ctx = await nav.newContext(Object.assign({ hasTouch: true, isMobile: true }, vue || { viewport: { width: 393, height: 760 } })), p = await ctx.newPage(); p.erreurs = [];
  p.on('pageerror', e => p.erreurs.push(e.message));
  if (process.env.RALENTI) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.RALENTI });
  await p.goto('file://' + path.resolve(__dirname, '..', 'appli-dist', 'index.html'));
  await p.evaluate(() => document.getElementById('ouverture').hidden || document.getElementById('oPasser').click());
  return p;
}
const jeuPret = async p => {
  await p.waitForFunction(() => { const f = document.querySelector('#zoneJeu iframe'); return f && !f.style.visibility; }, null, { timeout: 25000 });
  return p.frames()[1];   // le cadre du jeu
};

// L'horloge du jeu ralentit avec les images par seconde : un passage de 2 s ici en prend plus de 10 sur les serveurs GitHub
const LENT = 60000;

test('appli : la liste des chapitres correspond aux niveaux du jeu', async (p, nav) => {
  const jeu = await p.evaluate(() => COA.NIVEAUX.map(n => [n.cle, !!n.arene, COA.runesDuNiveau(n.cle).sort().join()]));
  const a = await ouvrirAppli(nav);
  const appli = await a.evaluate(() => EPISODES.flatMap(e => e.etapes).filter(s => s.type === 'niveau').map(s => [s.cle, !!s.boss, s.secrets.slice().sort().join()]));
  verifier(JSON.stringify(jeu) === JSON.stringify(appli), 'appli/contenu.js ne correspond pas à COA.NIVEAUX : ' + jeu.filter((x, i) => JSON.stringify(x) !== JSON.stringify(appli[i])).map(x => x[0]).join(', '));
  verifier(!a.erreurs.length, 'erreurs : ' + a.erreurs.join(' | ')); await a.context().close();
});

test('appli : ancienne progression gardée, niveau joué, fin et chapitre suivant', async (p, nav) => {
  const a = await ouvrirAppli(nav);
  // sauvegarde de la 1re version de l'appli (chapitre 1 terminé)
  await a.evaluate(() => { const N = {}; for (const c of ['c1_quai', 'c1_plage', 'c1_ancien_quai', 'c1_arene', 'c2_quais', 'c2_falaise']) N[c] = { fait: true, best: 100 };
    localStorage.setItem('cloche-appli-v1', JSON.stringify({ faites: ['acte1', 'n1', 'acte2', 'n2', 'n3', 'boss', 'c2_quais', 'c2_falaise'], vus: ['acte1'], pos: {}, ouvert: false, PG: { bank: 50, niv: N, runes: ['c1_quai-rune1'], tenue: 'collecteur', tenues: ['rouge'] } })); });
  await a.reload(); await a.evaluate(() => document.getElementById('oPasser').click());
  verifier(/niveau 6/.test(await a.textContent('#continuer')), 'reprise : ' + await a.textContent('#continuer'));
  await a.click('#continuer'); let f = await jeuPret(a);
  await f.waitForFunction(() => COA.jeu.niv.cle === 'c2_maree', null, { timeout: LENT });
  verifier(await f.evaluate(() => COA.PG.tenue === 'collecteur' && COA.PG.bank === 50), 'sauvegarde non transmise au jeu');
  await f.evaluate(() => { COA.PG.scenesVues = Object.keys(COA.SCENES); const j = COA.jeu; j.etat = 'play'; COA.finPartie('c2_maree', { cr: 10, time: 90 }); COA.sauver(); COA.ui.ecranVictoire({ time: 90, cr: 10, gain: 10 }, 0, 0, 'c2_maree'); });
  await a.waitForSelector('#fin:not([hidden])', { timeout: LENT });
  verifier(/Chapitre 2 terminé.*Les Cartes qui saignent/.test(await a.textContent('#finTexte')), 'fin de chapitre : ' + await a.textContent('#finTexte'));
  await a.click('#finSuite'); f = await jeuPret(a);
  await f.waitForFunction(() => COA.jeu.niv.cle === 'c3_toits', null, { timeout: LENT });
  verifier(!a.erreurs.length, 'erreurs : ' + a.erreurs.join(' | ')); await a.context().close();
});

test('appli : de la colline à la citerne, puis Mangeur de noms vaincu', async (p, nav) => {
  const a = await ouvrirAppli(nav, { viewport: { width: 760, height: 393 } });
  await a.evaluate(() => { document.getElementById('toutOuvrir').click(); [...document.querySelectorAll('#episodes button')].find(b => /Colline/.test(b.textContent)).click(); });
  const f = await jeuPret(a);
  await f.waitForFunction(() => COA.jeu.niv.cle === 'c7_colline', null, { timeout: LENT });   // l'ordre « jouer » de l'appli est arrivé
  await f.evaluate(() => { COA.PG.scenesVues = Object.keys(COA.SCENES).filter(c => c !== 'c7_citerne:apres'); const b = document.querySelector('#scene:not(.hide) .passer'); if (b) b.click(); const j = COA.jeu; j.etat = 'play'; COA.ui.show(null); j.clearLevel(); });
  await f.waitForFunction(() => COA.jeu.niv.cle === 'c7_citerne' && COA.jeu.boss, null, { timeout: LENT });
  await f.evaluate(() => { const j = COA.jeu; j.etat = 'play'; j.physics.world.resume(); COA.ui.show(null); j.pl.hp = 999; j.vaincreBossMonde(); });
  // la scène de fin du script se joue avant l'écran de fin de l'appli
  await f.waitForFunction(() => { const b = document.querySelector('#scene:not(.hide) .passer'); return b && (setTimeout(() => b.click(), 100), true); }, null, { timeout: LENT });
  await a.waitForSelector('#fin:not([hidden])', { timeout: LENT });
  const r = await a.evaluate(() => [document.getElementById('finTitre').textContent, document.getElementById('finTexte').textContent, JSON.parse(localStorage.getItem('cloche-appli-v1')).faites.join()]);
  verifier(r[0] === 'Boss vaincu' && /Chapitre 7 terminé/.test(r[1]) && /c7_colline,c7_citerne/.test(r[2]), 'fin de la citerne : ' + JSON.stringify(r));
  verifier(!a.erreurs.length, 'erreurs : ' + a.erreurs.join(' | ')); await a.context().close();
});

test('appli web : sans vidéo, le jeu raconte l\'épisode 1, aucun fichier manquant', async (p, nav) => {
  const ctx = await nav.newContext({ viewport: { width: 760, height: 393 }, hasTouch: true, isMobile: true }), a = await ctx.newPage(), err = [];
  a.on('pageerror', e => err.push(e.message));
  a.on('requestfailed', r => { if (/^file:/.test(r.url())) err.push('fichier absent : ' + r.url().split('/').slice(-2).join('/')); });
  await a.goto('file://' + path.resolve(__dirname, '..', 'appli', 'index.html'));
  await a.tap('#oDebut');
  verifier(await a.evaluate(() => document.getElementById('ouverture').hidden && !document.querySelector('#episodes .note') && !EPISODES.flatMap(e => e.etapes).some(s => s.type !== 'niveau')), 'il reste une vidéo ou une note de vidéo');
  const images = await a.evaluate(() => Promise.all(EPISODES.flatMap(e => e.etapes).map(s => new Promise(r => { const i = new Image(); i.onload = () => r(''); i.onerror = () => r(s.image); i.src = s.image; }))).then(L => L.filter(Boolean)));
  verifier(!images.length, 'images absentes : ' + images.join(', '));
  // niveau 1 : l'intro et la suite de l'épisode sont jouées par le jeu
  await a.click('#continuer'); let f = await jeuPret(a);
  await f.waitForFunction(() => COA.jeu.niv.cle === 'c1_quai' && document.querySelector('#scene:not(.hide) .texte'), null, { timeout: LENT });
  verifier(await f.evaluate(() => ['c1_quai:orla', 'c1_quai:marin', 'c1_quai:tilo', 'c1_quai:apres'].every(COA.sceneAJouer)), 'des scènes de l\'épisode 1 seraient sautées');
  await f.evaluate(() => { document.querySelector('#scene .passer').click(); COA.finPartie('c1_quai', { cr: 5, time: 90 }); COA.sauver(); COA.ui.ecranVictoire({ time: 90, cr: 5, gain: 5 }, 0, 0, 'c1_quai'); });
  await f.waitForFunction(() => { const b = document.querySelector('#scene:not(.hide) .passer'); return b && (setTimeout(() => b.click(), 100), true); }, null, { timeout: LENT });
  await a.waitForSelector('#fin:not([hidden])', { timeout: LENT });
  verifier(/niveau 2/.test(await a.textContent('#finSuite')) && !/acte/i.test(await a.textContent('#finTexte')), 'suite du niveau 1 : ' + await a.textContent('#fin'));
  verifier(!err.length, 'erreurs : ' + err.join(' | ')); await ctx.close();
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
