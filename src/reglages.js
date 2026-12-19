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
  ENERGIE_RECHARGE_PALIERS: [1, 1.5, 2], // vitesse de recharge selon « Pas de l'éclair »
  REJOUER_GAIN: 0.5,       // part des éclats gardée en rejouant un niveau déjà fini (sauf record battu)
  PRIME_RUNES: 100,        // éclats offerts la 1re fois qu'on finit un niveau avec toutes ses runes
  // Difficulté : cœurs en plus, PV des boss (×), PV des ennemis (+), cœurs rendus aux points de sauvegarde
  DIFFICULTES: {
    facile:    { nom: 'Facile',    coeurs: 2, boss: 0.7, ennemis: 0, soin: true },
    normal:    { nom: 'Normal',    coeurs: 0, boss: 1,   ennemis: 0, soin: true },
    difficile: { nom: 'Difficile', coeurs: 0, boss: 1.3, ennemis: 1, soin: false }
  },
  AIMANT_PORTEE: [46, 92, 184],
  // Médailles de temps : temps de référence (or) d'un niveau = longueur jusqu'au portail ÷ (VITESSE_COURSE × MEDAILLE_ALLURE) ;
  // boss = MEDAILLE_BOSS_BASE + PV du boss × MEDAILLE_BOSS_PV. Argent et bronze = or × MEDAILLE_FACTEURS. Estimations à ajuster après les tests.
  MEDAILLE_ALLURE: 0.62, MEDAILLE_BOSS_BASE: 25, MEDAILLE_BOSS_PV: 0.9,
  MEDAILLE_FACTEURS: [1.8, 1.35, 1],            // bronze, argent, or
  MEDAILLE_PRIME: [10, 20, 40],                 // éclats offerts la 1re fois pour bronze, argent, or (cumulables)
  // Autels cachés : un par monde (dans le dernier passage secret du niveau). 3 fragments = 1 palier d'amélioration gratuit.
  AUTEL_FRAGMENTS: 3,
  // Ruée des boss : cœurs rendus entre deux boss, prime la 1re fois
  RUEE_SOIN: 1, RUEE_PRIME: 300,  // distance à laquelle les éclats sont attirés (px) selon « Aimant à éclats »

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
/* Évolution de Kairo (boutique). c = prix de chaque palier, en éclats.
   Repère : un premier passage des 11 niveaux rapporte environ 3 500 éclats ;
   tout acheter coûte 3 430 éclats, les tenues servent à dépenser le reste. */
/* Numéro de version affiché (écran titre, pause, formulaire d'avis) : à changer à chaque mise en ligne */
COA.VERSION = 'bêta 0.7.1 · 19/12/2026';
/* Lien du formulaire de retours (Tally ou Google Forms, à créer par okba). Vide = le bouton copie les infos de version. */
COA.AVIS_URL = '';

COA.AMELIORATIONS = [
  { id: 'hp',      n: "Cœur d'orage",     d: '+1 point de vie',                          max: 4, c: [60, 150, 300, 500] },
  { id: 'dmg',     n: 'Lame foudroyante', d: '+1 dégât à chaque coup',                   max: 2, c: [150, 500] },
  { id: 'dash',    n: "Pas de l'éclair",  d: "L'énergie se recharge plus vite (×1,5 puis ×2)", max: 2, c: [100, 300] },
  { id: 'energie', n: 'Réserve d\'Aether',  d: "+1 charge d'énergie (dash)",                max: 2, c: [200, 450] },
  { id: 'jump',    n: 'Triple saut',      d: "Un saut de plus en l'air",                 max: 1, c: [400] },
  { id: 'aimant',  n: 'Aimant à éclats',  d: 'Attire les éclats proches (portée ×2 puis ×4)', max: 2, c: [80, 250] }
];

/* Tenues de Kairo (cosmétiques, aucun effet sur le jeu).
   prix : à acheter avec des éclats ; boss : offerte quand ce boss est vaincu (clé de son arène).
   pal : couleurs remplacées (lettres de la palette de assets/kairo/source/kairo.py) ; aura : couleur du dash et du halo. */
