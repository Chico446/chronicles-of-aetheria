/* =====================================================================
   LE SIPHON (chapitre 8, S1E08 « Le Marchand de souvenirs »)
   Combat « Couper les tubes », pris par Claude le 26/12 (okba a demandé d'avancer au maximum ;
   facile à changer : les chiffres sont dans COA.R.SIPHON, le cycle dans COA.BOSS_MONDES.siphon.cycles).
   Comme dans le script, on ne le bat pas par la force : on lui coupe les vivres.
   - Des TUBES DE VERRE relient les fioles du Courtier au Siphon. Tant qu'un tube est intact, il se nourrit
     (la lumière coule vers lui) et rien ne l'atteint.
   - Frappe chaque tube (cloche ou Onde de choc) pour le briser. Tous brisés : privé de nourriture, il
     s'effondre sur lui-même (épuisé). C'est le moment de le frapper. Les tubes se reconnectent ensuite.
   - Entre-temps, il ASPIRE (il t'attire vers lui) et projette des FIOLES.
   Se branche sur le moteur commun (boss-mondes.js), comme le Mangeur de noms.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, ov = COA.ov;
  const S = COA.R.SIPHON = {
    TUBES: [3, 4, 4],           // tubes à briser par vague, selon la phase
    DUREE_TUBES: 15,            // s : passé ce délai, il aspire et la vague reprend ensuite
    ATTIRE: [500, 650, 800],    // force avec laquelle il attire Kaïren pendant qu'il se nourrit (px/s²)
    EPUISE: 3.6                 // s pendant lesquelles il est effondré
  };
  // Emplacements des tubes dans l'arène c8_barque, en cases (x, y du pied du tube) : sol puis étagères
  const PLACES = [[11, 12], [7, 8], [32, 8], [27, 12]];

  COA.BOSS_MONDES.siphon = {
    nom: 'Le Siphon', pv: 30, w: 64, h: 112, coul: [90, 170, 235], proj: 'fiole', sbire: null, chute: false, fixe: true,
    cycles: [['tubes', 'aspire'], ['tubes', 'tir', 'aspire'], ['tubes', 'aspire', 'tir', 'aspire']],
    vuln: { tubes: S.EPUISE }, phases: ['Les fioles tremblent sur les étals…', 'Le Siphon aspire tout le marché !'],
    conseils: ['Des <b>tubes de verre</b> le nourrissent avec les fioles du Courtier : tant qu\'ils coulent, rien ne l\'atteint.',
      '<b>Brise les tubes</b> (cloche ou Onde de choc), ceux du pont et ceux des étagères.',
      'Privé de fioles, il <b>s\'effondre</b> : frappe-le ! Méfie-toi quand il <b>aspire</b> : éloigne-toi.'],
    astuce: 'Il se nourrit des fioles : brise d\'abord les tubes de verre'
  };
  COA.BOSS_INFO = COA.BOSS_INFO || {};
  COA.BOSS_INFO.siphon = {
    nom: 'Le Siphon', conseils: COA.BOSS_MONDES.siphon.conseils,
    image: () => { const G = COA.defSpriteEnnemi && COA.defSpriteEnnemi('siphon'); return G && { png: G.png, l: G.taille || 128, h: G.taille || 128, n: 6, i: 2 }; }
  };

  const estLui = sc => sc.boss && sc.boss.kind === 'siphon';
  const astuce = (sc, cle, txt) => { sc.astucesSI = sc.astucesSI || {}; if (!sc.astucesSI[cle]) { sc.astucesSI[cle] = true; COA.ui.toast(txt, true); } };
  const T = () => COA.R.TUILE;

  P.vagueTubes = function (b) {
    const n = S.TUBES[b.phase - 1];
    this.tubes = PLACES.slice(0, n).map(([cx, cy]) => ({ x: cx * T() + T() / 2, pied: cy * T(), h: 44, w: 14, intact: true, t: Math.random() * 3 }));
  };

  const creer0 = P.creerBossMonde;
  P.creerBossMonde = function (o) {
    creer0.call(this, o);
    this.tubes = [];
  };

  const lancer0 = P.lancerAttaque;
  P.lancerAttaque = function (b) {
    if (estLui(this) && b.att === 'tubes') {
      this.vagueTubes(b); b.st = 'tubes'; b.stT = S.DUREE_TUBES;
      astuce(this, 'tubes', 'Il se nourrit des fioles : brise les tubes de verre !');
      COA.SFX.grognement(); return;
    }
    return lancer0.call(this, b);
  };

  const upd0 = P.updBossMonde;
  P.updBossMonde = function (dt) {
    upd0.call(this, dt);
    if (!estLui(this)) return;
    const b = this.boss, k = this.pl, L = this.tubes || [];
    L.forEach(u => { u.t += dt; });
    if (b.st === 'vaincu') { L.forEach(u => { u.intact = false; }); return; }
    if (b.st === 'tubes') {
      b.y = b.sol - b.h; b.vy = 0;
      // il se nourrit : il attire doucement Kaïren
      const cx = b.x + b.w / 2, px = k.x + k.w / 2, dir = px < cx ? 1 : -1;
      if (!k.dead && !k.dashT && Math.abs(px - cx) > 40) { k.vx += dir * S.ATTIRE[b.phase - 1] * dt; this.kZone.body.setVelocity(k.vx, k.vy); }
      if (!L.some(u => u.intact)) {
        COA.ui.toast('Plus de fioles : il s\'effondre, frappe-le !');
        this.finAttaque(b); return;
      }
      if (b.stT <= 0) { b.att = 'aspire'; this.lancerAttaque(b); }
    }
  };

  // Briser un tube : n'importe quel coup de Kaïren qui le touche
  const frapper0 = P.frapperBossMonde;
  P.frapperBossMonde = function (k, hb, big) {
    if (estLui(this)) {
      for (const u of this.tubes || []) {
        if (!u.intact || k.hit.has(u)) continue;
        if (ov(hb, { x: u.x - u.w / 2 - 4, y: u.pied - u.h, w: u.w + 8, h: u.h })) {
          k.hit.add(u); u.intact = false; this.shake(4); this.figer(0.05); COA.SFX.armure();
          this.burst(u.x, u.pied - u.h / 2, 22, [200, 236, 255], 220);
          const restent = this.tubes.filter(v => v.intact).length;
          if (restent) astuce(this, 'tube' + restent, restent === 1 ? 'Plus qu\'un tube !' : 'Tube brisé ! Encore ' + restent + '.');
        }
      }
    }
    return frapper0.call(this, k, hb, big || (estLui(this) && k.dashT > 0));
  };

  // Dessin des tubes : colonne de verre + conduit vers le Siphon, la lumière y coule tant qu'il est intact
  const dessin0 = P.dessinerBossMonde;
  P.dessinerBossMonde = function (Hl) {
    dessin0.call(this, Hl);
    if (!estLui(this)) return;
    const D = COA.PROF, b = this.boss, L = this.tubes || [];
    if (!this.gTubes || !this.gTubes.scene) this.gTubes = this.add.graphics().setDepth(D.OBJETS - 0.2);
    const g = this.gTubes; g.clear();
    const cx = b.x + b.w / 2, cy = b.y + 26;
    L.forEach(u => {
      const haut = u.pied - u.h, x0 = u.x - u.w / 2;
      if (u.intact) {
        // conduit de verre vers le Siphon
        g.lineStyle(4, 0x9ec6dc, 0.45).lineBetween(u.x, haut + 4, cx, cy);
        const n = 4;
        for (let i = 0; i < n; i++) {
          const f = ((u.t * 0.6 + i / n) % 1);
          g.fillStyle(0xbfeaff, 0.9).fillCircle(u.x + (cx - u.x) * f, haut + 4 + (cy - haut - 4) * f, 2);
        }
        // colonne de fioles
        g.fillStyle(0x96bed2, 0.35).fillRect(x0, haut, u.w, u.h);
        g.lineStyle(2, 0xe6f6ff, 0.8).strokeRect(x0, haut, u.w, u.h);
        g.fillStyle(0xa8683e, 1).fillRect(x0 - 2, haut - 4, u.w + 4, 4).fillRect(x0 - 2, u.pied - 4, u.w + 4, 4);
        for (let j = 0; j < 4; j++) { const y = haut + 6 + j * 9 + Math.sin(u.t * 3 + j) * 2; g.fillStyle(0x5aaaeb, 1).fillCircle(u.x, y, 3); g.fillStyle(0xc8f0ff, 1).fillCircle(u.x - 1, y - 1, 1); }
        Hl.ajoute(u.x, haut + u.h / 2, 26, [140, 210, 255], 0.35 + 0.1 * Math.sin(u.t * 4), D.OBJETS_HALO);
      } else {
        // éclats de verre au sol
        g.fillStyle(0xa8683e, 1).fillRect(x0 - 2, u.pied - 4, u.w + 4, 4);
        g.fillStyle(0xe6f6ff, 0.8);
        for (let j = 0; j < 5; j++) g.fillTriangle(x0 + j * 3, u.pied - 4, x0 + j * 3 + 2, u.pied - 4 - (j % 3 + 2) * 2, x0 + j * 3 + 3, u.pied - 4);
      }
    });
  };
})();
