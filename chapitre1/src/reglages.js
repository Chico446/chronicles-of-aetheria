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
  // Cachettes (src/scenes/secrets.js, demandé par okba le 26/12 : plus dures à trouver)
  SECRETS_OBJETS: false,   // vrai = anciennes cachettes en objets (caisses, barque) bien visibles
  MUR_FISSURE_PV: 3,       // coups pour briser un mur fissuré (le coup final du combo compte double ; Onde ou Poids : d'un coup)
  ECHO_RAYON: 170,         // distance à laquelle une Onde / le Poids révèle un fragment en écho (px)
  QUALITE_MAX: 2,          // netteté maximale (1 = économe, 2 = net sur écran Retina)

  // --- Kaïren : déplacement ---
  VITESSE_COURSE: 210,
  VITESSE_COURSE_ATTAQUE: 90,  // vitesse au sol pendant un coup d'épée
  ACCEL_SOL: 1900, FREIN_SOL: 2200,
  ACCEL_AIR: 1400, FREIN_AIR: 520,

  // --- Kaïren : saut ---
  IMPULSION_SAUT: 530,
  IMPULSION_DOUBLE_SAUT: 480,
  GRAVITE_MONTEE_MAINTENUE: 1450, // bouton SAUT maintenu = saut plus haut
  GRAVITE_MONTEE: 2900,
  GRAVITE_CHUTE: 2300,
  CHUTE_MAX: 720,
  TEMPS_COYOTE: 0.10,     // on peut encore sauter 0,1 s après avoir quitté le bord
  TAMPON_SAUT: 0.13,      // un appui juste avant l'atterrissage est mémorisé

  // --- Kaïren : Onde de choc (le dash de la cloche) ---
  ONDE_RAYON: 70,          // rayon de l'onde (px) : les ennemis dedans sont repoussés
  ONDE_DEGATS: 1,          // dégâts de l'onde
  DASH_VITESSE: 560,
  DASH_DUREE: 0.17,
  DASH_ENTRE_DEUX: 0.12,  // délai minimal entre deux dashs (s)

  // --- Kaïren : énergie (jauge du HUD, consommée par le dash) ---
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

  // --- Kaïren : épée ---
  COUP_DUREE: 0.22,
  COUP_FINAL_DUREE: 0.30,  // 3e coup du combo
  FENETRE_COMBO: 0.28,

  // --- Vie ---
  VIE_DE_BASE: 3,
  INVULNERABLE_APRES_COUP: 1.1,
  TOUCHE_DUREE: 0.35,      // durée de l'image « touché » de Kaïren (s), puis il clignote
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

/* Améliorations achetées avec les éclats (écran « Évolution de Kaïren ») */
/* Évolution de Kaïren (boutique). c = prix de chaque palier, en éclats.
   Repère : un premier passage des 11 niveaux rapporte environ 3 500 éclats ;
   tout acheter coûte 3 430 éclats, les tenues servent à dépenser le reste. */
/* Numéro de version affiché (écran titre, pause, formulaire d'avis) : à changer à chaque mise en ligne */
COA.VERSION = 'chapitres 1 à 12 (essai) · 26/12/2026';
/* Lien du formulaire de retours (Tally ou Google Forms, à créer par okba). Vide = le bouton copie les infos de version. */
COA.AVIS_URL = '';

COA.AMELIORATIONS = [
  { id: 'hp',      n: 'Cœur de marin',      d: '+1 point de vie',                              max: 4, c: [60, 150, 300, 500] },
  { id: 'dmg',     n: 'Cloche affûtée',     d: '+1 dégât à chaque coup de cloche',             max: 2, c: [150, 500] },
  { id: 'dash',    n: 'Souffle long',       d: 'La Résonance revient plus vite (×1,5 puis ×2)', max: 2, c: [100, 300] },
  { id: 'energie', n: 'Écho profond',       d: '+1 charge de Résonance',                       max: 2, c: [200, 450] },
  { id: 'jump',    n: "Troisième marche",  d: "Une Marche d'onde de plus en l'air",           max: 1, c: [400] },
  { id: 'aimant',  n: 'Appel des éclats',   d: 'Attire les éclats proches (portée ×2 puis ×4)', max: 2, c: [80, 250] }
];

