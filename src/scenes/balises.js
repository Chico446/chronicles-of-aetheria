/* =====================================================================
   BALISES DE CONFINEMENT (chapitre 11, S1E11 « La Marée noire », séq. 5) : niveau c11_balises, joué avec Brann.
   Script : « Brann, sur le récif, plante son ancre près d'une balise. Le Poids : il l'enfonce dans la roche et
   l'étouffe, sans l'arracher. Le bourdonnement baisse d'un cran. »
   Des pieux de bronze gravés, plantés dans les récifs, qui luisent et bourdonnent. Le POIDS (au sol ou en chute lourde)
   près d'une balise l'étouffe. La passe (portail) ne s'ouvre qu'une fois toutes les balises étouffées.
   Placement : COA.NIVEAUX[].balises = n -> une balise 5 cases après chacun des n premiers points de sauvegarde.
   ===================================================================== */
(function () {
  const P = COA.SceneJeu.prototype, T = () => COA.R.TUILE;
  const PORTEE = 70;   // distance (px) entre le centre du Poids et la balise

  const reset0 = P.resetWorld;
  P.resetWorld = function () {
    reset0.apply(this, arguments);
    const n = (COA.infoNiveau(this.niv.cle) || {}).balises || 0;
    this.balises = (this.cps || []).slice(1, n + 1).map(c => ({ x: c.x + 5 * T(), y: c.y, on: true, t: 0 }));
    this._baliseToast = 0;
  };
  COA.balisesRestantes = sc => (sc.balises || []).filter(b => b.on).length;

  const onde0 = P.ondeDeChoc;
  P.ondeDeChoc = function (k) {
    onde0.call(this, k);
    if (!this.balises || !this.balises.length || !(COA.persoActif && COA.persoActif().poids)) return;
    const cx = k.x + k.w / 2, cy = k.y + k.h;
    for (const b of this.balises) if (b.on && Math.abs(b.x - cx) < PORTEE && Math.abs(b.y - cy) < 2 * T()) {
      b.on = false; b.t = 0; this.shake(5); this.burst(b.x, b.y - 18, 24, [214, 170, 90], 160); COA.SFX.secret();
      const r = COA.balisesRestantes(this);
      COA.ui.toast(r ? 'Balise étouffée. Le bourdonnement baisse d\'un cran. Encore ' + r + '.' : 'Toutes les balises sont étouffées : la passe est libre !', true);
    }
  };

  const clear0 = P.clearLevel;
  P.clearLevel = function () {
    const r = COA.balisesRestantes(this);
    if (r && this.etat === 'play') {
      if (this.time.now > this._baliseToast) { this._baliseToast = this.time.now + 2500; COA.ui.toast('La passe est fermée : encore ' + r + (r > 1 ? ' balises' : ' balise') + ' à étouffer avec le Poids', false); }
      return;
    }
    return clear0.apply(this, arguments);
  };

  // Dessin : pieu de bronze gravé, lueur qui pulse ; éteint une fois étouffé (enfoncé dans la roche)
  const dess0 = P.dessinerPouvoirs;
  P.dessinerPouvoirs = function (g, Hl) {
    dess0.call(this, g, Hl);
    const tm = this.time.now / 1000;
    for (const b of this.balises || []) {
      const h = b.on ? 34 : 14, x = b.x, y = b.y;
      g.fillStyle(0x6e4a22, 1).fillRect(x - 4, y - h, 8, h);
      g.fillStyle(b.on ? 0xc8964a : 0x7a5a30, 1).fillRect(x - 3, y - h, 3, h);
      g.fillStyle(0x3a2814, 1).fillTriangle(x - 5, y - h, x + 5, y - h, x, y - h - 7);
      for (let i = 1; i < h / 8; i++) g.fillStyle(0x3a2814, 1).fillRect(x - 2, y - h + i * 8, 5, 1);   // gravures
      if (b.on) {
        const a = 0.5 + 0.3 * Math.sin(tm * 6 + x);
        g.lineStyle(1, 0xffd890, a * 0.6).strokeCircle(x, y - h / 2, 14 + (tm * 30 + x) % 26);
        Hl.ajoute(x, y - h / 2, 30, [255, 210, 130], a * 0.6, COA.PROF.PARTICULES_HALO);
      }
    }
  };
})();
