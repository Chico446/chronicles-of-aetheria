/* =====================================================================
   NIVEAU : lit une carte Tiled et la traduit pour le jeu.
   - Calque de tuiles « Terrain » : sol, plateformes, ronces
   - Calque de tuiles « Secrets » : faux murs (passages cachés)
   - Calque d'objets « Objets »   : éclats, runes, ennemis, panneaux,
                                     points de sauvegarde, portail
   Chaque tuile du jeu de tuiles « foret » porte une propriété « type ».
   ===================================================================== */
(function () {
  const CODES = { sol: 1, plateforme: 2, ronces: 3, faux_mur: 4 };

  // Lit une propriété Tiled (tableau [{name, value}] ou objet simple)
  function prop(o, nom, defaut) {
    const p = o && o.properties;
    if (!p) return defaut;
    if (Array.isArray(p)) { const f = p.find(x => x.name === nom); return f ? f.value : defaut; }
    return p[nom] !== undefined ? p[nom] : defaut;
  }
  COA.prop = prop;

  COA.lireNiveau = function (cle) {
    const carte = window.TileMaps && window.TileMaps[cle];
    if (!carte) throw new Error('Niveau introuvable : ' + cle + ' (vérifie le <script> dans index.html)');
    const COLS = carte.width, ROWS = carte.height;

    // Table « numéro de tuile (gid) -> code du jeu »
    const gidCode = {};
    for (const ts of carte.tilesets) {
      for (const t of (ts.tiles || [])) {
        const code = CODES[prop(t, 'type')];
        if (code) gidCode[ts.firstgid + t.id] = code;
      }
    }

    const grid = new Uint8Array(COLS * ROWS);
    for (const nomCalque of ['Terrain', 'Secrets']) {
      const c = carte.layers.find(l => l.name === nomCalque && l.type === 'tilelayer');
      if (!c) continue;
      c.data.forEach((gid, i) => { const code = gidCode[gid & 0x1fffffff]; if (code) grid[i] = code; });
    }
    const at = (x, y) => {
      if (x < 0 || x >= COLS) return 1;   // les bords gauche/droit sont des murs
      if (y < 0 || y >= ROWS) return 0;
      return grid[y * COLS + x];
    };

    const calqueObjets = carte.layers.find(l => l.type === 'objectgroup' && l.name === 'Objets');
    const objets = (calqueObjets ? calqueObjets.objects : []).map(o => ({
      type: o.type || o.class || '', nom: o.name, x: o.x, y: o.y, o
    }));

    return { cle, carte, COLS, ROWS, grid, at, objets,
      nom: prop(carte, 'nom', cle), runesTotal: prop(carte, 'runes_total', 0) };
  };
})();
