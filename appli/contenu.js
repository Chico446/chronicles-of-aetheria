/* =====================================================================
   CONTENU DE L'APPLI : le seul fichier à modifier pour ajouter un chapitre.
   Un chapitre = une suite d'étapes, dans l'ordre : 'video' (un acte), 'niveau' (joué par le jeu)
   ou 'saison' (vidéo de 30 s qui annonce la saison suivante).
   avenir: true = l'étape est seulement annoncée ; retirer ce mot quand le fichier existe.
   La vidéo de lancement n'est pas ici : elle ne sert qu'à l'ouverture (lancement/, index.html).
   ===================================================================== */
window.EPISODES = [{
  id: 's1e01',
  titre: 'La Cloche des Oubliés',
  etapes: [
    { id: 'acte1', type: 'video', titre: 'Le port de Brèche-Lune', fichier: 'episode/s1e01-acte1.mp4', duree: '1:41', image: 'images/acte1.jpg',
      // scènes du jeu qui racontent la même chose : sautées si l'acte a été regardé en entier
      raconte: ['intro', 'c1_quai:orla', 'c1_quai:marin', 'c1_quai:tilo'] },
    { id: 'n1', type: 'niveau', cle: 'c1_quai', titre: 'Le Quai principal', image: 'images/n1.jpg',
      // la suite est montrée par l'acte 2 : le jeu ne la raconte pas à la fin du niveau
      raconte: ['c1_quai:apres'],
      secrets: ['c1_quai-rune1', 'c1_quai-rune2'], indice: 'acte1', cadeau: 'ocre' },
    { id: 'acte2', type: 'video', titre: 'L\'épave et la cloche', fichier: 'episode/s1e01-acte2.mp4', duree: '4:38', image: 'images/acte2.jpg', raconte: [] },
    { id: 'n2', type: 'niveau', cle: 'c1_plage', titre: 'La Plage des épaves', image: 'images/n2.jpg',
      secrets: ['c1_plage-rune1', 'c1_plage-rune2'], cadeau: 'algue' },
    { id: 'n3', type: 'niveau', cle: 'c1_ancien_quai', titre: 'L\'Ancien quai', image: 'images/n3.jpg',
      secrets: ['c1_ancien_quai-rune1', 'c1_ancien_quai-rune2', 'c1_ancien_quai-rune3', 'c1_ancien_quai-rune4'] },
    { id: 'boss', type: 'niveau', cle: 'c1_arene', titre: 'Le Collecteur', boss: true, image: 'images/boss.jpg', imageJeu: 'images/c1_arene.jpg', secrets: [], cadeau: 'collecteur' }
  ],
  note: 'Les niveaux 2 et 3 se passent pendant la séquence 5, dont la vidéo n\'existe pas encore : le jeu raconte la suite.'
}, {
  // Chapitre 2 : pas encore de vidéo, le jeu raconte tout
  id: 's1e02',
  titre: 'Le Prix du Retour',
  etapes: [
    { id: 'c2_quais', type: 'niveau', cle: 'c2_quais', titre: 'Les Quais endommagés', image: 'images/c2_quais.jpg', secrets: ['c2_quais-rune1', 'c2_quais-rune2', 'c2_quais-rune3'] },
    { id: 'c2_falaise', type: 'niveau', cle: 'c2_falaise', titre: 'Le Sentier de la falaise', image: 'images/c2_falaise.jpg', secrets: ['c2_falaise-rune1', 'c2_falaise-rune2', 'c2_falaise-rune3'] },
    { id: 'c2_maree', type: 'niveau', cle: 'c2_maree', titre: 'La Marée du soir', image: 'images/c2_maree.jpg', secrets: ['c2_maree-rune1', 'c2_maree-rune2'] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 3 : pas encore de vidéo, le jeu raconte tout
  id: 's1e03',
  titre: 'Les Cartes qui saignent',
  etapes: [
    { id: 'c3_toits', type: 'niveau', cle: 'c3_toits', titre: 'Les Toits sous la pluie', image: 'images/c3_toits.jpg', secrets: ['c3_toits-rune1', 'c3_toits-rune2'] },
    { id: 'c3_entrepots', type: 'niveau', cle: 'c3_entrepots', titre: 'Les Entrepôts du vieux port', image: 'images/c3_entrepots.jpg', secrets: ['c3_entrepots-rune1', 'c3_entrepots-rune2'] },
    { id: 'c3_incendie', type: 'niveau', cle: 'c3_incendie', titre: 'L\'Entrepôt en flammes', image: 'images/c3_incendie.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 4 : pas encore de vidéo, le jeu raconte tout
  id: 's1e04',
  titre: 'Le Phare inversé',
  etapes: [
    { id: 'c4_cap', type: 'niveau', cle: 'c4_cap', titre: 'Le Cap sans oiseaux', image: 'images/c4_cap.jpg', secrets: ['c4_cap-rune1', 'c4_cap-rune2'] },
    { id: 'c4_phare', type: 'niveau', cle: 'c4_phare', titre: 'Le Phare inversé', image: 'images/c4_phare.jpg', secrets: ['c4_phare-rune1', 'c4_phare-rune2'] },
    { id: 'c4_maree', type: 'niveau', cle: 'c4_maree', titre: 'La Marée qui remonte', image: 'images/c4_maree.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 5 : pas encore de vidéo, le jeu raconte tout
  id: 's1e05',
  titre: 'Le Serment brisé',
  etapes: [
    { id: 'c5_route', type: 'niveau', cle: 'c5_route', titre: 'La Route côtière', image: 'images/c5_route.jpg', secrets: ['c5_route-rune1', 'c5_route-rune2'] },
    { id: 'c5_village', type: 'niveau', cle: 'c5_village', titre: 'Pierre-Basse', image: 'images/c5_village.jpg', secrets: ['c5_village-rune1', 'c5_village-rune2'] },
    { id: 'c5_tour', type: 'niveau', cle: 'c5_tour', titre: 'La Tour de treuil', image: 'images/c5_tour.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 6 : pas encore de vidéo, le jeu raconte tout
  id: 's1e06',
  titre: 'Le Poids des noms',
  etapes: [
    { id: 'c6_tempete', type: 'niveau', cle: 'c6_tempete', titre: 'La Côte dans la tempête', image: 'images/c6_tempete.jpg', secrets: ['c6_tempete-rune1', 'c6_tempete-rune2'] },
    { id: 'c6_depot', type: 'niveau', cle: 'c6_depot', titre: 'Le Dépôt maritime', image: 'images/c6_depot.jpg', secrets: ['c6_depot-rune1', 'c6_depot-rune2'] },
    { id: 'c6_echos', type: 'niveau', cle: 'c6_echos', titre: 'L\'Écho des absents', image: 'images/c6_echos.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 7 : pas encore de vidéo, le jeu raconte tout
  id: 's1e07',
  titre: 'L\'Île sans ombre',
  etapes: [
    { id: 'c7_port', type: 'niveau', cle: 'c7_port', titre: 'Le Port de Grise-Anse', image: 'images/c7_port.jpg', secrets: ['c7_port-rune1', 'c7_port-rune2'] },
    { id: 'c7_ruelles', type: 'niveau', cle: 'c7_ruelles', titre: 'Les Ruelles sans ombre', image: 'images/c7_ruelles.jpg', secrets: ['c7_ruelles-rune1', 'c7_ruelles-rune2'] },
    { id: 'c7_colline', type: 'niveau', cle: 'c7_colline', titre: 'La Colline de la citerne', image: 'images/c7_colline.jpg', secrets: [] },
    { id: 'c7_citerne', type: 'niveau', cle: 'c7_citerne', titre: 'Le Mangeur de noms', boss: true, image: 'images/c7_citerne.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 8 : pas encore de vidéo, le jeu raconte tout
  id: 's1e08',
  titre: 'Le Marchand de souvenirs',
  etapes: [
    { id: 'c8_marche', type: 'niveau', cle: 'c8_marche', titre: 'Le Marché des Lanternes', image: 'images/c8_marche.jpg', secrets: ['c8_marche-rune1', 'c8_marche-rune2'] },
    { id: 'c8_etals', type: 'niveau', cle: 'c8_etals', titre: 'Les Étals de fioles', image: 'images/c8_etals.jpg', secrets: ['c8_etals-rune1', 'c8_etals-rune2'] },
    { id: 'c8_cale', type: 'niveau', cle: 'c8_cale', titre: 'La Cale du Courtier', image: 'images/c8_cale.jpg', secrets: [] },
    { id: 'c8_barque', type: 'niveau', cle: 'c8_barque', titre: 'Le Siphon', boss: true, image: 'images/c8_barque.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 9 : pas encore de vidéo, le jeu raconte tout
  id: 's1e09',
  titre: 'La Cloche muette',
  etapes: [
    { id: 'c9_gradins', type: 'niveau', cle: 'c9_gradins', titre: 'Les Gradins d\'Hal', image: 'images/c9_gradins.jpg', secrets: ['c9_gradins-rune1', 'c9_gradins-rune2'] },
    { id: 'c9_bassin', type: 'niveau', cle: 'c9_bassin', titre: 'Le Bassin des regrets', image: 'images/c9_bassin.jpg', secrets: ['c9_bassin-rune1', 'c9_bassin-rune2'] },
    { id: 'c9_passage', type: 'niveau', cle: 'c9_passage', titre: 'Le Passage latéral', image: 'images/c9_passage.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 10 : pas encore de vidéo, le jeu raconte tout
  id: 's1e10',
  titre: 'Les Veilleurs de sel',
  etapes: [
    { id: 'c10_saline', type: 'niveau', cle: 'c10_saline', titre: 'La Saline de Salvaire', image: 'images/c10_saline.jpg', secrets: ['c10_saline-rune1', 'c10_saline-rune2'] },
    { id: 'c10_archives', type: 'niveau', cle: 'c10_archives', titre: 'Les Archives scellées', image: 'images/c10_archives.jpg', secrets: ['c10_archives-rune1', 'c10_archives-rune2'] },
    { id: 'c10_alarme', type: 'niveau', cle: 'c10_alarme', titre: 'L\'Alarme', image: 'images/c10_alarme.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 11 : pas encore de vidéo, le jeu raconte tout
  id: 's1e11',
  titre: 'La Marée noire',
  etapes: [
    { id: 'c11_baie', type: 'niveau', cle: 'c11_baie', titre: 'La Baie de Corne-Rouge', image: 'images/c11_baie.jpg', secrets: ['c11_baie-rune1', 'c11_baie-rune2'] },
    { id: 'c11_recifs', type: 'niveau', cle: 'c11_recifs', titre: 'Les Récifs', image: 'images/c11_recifs.jpg', secrets: ['c11_recifs-rune1', 'c11_recifs-rune2'] },
    { id: 'c11_balises', type: 'niveau', cle: 'c11_balises', titre: 'Les Balises', image: 'images/c11_balises.jpg', secrets: ['c11_balises-rune1'] },
    { id: 'c11_tour', type: 'niveau', cle: 'c11_tour', titre: 'La Tour de garde', image: 'images/c11_tour.jpg', secrets: [] }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}, {
  // Chapitre 12 : pas encore de vidéo, le jeu raconte tout
  id: 's1e12',
  titre: 'La Route d\'Elya',
  etapes: [
    { id: 'c12_chaussee', type: 'niveau', cle: 'c12_chaussee', titre: 'La Chaussée', image: 'images/c12_chaussee.jpg', secrets: ['c12_chaussee-rune1', 'c12_chaussee-rune2'] },
    { id: 'c12_observatoire', type: 'niveau', cle: 'c12_observatoire', titre: 'L\'Observatoire', image: 'images/c12_observatoire.jpg', secrets: ['c12_observatoire-rune1', 'c12_observatoire-rune2', 'c12_observatoire-rune3'] },
    { id: 'c12_rosace', type: 'niveau', cle: 'c12_rosace', titre: 'La Rosace', image: 'images/c12_rosace.jpg', secrets: [] },
    { id: 'saison2', type: 'saison', titre: 'Annonce de la saison 2', fichier: 'episode/annonce-saison2.mp4', duree: '0:30', image: 'images/boss.jpg', raconte: [],
      avenir: true, note: 'Vidéo de 30 s, à la fin de la saison 1' }
  ],
  note: 'L\'épisode n\'existe pas encore en vidéo : le jeu raconte l\'histoire.'
}];
/* Foulards montrés par l'appli (mêmes identifiants que COA.TENUES dans le jeu) */
window.FOULARDS = [
  { id: 'rouge', nom: 'Rouge', comment: 'Tenue de la série' },
  { id: 'ocre', nom: 'Ocre', comment: 'Les 2 secrets du Quai principal' },
  { id: 'algue', nom: 'Algue', comment: 'Les 2 secrets de la Plage' },
  { id: 'collecteur', nom: 'Collecteur', comment: 'Vaincre le Collecteur' }
];
