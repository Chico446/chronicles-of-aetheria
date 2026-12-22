/* =====================================================================
   PINCEAU : petit traducteur entre le dessin « Canvas 2D » du prototype
   et l'objet Graphics de Phaser. Il permet de garder les dessins
   provisoires (placeholders) de Kaïren et des ennemis tels quels,
   en attendant les vrais sprites PNG.
   ===================================================================== */
(function () {
  const cache = new Map();
  // Convertit '#rrggbb' ou 'rgba(r,g,b,a)' en [couleur 0xRRGGBB, alpha]
  function couleur(css) {
    let c = cache.get(css);
    if (c) return c;
    if (css[0] === '#') {
      let h = css.slice(1);
      if (h.length === 3) h = h.split('').map(x => x + x).join('');
      c = [parseInt(h, 16), 1];
    } else {
      const m = css.match(/rgba?\(([^)]+)\)/);
      const p = m ? m[1].split(',').map(Number) : [255, 255, 255, 1];
      c = [(p[0] << 16) | (p[1] << 8) | p[2], p.length > 3 ? p[3] : 1];
    }
    cache.set(css, c);
    return c;
  }
  COA.couleur = couleur;
  COA.rgb = a => (a[0] << 16) | (a[1] << 8) | a[2];

  class Pinceau {
    constructor(g) {
      this.g = g; this.globalAlpha = 1; this.lineWidth = 1;
      this._f = [0xffffff, 1]; this._s = [0xffffff, 1];
      this.lx = 0; this.ly = 0;
    }
    set fillStyle(css) { this._f = couleur(css); }
    set strokeStyle(css) { this._s = couleur(css); }
    clear() { this.g.clear(); this.globalAlpha = 1; }
    _fs() { this.g.fillStyle(this._f[0], this._f[1] * this.globalAlpha); }
    fillRect(x, y, w, h) { this._fs(); this.g.fillRect(x, y, w, h); }
    beginPath() { this.g.beginPath(); this.vide = true; }
    moveTo(x, y) { this.g.moveTo(x, y); this.lx = x; this.ly = y; this.vide = false; }
    lineTo(x, y) { if (this.vide) return this.moveTo(x, y); this.g.lineTo(x, y); this.lx = x; this.ly = y; }
    quadraticCurveTo(cx, cy, x, y, n) {
      n = n || 8; const x0 = this.lx, y0 = this.ly;
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        this.g.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y);
      }
      this.lx = x; this.ly = y;
    }
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
      const x0 = this.lx, y0 = this.ly, n = 10;
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        this.g.lineTo(u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x,
                      u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y);
      }
      this.lx = x; this.ly = y;
    }
    arc(x, y, r, a0, a1, ccw) {
      // Découpe l'arc en segments (fiable dans tous les chemins)
      if (a1 - a0 > Math.PI * 2) a1 = a0 + Math.PI * 2;
      const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(r, 4) / 4));
      for (let i = 0; i <= n; i++) {
        const a = ccw ? a0 - (a0 - a1) * i / n : a0 + (a1 - a0) * i / n;
        this.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      this.lx = x + Math.cos(a1) * r; this.ly = y + Math.sin(a1) * r;
    }
    ellipse(x, y, rx, ry, rot, a0, a1) {
      if (a1 - a0 > Math.PI * 2) a1 = a0 + Math.PI * 2;
      const n = 20, cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
        const px = x + ex * cr - ey * sr, py = y + ex * sr + ey * cr;
        if (i === 0) this.moveTo(px, py); else this.lineTo(px, py);
      }
    }
    closePath() { this.g.closePath(); }
    fill() { this._fs(); this.g.fillPath(); }
    stroke() { this.g.lineStyle(this.lineWidth, this._s[0], this._s[1] * this.globalAlpha); this.g.strokePath(); }
    // Formes rapides
    circle(x, y, r) { this._fs(); this.g.fillCircle(x, y, r); }
    oval(x, y, rx, ry) { this._fs(); this.g.fillEllipse(x, y, rx * 2, ry * 2); }
    roundRect(x, y, w, h, r) { this._fs(); this.g.fillRoundedRect(x, y, w, h, r); }
    strokeRoundRect(x, y, w, h, r) { this.g.lineStyle(this.lineWidth, this._s[0], this._s[1] * this.globalAlpha); this.g.strokeRoundedRect(x, y, w, h, r); }
    save() { this.g.save(); }
    restore() { this.g.restore(); }
    translate(x, y) { this.g.translateCanvas(x, y); }
    scale(x, y) { this.g.scaleCanvas(x, y); }
    rotate(a) { this.g.rotateCanvas(a); }
  }
  COA.Pinceau = Pinceau;

  /* ---------- Halos lumineux : réserve d'images réutilisées ----------
     Chaque halo est une image floue blanche, colorée (tint) et ajoutée
     en mode « lumière » (ADD). On les recycle à chaque image du jeu. */
  class Halos {
    constructor(scene) { this.scene = scene; this.pool = []; this.i = 0; }
    debut() { this.i = 0; }
    ajoute(x, y, r, col, a, depth) {
      if (a <= 0.004) return;
      let im = this.pool[this.i];
      if (!im) {
        im = this.scene.add.image(0, 0, 'halo').setBlendMode(Phaser.BlendModes.ADD);
        this.pool.push(im);
      }
      this.i++;
      im.setVisible(true).setPosition(x, y).setDisplaySize(r * 2, r * 2)
        .setTint(COA.rgb(col)).setAlpha(Math.min(1, a)).setDepth(depth);
    }
    fin() { for (let k = this.i; k < this.pool.length; k++) this.pool[k].setVisible(false); }
  }
  COA.Halos = Halos;
})();
