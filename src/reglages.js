/* =====================================================================
   RÉGLAGES DU JEU
   Tous les chiffres qui règlent la sensation de jeu sont ici.
   Tu peux les modifier sans risque : enregistre, puis recharge la page.
   ===================================================================== */
window.COA = window.COA || {};

COA.R = {
  // --- Écran (en pixels « monde ») ---
  LARGEUR: 640,            // largeur de la vue en paysage
  LARGEUR_PORTRAIT: 440,   // largeur de la vue en portrait (téléphone vertical)
  HAUTEUR: 360,
  TUILE: 32,               // taille d'une tuile Tiled
  QUALITE_MAX: 2,          // netteté maximale (1 = économe, 2 = net sur écran Retina)

  // --- Kairo : déplacement ---
  VITESSE_COURSE: 210,
  VITESSE_COURSE_ATTAQUE: 90,  // vitesse au sol pendant un coup d'épée
  ACCEL_SOL: 1900, FREIN_SOL: 2200,
  ACCEL_AIR: 1400, FREIN_AIR: 520,

  // --- Kairo : saut ---
  IMPULSION_SAUT: 530,
  IMPULSION_DOUBLE_SAUT: 480,
  GRAVITE_MONTEE_MAINTENUE: 1450, // bouton SAUT maintenu = saut plus haut
  GRAVITE_MONTEE: 2900,
  GRAVITE_CHUTE: 2300,
  CHUTE_MAX: 720,
  TEMPS_COYOTE: 0.10,     // on peut encore sauter 0,1 s après avoir quitté le bord
  TAMPON_SAUT: 0.13,      // un appui juste avant l'atterrissage est mémorisé

  // --- Kairo : dash ---
  DASH_VITESSE: 560,
  DASH_DUREE: 0.17,
  DASH_ENTRE_DEUX: 0.12,  // délai minimal entre deux dashs (s)

  // --- Kairo : énergie (jauge du HUD, consommée par le dash) ---
  ENERGIE_MAX: 3,          // nombre de charges
  ENERGIE_DASH: 1,         // charges consommées par un dash
  ENERGIE_RECHARGE: 1.0,   // secondes pour regagner 1 charge
  ENERGIE_RECHARGE_AMELIOREE: 0.5, // avec « Pas de l'éclair »

  // --- Kairo : épée ---
  COUP_DUREE: 0.22,
  COUP_FINAL_DUREE: 0.30,  // 3e coup du combo
  FENETRE_COMBO: 0.28,

  // --- Vie ---
  VIE_DE_BASE: 3,
  INVULNERABLE_APRES_COUP: 1.1,
  TOUCHE_DUREE: 0.35,      // durée de l'image « touché » de Kairo (s), puis il clignote
  TOUCHE_FLASH: 0.09       // flash blanc au moment du coup (s)
};

/* Boss final : le Geôlier de Cristal (logique dans src/scenes/boss.js) */
COA.R.BOSS = {
  PV: 50,                      // dégâts seulement quand le cœur est visible
  VITESSE_MARCHE: 45,
  MARCHE: 1.6,                 // temps de marche avant l'attaque suivante (s)
  PREPARE: 0.8, PREPARE_ENRAGE: 0.55,         // yeux rouges avant la charge (s)
  VITESSE_CHARGE: 380, VITESSE_CHARGE_ENRAGE: 470,
  ETOURDI: 2.5, ETOURDI_ENRAGE: 2.0,           // cœur visible après le choc (s)
  RONCES: 3, RONCES_ENRAGE: 5,                 // ronces par vague
  RONCE_AVERTISSEMENT: 0.6                     // sol qui craque avant la ronce (s)
};

/* Améliorations achetées avec les éclats (écran « Évolution de Kairo ») */
COA.AMELIORATIONS = [
  { id: 'hp',   n: "Cœur d'orage",     d: '+1 point de vie',                     max: 2, c: [25, 45] },
  { id: 'dmg',  n: 'Lame foudroyante', d: '+1 dégât à chaque coup',              max: 1, c: [40] },
  { id: 'dash', n: "Pas de l'éclair",  d: "L'énergie se recharge 2× plus vite",  max: 1, c: [30] },
  { id: 'jump', n: 'Triple saut',      d: "Un saut de plus en l'air",            max: 1, c: [60] }
];

/* Liste des niveaux, dans l'ordre du jeu.
   - monde : décor (tuiles, fond, ennemis) ; « foret » = décor du niveau 1, les autres sont dans src/art/mondes/
   - suite : le portail de fin mène directement à ce niveau (l'arène du boss)
   - arene : salle de boss ; un niveau se débloque quand celui d'avant est terminé
   Pour ajouter un niveau : sa carte dans niveaux/ (Tiled, export « JavaScript map files »),
   son <script> dans index.html, et une ligne ici. */
