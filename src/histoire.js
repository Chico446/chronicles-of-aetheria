/* =====================================================================
   HISTOIRE ET MUSIQUES : fichier à remplir (aucun code à toucher ailleurs).
   Tant qu'une entrée est vide, le jeu fait comme avant.

   1) SCÈNES : des bulles de dialogue, montrées UNE fois (bouton « Passer »).
      Clés :  'intro'            avant le tout premier niveau 1
              '<niveau>:avant'   au début du niveau   (ex. 'niveau3:avant')
              '<niveau>:apres'   à la fin du niveau, avant l'écran de victoire
              '<arène>:avant'    avant le combat de boss (ex. 'arene2:avant'), puis la carte du boss
              '<arène>:apres'    après la victoire sur le boss
      Une bulle : { qui: 'Kaïren', texte: '…', cote: 'gauche' | 'droite', image: 'images/xxx.png' (facultatif) }
      Exemple :
        'niveau1:avant': [
          { qui: 'Kaïren', texte: 'La forêt est bien calme ce matin…' },
          { qui: '???', texte: 'Pas pour longtemps, petit.', cote: 'droite' }
        ],

   2) MUSIQUES : un fichier par monde ou par boss, dans le dossier musique/
      (mp3 ou m4a, en boucle). Sans fichier : la musique générée par code continue.
      Clés : nom du monde (foret, iles, marais, mines, temple, lueurs, cite, givre,
             necropole, volcan, horloge), ou clé d'arène pour un boss (arene, arene2 … arene11),
             ou 'boss' pour tous les boss sans piste propre.
      Exemple :  foret: 'musique/foret.mp3',   arene2: 'musique/griffon.mp3',
      Sur iPhone, le volume ne se règle pas par le jeu : règle-le dans le fichier (mixage).
   ===================================================================== */
/* Chapitre 1 : répliques du script S1E01 « La Cloche des Oubliés » (projet vidéo, Claude Doc du 19/12),
   reprises mot pour mot (vidéo validée v13 pour la séquence 1). Les lignes « (jeu) » n'existent pas dans le script. */
