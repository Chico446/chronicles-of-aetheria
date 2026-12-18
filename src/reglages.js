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

/* Liste des niveaux. Pour ajouter le niveau 2 : dessine-le dans Tiled,
   exporte-le en « JavaScript map files » dans niveaux/, ajoute son <script>
   dans index.html et une ligne ici. */
COA.NIVEAUX = [
  { cle: 'niveau1', nom: "La Forêt d'Aetheria", suite: 'arene' },  // suite : le portail mène directement à ce niveau
  { cle: 'arene', nom: "L'Antre du Geôlier" }   // arène du boss (provisoire : après le niveau 1)
];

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