COA.NIVEAUX = [
  { cle: 'niveau1', n: 1, nom: "La Forêt d'Aetheria", monde: 'foret', suite: 'arene' },
  { cle: 'arene', nom: "L'Antre du Geôlier", monde: 'foret', arene: 'Le Geôlier de Cristal' },
  { cle: 'niveau2', n: 2, nom: 'Les Îles Célestes', monde: 'iles', suite: 'arene2' },
  { cle: 'arene2', nom: 'Le Nid du Griffon', monde: 'iles', arene: "Le Griffon d'Orage" },
  { cle: 'niveau3', n: 3, nom: 'Le Marais des Brumes', monde: 'marais', suite: 'arene3' },
  { cle: 'arene3', nom: 'La Mare Royale', monde: 'marais', arene: 'La Reine Crapaude' },
  { cle: 'niveau4', n: 4, nom: 'Les Mines de Cristal', monde: 'mines', suite: 'arene4' },
  { cle: 'arene4', nom: 'La Galerie du Ver', monde: 'mines', arene: 'Le Ver de Cristal' },
  { cle: 'niveau5', n: 5, nom: 'Le Temple des Sables', monde: 'temple', suite: 'arene5' },
  { cle: 'arene5', nom: 'La Chambre du Pharaon', monde: 'temple', arene: 'Le Pharaon-Scarabée' },
  { cle: 'niveau6', n: 6, nom: 'Le Bois des Lueurs', monde: 'lueurs', suite: 'arene6' },
  { cle: 'arene6', nom: 'La Clairière-Mère', monde: 'lueurs', arene: 'La Mère-Champignon' },
  { cle: 'niveau7', n: 7, nom: 'La Cité Engloutie', monde: 'cite', suite: 'arene7' },
  { cle: 'arene7', nom: 'La Fosse du Léviathan', monde: 'cite', arene: 'Le Léviathan-Lanterne' },
  { cle: 'niveau8', n: 8, nom: 'Les Pics Gelés', monde: 'givre', suite: 'arene8' },
  { cle: 'arene8', nom: 'La Grotte du Yéti', monde: 'givre', arene: 'Le Yéti des Glaces' },
  { cle: 'niveau9', n: 9, nom: 'La Nécropole Hantée', monde: 'necropole', suite: 'arene9' },
  { cle: 'arene9', nom: 'La Salle du Trône', monde: 'necropole', arene: 'Le Roi Spectral' },
  { cle: 'niveau10', n: 10, nom: 'Le Cœur du Volcan', monde: 'volcan', suite: 'arene10' },
  { cle: 'arene10', nom: 'Le Cratère', monde: 'volcan', arene: 'Le Seigneur de Magma' },
  { cle: 'niveau11', n: 11, nom: "La Tour de l'Horloger", monde: 'horloge', suite: 'arene11' },
  { cle: 'arene11', nom: 'Le Cadran', monde: 'horloge', arene: "L'Horloger" }
];
COA.infoNiveau = cle => COA.NIVEAUX.find(n => n.cle === cle) || COA.NIVEAUX[0];
// Niveau suivant dans la liste (après une victoire)
COA.niveauSuivant = cle => { const i = COA.NIVEAUX.findIndex(n => n.cle === cle); const n = COA.NIVEAUX[i + 1]; return n && window.TileMaps && TileMaps[n.cle] ? n : null; };

/* Mécaniques des mondes (plates-formes qui bougent, courants d'air…) : logique dans src/scenes/mecaniques.js */
COA.R.MECA = {
  FRAGILE_AVANT: 0.5,     // s entre le contact et la chute d'une plate-forme fragile
  FRAGILE_RETOUR: 3.0,    // s avant qu'elle réapparaisse
  REBOND: 820,            // impulsion d'un champignon / ressort (le saut normal = 530)
  COURANT: 3400,          // accélération d'un courant d'air (px/s², la gravité en chute = 2300)
  COURANT_MAX: 330,       // vitesse max dans un courant
  SABLE_VITESSE: 0.45,    // vitesse de course dans le sable mouvant (× normale)
  SABLE_SAUT: 0.7,        // force du saut dans le sable mouvant
  GLACE_ACCEL: 0.25,      // accélération / freinage sur la glace (× normal)
  SPECTRE_PERIODE: 3.2,   // plates-formes spectrales : visibles / cachées en alternance (s)
  GEYSER_PERIODE: 3.0, GEYSER_ACTIF: 1.1,
  TOMBE_DELAI: 0.35, TOMBE_RETOUR: 4.0
};

/* Couleurs utilisées pour les halos lumineux */
COA.C = {
  CY: [79, 190, 255], CW: [200, 240, 255], GOLD: [255, 211, 110], MAG: [255, 90, 200],
  ORA: [255, 170, 70], GRN: [160, 255, 140]
};

/* Petits outils mathématiques */
COA.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
COA.approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
COA.ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
COA.h2 = function (x, y) { // bruit déterministe (pour que le décor soit toujours le même)
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
COA.fmt = t => { const s = Math.floor(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
COA.isTouch = ('ontouchstart' in window) || matchMedia('(pointer:coarse)').matches;