(function () {
const K = 'Kaïren', NI = 'Nima', DA = 'Dargan', NA = 'Narrateur';
COA.SCENES = {
  // Ouverture (script et vidéo 0:00-0:40)
  'intro': [
    { qui: NA, texte: 'Depuis la nuit des temps, deux mers se partagent Néréide.' },
    { qui: NA, texte: 'La Mer Vivante, que l\'on navigue. Et la Mer Inversée, que personne ne voit.' },
    { qui: NA, texte: 'La mer garde les secrets des vivants. Les profondeurs gardent les secrets des morts.' }
  ],
  // Séquence 1 jouée pendant le niveau 1 : rencontres sur le quai (COA.NIVEAUX[0].rencontres), dans l'ordre de la vidéo
  'c1_quai:orla': [
    { qui: 'Mère Orla', texte: 'Kaïren Sol ! Tu me dois encore trois pièces pour la lanterne de la semaine dernière.', cote: 'droite' },
    { qui: K, texte: 'Et tu les auras, Mère Orla ! Avec les intérêts. En trésor.' },
    { qui: 'Mère Orla', texte: 'Les trésors, ça n\'existe pas, mon garçon. Il n\'y a que de la rouille et des noyés.', cote: 'droite' },
    { qui: K, texte: 'Alors je te rapporterai de la rouille de qualité.' }
  ],
  'c1_quai:marin': [
    { qui: 'Le marin', texte: 'Tu vas plonger sur l\'épave du cap ? Personne n\'y va. On dit que l\'eau y est trop calme.', cote: 'droite' },
    { qui: K, texte: 'L\'eau calme, c\'est mon genre d\'eau.' }
  ],
  'c1_quai:tilo': [
    { qui: 'Tilo', texte: 'Kaïren ! Tu me ramènes un trésor, à moi aussi ?', cote: 'droite' },
    { qui: K, texte: 'Le plus gros. Promis.' }
  ],
  // Bout du ponton (vidéo 1:41-2:00), puis séquences 2 à 4 du script, répliques complètes
  'c1_quai:apres': [
    { qui: NA, texte: 'Il s\'arrête au bout du quai, seul. Il prend la boussole dans sa main. L\'aiguille ne bouge pas.' },
    { qui: '', texte: '« E. Sol »', vignette: () => COA.vignetteBoussole && COA.vignetteBoussole() },
    { qui: K, texte: 'Six ans, Elya. Toujours rien.' },
    { qui: NA, texte: 'Un instant de silence, la mer est anormalement lisse. Il attache la corde à sa taille, l\'autre bout à une bitte d\'amarrage. Il remonte son foulard sur sa bouche et plonge.' },
    { action: 'plongeon' },
    { qui: NA, texte: 'Une coque immense, couchée sur le flanc. Il remonte dans une partie inclinée de la coque et crève la surface : une poche d\'air prisonnière sous le pont.' },
    { qui: K, texte: 'Bon. Pas de coffre. Pas d\'or. Évidemment.' },
    { qui: NA, texte: 'Au fond de la poche, sur un autel de bois noyé couvert de coquillages : une cloche noire-bronze, fissurée, parcourue de fines lignes cyan et de gravures en forme d\'ondes.', vignette: () => COA.vignette && COA.vignette('cloche-eteinte') },
    { qui: K, texte: '… Toi, en revanche, tu vaux sûrement plus que trois pièces.' },
    { qui: NA, texte: 'Il tend la main. Ses doigts touchent le métal. À la surface immobile, une onde parfaitement ronde s\'étend, sans bruit.', vignette: () => COA.vignette && COA.vignette('cloche-allumee') },
    { qui: NI, texte: 'Tu es vivant ?', cote: 'droite' },
    { qui: K, texte: 'Qu\'est-ce que… Oui ! Enfin, je crois. Et toi ?' },
    { qui: NI, texte: 'Personne ne me voit, d\'habitude. Les vivants passent à travers moi comme à travers la brume.', cote: 'droite' },
    { qui: K, texte: 'Génial. Je parle à un fantôme dans une épave. Orla va adorer.' },
    { qui: NI, texte: 'Elle t\'a répondu. Elle ne répond jamais.', cote: 'droite' },
    { qui: K, texte: 'Répondu ? Elle n\'a rien dit.' },
    { qui: NI, texte: 'Si. Tu ne l\'as pas entendue avec tes oreilles, c\'est tout.', cote: 'droite' },
    { qui: NI, texte: 'Je connais ce son… Je ne sais pas d\'où.', cote: 'droite' },
    { qui: NA, texte: 'La corde se tend brusquement trois fois. C\'est le signal convenu depuis le quai.' },
    { qui: K, texte: 'On m\'appelle. Tu… tu restes là ?' },
    { qui: NI, texte: 'Je crois que je vais plutôt te suivre.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren glisse la cloche dans sa sacoche et replonge. Nima se dissout dans le reflet.' },
    { qui: NA, texte: 'Kaïren se hisse sur le quai, trempé. Ce n\'est pas Orla qui tenait la corde.' },
    { qui: DA, texte: 'Kaïren Sol. Donne-moi ce que tu as remonté de l\'épave.', cote: 'droite' },
    { qui: K, texte: 'Bonjour à vous aussi. Vous savez mon nom, maintenant ?' },
    { qui: DA, texte: 'Je sais que tu viens de toucher quelque chose qui ne t\'appartient pas. La cloche. Tout de suite.', cote: 'droite' },
    { qui: K, texte: 'C\'est de la récupération. La loi du port dit que l\'épave est à celui qui plonge.' },
    { qui: 'Veilleur', texte: 'Commandant… l\'eau. Elle ne bouge plus.', cote: 'droite' },
    { qui: NA, texte: 'Dans le port, la mer est devenue lisse comme un miroir. Les vagues contre les coques ont cessé.' },
    { qui: DA, texte: 'Écoute-moi bien. Ce n\'est pas un trésor. Ce n\'est même pas un objet.', cote: 'droite' },
    { qui: K, texte: 'Alors c\'est quoi ?' },
    { qui: DA, texte: 'Une porte. Et tu viens de frapper dessus.', cote: 'droite' },
    { qui: NA, texte: 'Derrière Dargan, Nima apparaît, assise sur une bitte d\'amarrage. Personne d\'autre ne la voit.' },
    { qui: NI, texte: 'Ils ont peur. Pas de toi. De ce qu\'il y a dessous.', cote: 'droite' },
    { qui: K, texte: 'Une porte vers quoi ?' },
    { qui: DA, texte: 'Tu n\'as pas besoin de le savoir.', cote: 'droite' },
    { qui: K, texte: 'C\'est toujours ce que disent les gens qui en savent trop.' },
    { qui: NA, texte: 'La mer se retire. Pas comme une marée : d\'un seul coup, comme aspirée. Les bateaux s\'affaissent sur le sable mouillé.' },
    { qui: DA, texte: 'Évacuez le port ! Tout le monde vers la ville haute !', cote: 'droite' },
    { qui: NA, texte: 'La foule court. Kaïren reste figé, la sacoche contre lui. Dans la sacoche, les fissures de la cloche pulsent en cyan.' },
    { qui: NI, texte: 'Ce n\'est pas la mer qui part. C\'est quelque chose qui remonte et qui la prend.', cote: 'droite' },
    { qui: K, texte: 'Nima… pourquoi ces mâts-là bougent ?' },
    { qui: NA, texte: 'Le Collecteur se dresse derrière les navires. Une tour de mâts brisés et de coques empilées, une voile déchirée en guise de cape, des bras de bois enroulés de chaînes.', vignette: () => COA.vignette && COA.vignette('collecteur') },
    { qui: 'Veilleur', texte: 'Un Collecteur… Ici ? Ils ne remontent jamais si près des vivants.', cote: 'droite' },
    { qui: DA, texte: 'Formation ! On le contient. Personne ne le touche avec les mains !', cote: 'droite' },
    { qui: NI, texte: 'Il a senti la cloche. C\'est toi qu\'il cherche.', cote: 'droite' }
  ],
  'c1_plage:avant': [
    { qui: DA, texte: 'Pars ! Emporte cette cloche loin d\'ici, c\'est elle qu\'il veut !', cote: 'droite' },
    { qui: K, texte: 'Lui, il ne peut pas courir !' },
    { qui: NI, texte: 'Kaïren, tu ne sais pas ce que tu fais !', cote: 'droite' },
    { qui: K, texte: 'Jamais. C\'est ma spécialité.' },
    { qui: NI, texte: '(jeu) Des Noyés remontent par les fissures du port. Tilo est coincé plus loin, sous une barque !', cote: 'droite' }
  ],
  // Le premier Accord (séq. 5) : à la barque de Tilo, à la fin du niveau 2 joué cloche muette
  'c1_plage:apres': [
    { qui: NA, texte: 'Kaïren soulève la barque de toutes ses forces. Elle ne bouge pas. Au-dessus d\'eux, le bras-chaîne du Collecteur se lève.' },
    { qui: NA, texte: 'La cloche sonne. Une seule note, immense. Une onde de choc cyan repousse le bras du Collecteur. La barque se soulève d\'un coup : Tilo se dégage.' },
    { qui: K, texte: '… D\'accord. Ça, c\'est nouveau.' },
    { qui: NI, texte: 'Le Retour… Elle t\'a choisi. Mais tout pouvoir a un prix. Fais attention !', cote: 'droite' }
  ],
  'c1_ancien_quai:avant': [
    { qui: NA, texte: 'Kaïren attrape Tilo par la main. Le chemin vers le quai est coupé par une fissure d\'eau noire qui remonte du fond.' },
    { qui: K, texte: 'Tilo, tu me fais confiance ?' },
    { qui: 'Tilo', texte: 'N-non…', cote: 'droite' },
    { qui: K, texte: 'Tu as raison. Accroche-toi quand même.' }
  ],
  'c1_ancien_quai:apres': [
    { qui: NA, texte: 'Kaïren dépose Tilo sur le quai. Orla le met à l\'abri. Kaïren se retourne : le Collecteur est sur lui.' }
  ],
  'c1_arene:avant': [
    { qui: 'Elya', texte: 'Ne fais confiance à personne. Même pas aux Veilleurs.', cote: 'droite' },
    { qui: K, texte: 'Elya ?' },
    { qui: NI, texte: 'Arrête ! Tu vas lui donner trop !', cote: 'droite' }
  ],
  'c1_arene:apres': [
    { qui: NA, texte: 'Le corps du Collecteur se défait en fragments de bois lumineux. Des dizaines de petites âmes s\'en échappent et montent doucement vers le ciel orangé.' },
    { qui: NA, texte: 'La mer revient, calmement, comme si rien ne s\'était passé.' },
    { qui: NI, texte: 'Kaïren… ça va ?', cote: 'droite' },
    { qui: K, texte: 'Je l\'ai entendue. Nima, c\'était elle. C\'était Elya. Elle m\'a parlé.' },
    { qui: NI, texte: 'Qu\'est-ce qu\'elle a dit ?', cote: 'droite' },
    { qui: K, texte: 'Elle a dit…' },
    { qui: K, texte: 'Attends. Sa voix. Elle avait quelle voix ?' },
    { qui: K, texte: 'Je l\'entendais encore il y a une minute. Je l\'entendais depuis six ans…' },
    { qui: NI, texte: 'La cloche prend toujours quelque chose. Je suis désolée.', cote: 'droite' },
    { qui: NA, texte: 'La cloche, posée dans le sable, vibre seule. Ses ondes dessinent dans l\'air des lignes cyan lumineuses : des côtes, des courants, des îles qu\'aucune carte ne montre. Au centre, un point qui pulse.' },
    { qui: NI, texte: 'Ce signe… je le connais.', cote: 'droite' },
    { qui: K, texte: 'C\'est quoi ?' },
    { qui: NI, texte: 'Je ne sais pas. Je ne sais plus.', cote: 'droite' },
    { qui: DA, texte: 'Le Port-Originel. La cloche t\'a choisi, gamin. Je ne sais pas si c\'est une bénédiction.', cote: 'droite' },
    { qui: K, texte: 'C\'est où ?' },
    { qui: DA, texte: 'Nulle part où un vivant devrait aller. Ce lieu pourrait détruire bien plus qu\'un port. Rends-moi cette cloche, et oublie tout ça.', cote: 'droite' },
    { qui: K, texte: 'Oublier, j\'ai déjà commencé. Sans vous demander votre avis.' },
    { qui: K, texte: 'Si ce port sait quelque chose sur ma sœur, j\'irai.' },
    { qui: 'Voix inconnue', texte: 'La cloche a choisi son héritier.', cote: 'droite' }
  ],
  // Souvenirs d'Elya (fragments de mémoire du niveau 1) : textes du projet vidéo (LIAISON 22/12), à garder tels quels.
  'souvenir:c1_quai-rune1': [
    { qui: 'Souvenir d\'Elya', texte: 'Elya recoud l\'accroc de ma veste, assise sur le ponton. « Encore un trésor ? Rapporte-moi plutôt ta peau en entier, Kaïren. »' }
  ],
  // Fragments du niveau 2 = souvenirs de marins noyés : textes du projet vidéo, validés par okba le 22/12, à garder tels quels
  'souvenir:c1_plage-rune1': [
    { qui: 'Souvenir d\'un marin', texte: '« Je rentrais avant l\'orage, la cale pleine de maquereaux. Ma fille m\'attendait sur le quai avec une lanterne. Je la vois encore… mais je ne sais plus son prénom. »' }
  ],
  'souvenir:c1_plage-rune2': [
    { qui: 'Souvenir d\'un marin', texte: '« On avait jeté l\'ancre trop près des vieilles chaînes. Le capitaine riait. Puis la mer s\'est retirée d\'un coup, et plus personne n\'a ri. »' }
  ],
  'souvenir:c1_quai-rune2': [
    { qui: 'Souvenir d\'Elya', texte: 'Au bout du ponton, Elya m\'apprend à retenir mon souffle. « Compte avec moi. Un… deux… La mer n\'aime pas ceux qui paniquent. »' }
  ]
};
// Portraits pixel art (src/art/portraits.js, d'après REF_VALIDEES) ajoutés aux répliques de chaque personnage
const PORTRAIT = { 'Mère Orla': 'orla', 'Tilo': 'tilo', [DA]: 'dargan', 'Elya': 'elya', 'Souvenir d\'Elya': 'elya', [K]: 'kairen', [NI]: 'nima' };
for (const cle in COA.SCENES) for (const L of COA.SCENES[cle]) {
  const p = PORTRAIT[L.qui]; if (p && COA.PORTRAITS && COA.PORTRAITS[p] && !L.image) L.image = COA.PORTRAITS[p];
}
})();

COA.PISTES = {
};
COA.R_PISTES = { VOLUME: 0.6, FONDU: 0.8 };   // volume des fichiers (ordinateur), durée du fondu (s)