COA.TENUES = [
  { id: 'orage',   nom: "Tenue d'orage",     prix: 0, aura: [79, 209, 255], pal: {} },
  { id: 'braise',  nom: 'Braise',            prix: 400, aura: [255, 140, 60],
    pal: { l: [245, 140, 70], Y: [255, 150, 60], y: [210, 100, 30], R: [240, 90, 40], r: [180, 50, 30], q: [170, 90, 60] } },
  { id: 'jade',    nom: 'Jade',              prix: 600, aura: [90, 240, 160],
    pal: { G: [28, 60, 48], g: [16, 36, 30], l: [100, 230, 160], Y: [90, 240, 160], y: [40, 170, 110], R: [50, 200, 120], r: [30, 130, 80], P: [30, 44, 40], p: [16, 24, 22], q: [70, 150, 110] } },
  { id: 'givre',   nom: 'Givre',             prix: 800, aura: [190, 235, 255],
    pal: { H: [220, 236, 250], h: [150, 176, 210], L: [255, 255, 255], G: [200, 214, 232], g: [140, 158, 186], l: [255, 255, 255], Y: [160, 220, 255], y: [100, 170, 220], R: [130, 200, 255], r: [80, 140, 210], P: [70, 90, 130], p: [44, 58, 90], q: [150, 190, 230] } },
  { id: 'ombre',   nom: 'Ombre',             prix: 1000, aura: [180, 110, 255],
    pal: { H: [40, 34, 50], h: [24, 20, 32], L: [90, 70, 120], l: [170, 110, 250], Y: [190, 120, 255], y: [130, 70, 210], R: [160, 90, 250], r: [100, 50, 180], q: [110, 80, 170], M: [190, 160, 255], O: [180, 110, 255], o: [110, 60, 180] } },
  { id: 'soleil',  nom: 'Soleil levant',     prix: 1500, aura: [255, 215, 90],
    pal: { H: [240, 190, 70], h: [190, 130, 40], L: [255, 230, 140], G: [238, 230, 214], g: [190, 178, 160], l: [255, 220, 120], Y: [255, 210, 80], y: [210, 160, 40], R: [255, 196, 60], r: [200, 140, 30], P: [120, 70, 40], p: [80, 46, 26], q: [220, 170, 90] } },
  { id: 'geolier', nom: 'Cristal du Geôlier', boss: 'arene', aura: [255, 110, 170],
    pal: { G: [60, 40, 60], g: [36, 24, 40], l: [255, 140, 190], Y: [255, 120, 180], y: [200, 70, 140], R: [255, 100, 160], r: [190, 50, 120], q: [180, 90, 140] } },
  { id: 'griffon', nom: "Plumes du Griffon", boss: 'arene2', aura: [255, 226, 90],
    pal: { G: [70, 82, 120], g: [46, 52, 86], l: [255, 230, 120], Y: [255, 214, 70], y: [210, 160, 40], R: [240, 236, 220], r: [190, 184, 170], P: [50, 56, 84], p: [30, 34, 56], q: [140, 150, 190] } },
  { id: 'spectre', nom: 'Linceul spectral',  boss: 'arene9', aura: [140, 240, 200],
    pal: { G: [40, 70, 66], g: [24, 44, 42], l: [150, 250, 210], Y: [140, 240, 200], y: [80, 180, 150], R: [120, 230, 190], r: [60, 160, 130], S: [200, 220, 214], s: [150, 176, 170], q: [90, 170, 150] } },
  { id: 'magma',   nom: 'Écailles de magma', boss: 'arene10', aura: [255, 110, 40],
    pal: { G: [70, 46, 44], g: [44, 28, 28], l: [255, 130, 50], Y: [255, 120, 40], y: [200, 60, 20], R: [255, 90, 30], r: [190, 50, 20], H: [30, 26, 30], h: [16, 14, 18], L: [255, 120, 40], q: [180, 80, 40] } },
  { id: 'runes', nom: 'Gardien des runes', runes: true, aura: [120, 255, 230],
    pal: { G: [30, 60, 64], g: [18, 38, 42], l: [255, 220, 120], Y: [255, 210, 90], y: [200, 150, 40], R: [110, 240, 220], r: [50, 170, 160], P: [24, 40, 46], p: [14, 24, 28], q: [90, 170, 160], O: [120, 255, 230], o: [60, 180, 170] } },
  { id: 'horloger', nom: "Livrée de l'Horloger", boss: 'arene11', aura: [240, 200, 120],
    pal: { G: [110, 70, 50], g: [70, 44, 34], l: [240, 204, 120], Y: [220, 170, 80], y: [160, 110, 40], R: [200, 150, 70], r: [140, 96, 40], P: [60, 44, 36], p: [40, 28, 24], q: [180, 140, 90] } },
  { id: 'champion', nom: 'Champion de la Ruée', ruee: true, aura: [255, 70, 90],
    pal: { H: [30, 22, 26], h: [16, 12, 14], G: [120, 20, 36], g: [76, 12, 24], l: [255, 220, 120], Y: [255, 80, 90], y: [190, 30, 50], R: [255, 200, 80], r: [200, 140, 30], P: [40, 30, 34], p: [24, 18, 20], q: [200, 70, 80] } }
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