/* Foulards de Kaïren (1er cosmétique, validé par okba le 21/12) : seule la teinte du foulard change.
   pal = couleurs du foulard { R: principale, r: ombre, Q: reflet } ; aura = lueur de la cloche (cyan du Retour).
   prix = en éclats ; boss = clé de l'arène à gagner pour le débloquer. Jamais portés dans les épisodes (tenue canon). */
const CYAN_RETOUR = [99, 217, 234];
COA.TENUES = [
  { id: 'rouge',     nom: 'Foulard rouge (canon)', prix: 0, aura: CYAN_RETOUR, pal: {} },
  { id: 'ocre',      nom: 'Foulard ocre',      prix: 300, aura: CYAN_RETOUR, pal: { R: [214, 140, 48], r: [150, 88, 30], Q: [246, 196, 100] } },
  { id: 'algue',     nom: 'Foulard algue',     prix: 500, aura: CYAN_RETOUR, pal: { R: [58, 150, 96], r: [30, 96, 62], Q: [120, 206, 140] } },
  { id: 'lagon',     nom: 'Foulard lagon',     prix: 700, aura: CYAN_RETOUR, pal: { R: [46, 113, 134], r: [26, 70, 90], Q: [96, 176, 196] } },
  { id: 'ecume',     nom: "Foulard d'écume",   prix: 1000, aura: CYAN_RETOUR, pal: { R: [233, 224, 201], r: [176, 164, 140], Q: [255, 250, 236] } },
  { id: 'collecteur', nom: 'Foulard du Collecteur', boss: 'c1_arene', aura: CYAN_RETOUR, pal: { R: [141, 122, 215], r: [92, 74, 160], Q: [196, 182, 250] } }
];

/* Liste des niveaux, dans l'ordre du jeu.
   - monde : décor (tuiles, fond, ennemis) ; « foret » = décor du niveau 1, les autres sont dans src/art/mondes/
   - suite : le portail de fin mène directement à ce niveau (l'arène du boss)
   - arene : salle de boss ; un niveau se débloque quand celui d'avant est terminé
   Pour ajouter un niveau : sa carte dans niveaux/ (Tiled, export « JavaScript map files »),
   son <script> dans index.html, et une ligne ici. */
COA.NIVEAUX = [
  // Chapitre 1 « La Cloche des Oubliés » (S1E01, Brèche-Lune). pouvoirs : ce que Kaïren sait faire dans
  // ce niveau (saut toujours ; coup = frapper avec la cloche ; onde = Onde de choc ; marche = Marche d'onde).
  // Au quai principal, il n'a pas encore remonté la cloche ; à la plage, elle reste muette jusqu'au premier Accord (fin du niveau 2).
  { cle: 'c1_quai', n: 1, nom: 'Le Quai principal', monde: 'breche', pouvoirs: [], sansCloche: true, finPonton: true, secretVisuel: 'caisses',
    rencontres: [{ x: 30, scene: 'c1_quai:orla' }, { x: 125, scene: 'c1_quai:marin' }, { x: 180, scene: 'c1_quai:tilo' }] },
  { cle: 'c1_plage', n: 2, nom: 'La Plage des épaves', monde: 'breche_sec', pouvoirs: [], secretVisuel: 'barque' },
  { cle: 'c1_ancien_quai', n: 3, nom: "L'Ancien quai", monde: 'breche_sec', suite: 'c1_arene' },
  { cle: 'c1_arene', nom: 'Le Fond du port', monde: 'breche_sec', arene: 'Le Collecteur' },
  // Chapitre 2 « Le Prix du Retour » (S1E02) : pas de boss (l'épisode n'a pas de combat). Découverte (quais au lendemain,
  // rencontres de la séquence 1), nouvelle mécanique (coquillages-échos de la falaise), moment fort (la marée du soir).
  { cle: 'c2_quais', n: 4, nom: 'Les Quais endommagés', bandages: true, monde: 'breche', secretVisuel: 'caisses',
    rencontres: [{ x: 26, scene: 'c2_quais:marchande' }, { x: 100, scene: 'c2_quais:mere' }, { x: 170, scene: 'c2_quais:tilo' }, { x: 240, scene: 'c2_quais:orla' }] },
  { cle: 'c2_falaise', n: 5, nom: 'Le Sentier de la falaise', bandages: true, monde: 'falaise', secretVisuel: 'caisses' },
  { cle: 'c2_maree', n: 6, nom: 'La Marée du soir', bandages: true, monde: 'breche_soir', finPonton: true },
  // Chapitre 3 « Les Cartes qui saignent » (S1E03) : tout l'épisode sans Résonance (script : « poulie, compas, lanterne »,
  // diversion « à mains nues, sans cloche ») : aucun pouvoir, saut simple. Pas de boss.
  { cle: 'c3_toits', n: 7, nom: 'Les Toits sous la pluie', monde: 'pluie', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c3_entrepots', n: 8, nom: 'Les Entrepôts du vieux port', monde: 'entrepot', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c3_incendie', n: 9, nom: "L'Entrepôt en flammes", monde: 'entrepot', pouvoirs: [] },
  // Chapitre 4 « Le Phare inversé » (S1E04) : « Kaïren n'utilise qu'un filet de Résonance ». Seule l'Onde, et seulement
  // dans le phare inversé (« le phare d'en bas parle avec le son ») pour les coquillages-échos. Ni ennemi ni boss.
  { cle: 'c4_cap', n: 10, nom: 'Le Cap sans oiseaux', monde: 'cap', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c4_phare', n: 11, nom: 'Le Phare inversé', monde: 'phare_inverse', pouvoirs: ['onde'], secretVisuel: 'caisses' },
  { cle: 'c4_maree', n: 12, nom: 'La Marée qui remonte', monde: 'phare_inverse', pouvoirs: [] },
  // Chapitre 5 « Le Serment brisé » (S1E05) : ni ennemi ni boss. À la tour, « Garde ta cloche » : ni Onde ni Coup,
  // seule la Marche d'onde pour grimper pendant que l'eau noire monte.
  { cle: 'c5_route', n: 13, nom: 'La Route côtière', monde: 'falaise', secretVisuel: 'caisses' },
  { cle: 'c5_village', n: 14, nom: 'Pierre-Basse', monde: 'pierre_basse', secretVisuel: 'barque' },
  { cle: 'c5_tour', n: 15, nom: 'La Tour de treuil', monde: 'pierre_basse', pouvoirs: ['marche'], finPonton: true },
  // Chapitre 6 « Le Poids des noms » (S1E06) : ni ennemi ni boss (les échos ne sont pas hostiles). Dans le dépôt, pas de cloche :
  // le moindre tintement fait paniquer les échos (« Pas de cloche. Parle-leur. »).
  { cle: 'c6_tempete', n: 16, nom: 'La Côte dans la tempête', monde: 'tempete', secretVisuel: 'caisses' },
  { cle: 'c6_depot', n: 17, nom: 'Le Dépôt maritime', monde: 'depot', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c6_echos', n: 18, nom: "L'Écho des absents", monde: 'depot', pouvoirs: [] },
  // Chapitre 7 « L'Île sans ombre » (S1E07) : la cloche revient (impulsion courte, onde de choc) ; boss : le Mangeur de noms,
  // combat « Rendre les souvenirs » (src/scenes/boss-mangeur.js), choisi par okba le 25/12.
  { cle: 'c7_port', n: 19, nom: 'Le Port de Grise-Anse', monde: 'grise_anse', secretVisuel: 'barque' },
  { cle: 'c7_ruelles', n: 20, nom: 'Les Ruelles sans ombre', monde: 'grise_anse_nuit', secretVisuel: 'caisses' },
  { cle: 'c7_colline', n: 21, nom: 'La Colline de la citerne', monde: 'grise_anse_nuit', suite: 'c7_citerne' },
  { cle: 'c7_citerne', nom: 'La Citerne', monde: 'grise_anse_nuit', arene: 'Le Mangeur de noms' },
  // Chapitre 8 « Le Marchand de souvenirs » (S1E08) ; boss : le Siphon, combat « Couper les tubes » (src/scenes/boss-siphon.js)
  { cle: 'c8_marche', n: 22, nom: 'Le Marché des Lanternes', monde: 'lanternes', secretVisuel: 'barque' },
  { cle: 'c8_etals', n: 23, nom: 'Les Étals de fioles', monde: 'lanternes', secretVisuel: 'caisses' },
  { cle: 'c8_cale', n: 24, nom: 'La Cale du Courtier', monde: 'cale_courtier', suite: 'c8_barque' },
  { cle: 'c8_barque', nom: 'La Barque du Courtier', monde: 'lanternes', arene: 'Le Siphon' },
  // Chapitre 9 « La Cloche muette » (S1E09) : dans le Bassin d'Hal la cloche ne répond plus (aucun pouvoir), pas de boss
  { cle: 'c9_gradins', n: 25, nom: "Les Gradins d'Hal", monde: 'bassin_hal', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c9_bassin', n: 26, nom: 'Le Bassin des regrets', monde: 'bassin_hal', pouvoirs: [], secretVisuel: 'barque' },
  { cle: 'c9_passage', n: 27, nom: 'Le Passage latéral', monde: 'passage_hal', pouvoirs: [] },
  // Chapitre 10 « Les Veilleurs de sel » (S1E10) : infiltration, la cloche ne sonne pas contre des gardes (aucun pouvoir), pas de boss
  { cle: 'c10_saline', n: 28, nom: 'La Saline de Salvaire', monde: 'saline', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c10_archives', n: 29, nom: 'Les Archives scellées', monde: 'archives', pouvoirs: [], secretVisuel: 'caisses' },
  { cle: 'c10_alarme', n: 30, nom: "L'Alarme", monde: 'archives', pouvoirs: [] },
  // Chapitre 11 « La Marée noire » (S1E11) : Résonance dosée (coups et Onde de choc, pas de Marche d'onde), Noyés attirés par les balises, pas de boss
  { cle: 'c11_baie', n: 31, nom: 'La Baie de Corne-Rouge', monde: 'corne_rouge', pouvoirs: ['coup', 'onde'], secretVisuel: 'barque' },
  { cle: 'c11_recifs', n: 32, nom: 'Les Récifs', monde: 'recifs_noirs', pouvoirs: ['coup', 'onde'], secretVisuel: 'caisses' },
  // 4e niveau du chapitre 11 (l'histoire l'exige : séq. 5) : joué avec Brann, étouffer les balises avec le Poids (src/scenes/balises.js)
  { cle: 'c11_balises', n: 33, nom: 'Les Balises', monde: 'recifs_noirs', perso: 'brann', balises: 4, secretVisuel: 'caisses' },
  { cle: 'c11_tour', n: 34, nom: 'La Tour de garde', monde: 'recifs_noirs', pouvoirs: ['coup', 'onde'] },
  // Chapitre 12 « La Route d'Elya » (S1E12) : fin de la saison 1, aucun combat dans l'épisode (pas d'ennemi), tous les pouvoirs
  { cle: 'c12_chaussee', n: 35, nom: 'La Chaussée', monde: 'pointe_marees', secretVisuel: 'barque' },
  { cle: 'c12_observatoire', n: 36, nom: "L'Observatoire", monde: 'observatoire', secretVisuel: 'caisses' },
  { cle: 'c12_rosace', n: 37, nom: 'La Rosace', monde: 'observatoire' }
];
/* Les 22 niveaux de la bêta 0.12 (Aetheria) restent dans niveaux/ et assets/ comme réserve de mécaniques. */
// Kaïren aux mains bandées (début de l'E02 validé le 29/12, selon le projet vidéo) : dans un niveau marqué bandages (chapitre 2 seulement)
COA.bandages = sc => !!(sc && sc.niv && (COA.infoNiveau(sc.niv.cle) || {}).bandages);
// Kaïren sans la cloche (avant l'épave) : dans un niveau marqué sansCloche ; sur la carte, tant que ce niveau n'est pas fait
COA.sansCloche = sc => {
  if (sc && sc.niv) return !!(COA.infoNiveau(sc.niv.cle) || {}).sansCloche;
  const n = COA.NIVEAUX.find(x => x.sansCloche); return !!n && !(COA.etatNiveau && COA.etatNiveau(n.cle).fait);
};
COA.pouvoir = (cle, p) => { const n = COA.infoNiveau(cle); return !n.pouvoirs || n.pouvoirs.includes(p); };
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
  TOMBE_DELAI: 0.35, TOMBE_RETOUR: 4.0,
  // coquillages-échos (chapitre 2) : une Onde de choc proche les fait chanter, ils gardent le son en marche solide
  ECHO_RAYON: 200, ECHO_DELAI: 0.25, ECHO_DUREE: 4.0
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
