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
    { qui: NA, texte: 'La cloche, posée dans le sable, vibre seule. Ses ondes dessinent dans l\'air des lignes cyan lumineuses : des côtes, des courants, des îles qu\'aucune carte ne montre. Au centre, un point qui pulse.', vignette: () => COA.vignette && COA.vignette('cloche-sable') },
    { qui: NI, texte: 'Ce signe… je le connais.', cote: 'droite' },
    { qui: K, texte: 'C\'est quoi ?' },
    { qui: NI, texte: 'Je ne sais pas. Je ne sais plus.', cote: 'droite' },
    { qui: DA, texte: 'Le Port-Originel. La cloche t\'a choisi, gamin. Je ne sais pas si c\'est une bénédiction.', cote: 'droite' },
    { qui: K, texte: 'C\'est où ?' },
    { qui: DA, texte: 'Nulle part où un vivant devrait aller. Ce lieu pourrait détruire bien plus qu\'un port. Rends-moi cette cloche, et oublie tout ça.', cote: 'droite' },
    { qui: K, texte: 'Oublier, j\'ai déjà commencé. Sans vous demander votre avis.' },
    { qui: K, texte: 'Si ce port sait quelque chose sur ma sœur, j\'irai.' },
    { qui: 'Voix inconnue', texte: 'La cloche a choisi son héritier.', cote: 'droite', vignette: () => COA.vignette && COA.vignette('abysses') }
  ],
  /* ---------- Chapitre 2 « Le Prix du Retour » (S1E02) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Les didascalies deviennent des lignes du narrateur. Gros plans (vignettes) d'après le début de l'E02 validé (0:00 à 6:50, 01/01). ---------- */
  'c2_quais:avant': [
    { qui: NA, texte: 'La cloche a sauvé Brèche-Lune. Elle a aussi pris quelque chose en échange.' },
    { qui: NA, texte: 'Le port au lendemain. Des coques couchées sur le flanc, des planches arrachées, des habitants qui réparent. Le soleil est normal, la mer aussi. C\'est presque pire.' }
  ],
  // Séquence 1 jouée pendant le niveau (COA.NIVEAUX[].rencontres), dans l'ordre du script
  'c2_quais:marchande': [
    { qui: NA, texte: 'Kaïren traverse le quai, les mains bandées, la cloche dans sa sacoche. Un pêcheur lui tape sur l\'épaule, une marchande lui tend une pomme.' },
    { qui: 'Marchande', texte: 'Pour le garçon qui a fait reculer la mer !', cote: 'droite' },
    { qui: K, texte: 'Je l\'ai pas fait reculer. Je l\'ai juste… contrariée.' }
  ],
  'c2_quais:mere': [
    { qui: NA, texte: 'Un peu plus loin, une mère tire son enfant par le bras pour l\'écarter de lui. Elle fixe la sacoche.' },
    { qui: 'Mère', texte: 'Ne t\'approche pas. C\'est cette chose qui l\'a appelé.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren s\'arrête. Il a entendu. Il sourit quand même, mais le sourire ne tient pas.' }
  ],
  'c2_quais:tilo': [
    { qui: NA, texte: 'Tilo accourt, une jambe bandée, en boitant fièrement.' },
    { qui: 'Tilo', texte: 'Kaïren ! J\'ai un trésor pour toi. Un vrai.', cote: 'droite' },
    { qui: NA, texte: 'Il ouvre la main : une bille de verre bleue, un peu rayée.' },
    { qui: 'Tilo', texte: 'Je l\'ai trouvée là où la mer est partie. Elle est à toi. Parce que tu m\'as ramené.', cote: 'droite' },
    { qui: K, texte: 'C\'est le plus beau trésor qu\'on m\'ait jamais donné. Ne le dis pas à Orla.' }
  ],
  'c2_quais:orla': [
    { qui: 'Mère Orla', texte: 'Je t\'entends, Kaïren Sol.', cote: 'droite' },
    { qui: NA, texte: 'Orla est assise sur son tas de ferraille. Elle tend la main.' },
    { qui: 'Mère Orla', texte: 'Trois pièces. Héros ou pas.', cote: 'droite' }
  ],
  // Séquences 2 (maison de Kaïren, le soir) et 3 (chantier naval, l'offre des Veilleurs)
  'c2_quais:apres': [
    { qui: NA, texte: 'Le soir, dans la maison de Kaïren. Une pièce étroite au-dessus d\'un atelier. Sur le mur, un dessin d\'enfant : deux silhouettes sur un bateau, signé « K. et E. ».' },
    { qui: NA, texte: 'Nima flotte au plafond, la tête en bas, et regarde le dessin.' },
    { qui: NI, texte: 'C\'est elle ? La grande ?', cote: 'droite' },
    { qui: K, texte: 'Elya. Elle avait seize ans quand elle m\'a appris à plonger. Elle disait que l\'eau froide, c\'était une question de politesse : on entre doucement, on dit bonjour.' },
    { qui: NI, texte: 'Et toi, tu disais bonjour ?', cote: 'droite' },
    { qui: K, texte: 'Je sautais. Elle hurlait mon nom depuis le quai. Elle…' },
    { qui: NA, texte: 'Il s\'arrête. Il connaît la scène : le quai, le soleil, sa sœur penchée au-dessus de l\'eau. Mais le cri est muet.' },
    { qui: K, texte: 'Je sais qu\'elle criait. Je sais ce qu\'elle criait. Je ne sais plus comment.' },
    { qui: NA, texte: 'Nima redescend. Elle ne plaisante plus.' },
    { qui: NI, texte: 'Ce n\'est pas parti tout seul. La cloche l\'a pris. Quand tu as frappé trop fort.', cote: 'droite' },
    { qui: K, texte: 'Alors elle va me le rendre.' },
    { qui: NI, texte: 'Elle ne rend pas, Kaïren. Elle prend.', cote: 'droite' },
    { qui: NA, texte: 'Le lendemain, au chantier naval. Kaïren aide à redresser une coque. Le commandant Dargan arrive, le bras en écharpe, suivi d\'un jeune Veilleur qui pousse un chariot. Sur le chariot : un coffre en plomb, couvert de symboles géométriques.', vignette: () => COA.vignette && COA.vignette('chantier') },
    { qui: DA, texte: 'Je ne viens pas te l\'arracher. Je viens te proposer quelque chose.', cote: 'droite' },
    { qui: K, texte: 'Vous avez fait des progrès en politesse.' },
    { qui: DA, texte: 'Ce coffre étouffe les Reliques. Tu y mets la cloche, elle se tait, plus rien ne remonte. Personne ne te surveille, personne ne te reproche rien. Tu redeviens un récupérateur qui doit trois pièces à tout le monde.', cote: 'droite' },
    { qui: K, texte: 'Et la cloche ?' },
    { qui: DA, texte: 'Elle part dans un endroit sûr.', cote: 'droite' },
    { qui: 'Veilleur', texte: 'Avec les autres.', cote: 'droite' },
    { qui: NA, texte: 'Dargan lui lance un regard. Le jeune Veilleur baisse les yeux.' },
    { qui: K, texte: 'Les autres ? Combien vous en avez, de coffres comme ça ?' },
    { qui: DA, texte: 'Assez pour que Brèche-Lune dorme tranquille.', cote: 'droite' },
    { qui: NA, texte: 'Nima tourne autour du coffre. Elle tend la main vers les symboles, puis la retire, comme brûlée.', vignette: () => COA.vignette && COA.vignette('coffre-nima') },
    { qui: NI, texte: 'C\'est froid, là-dedans. Comme une cave où on enferme des voix.', cote: 'droite' },
    { qui: K, texte: 'Hier, cette chose m\'a parlé avec la voix de ma sœur. Et vous voulez la mettre dans une boîte.' },
    { qui: DA, texte: 'Hier, cette chose t\'a pris la voix de ta sœur. Réfléchis à qui te rend service.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren encaisse. Dargan fait signe au jeune Veilleur.' },
    { qui: DA, texte: 'Le coffre reste à la caserne. Tu sais où me trouver.', cote: 'droite' }
  ],
  // Séquence 4 : le sentier de la falaise (niveau 2), puis l'abri des échos ; séquence 5, chez Orla
  'c2_falaise:avant': [
    { qui: NA, texte: 'Fin d\'après-midi. Nima guide Kaïren le long d\'un sentier oublié, au pied de la falaise.' }
  ],
  'c2_falaise:apres': [
    { qui: NA, texte: 'Une porte rouillée dans la roche, à moitié cachée par des algues.', vignette: () => COA.vignette && COA.vignette('porte') },
    { qui: NI, texte: 'Ici, les sons restent. Je les entends depuis longtemps.', cote: 'droite' },
    { qui: NA, texte: 'Une salle circulaire creusée dans la roche. Aux murs, des centaines de coquillages et de plaques métalliques fixés en spirale. Une vieille longue-vue tournée vers la mer. Poussière, silence.', vignette: () => COA.vignette && COA.vignette('abri') },
    { qui: NA, texte: 'Kaïren frappe dans ses mains. Les coquillages répètent le son, plusieurs secondes plus tard, en désordre.' },
    { qui: K, texte: 'C\'est quoi, cet endroit ?' },
    { qui: NI, texte: 'Un endroit où quelqu\'un écoutait la mer. Avant.', cote: 'droite' },
    { qui: NA, texte: 'Sur une plaque, un symbole gravé : le même que celui de la carte apparue au pilote. Kaïren s\'approche.', vignette: () => COA.vignette && COA.vignette('plaque') },
    { qui: K, texte: 'Juste un petit coup. Pour comprendre.' },
    { qui: NI, texte: 'Kaïren…', cote: 'droite' },
    { qui: NA, texte: 'Il effleure la cloche du doigt. Une onde minuscule part dans la salle. Les plaques vibrent, les coquillages chantent tous ensemble. C\'est beau.', vignette: () => COA.vignette && COA.vignette('abri-onde') },
    { qui: NA, texte: 'Puis Kaïren vacille. Il se rattrape au mur.' },
    { qui: K, texte: 'C\'est rien. J\'ai juste… Qu\'est-ce que j\'ai mangé ce matin ?' },
    { qui: NI, texte: 'Une pomme. La marchande te l\'a donnée.', cote: 'droite' },
    { qui: K, texte: 'Une marchande ?' },
    { qui: NA, texte: 'Un temps. Il rit, nerveux. Ce n\'est qu\'un détail, mais il est parti.' },
    { qui: NI, texte: 'Tu vois ? Même petit, ça coûte.', cote: 'droite' },
    { qui: NA, texte: 'Au crépuscule, dans l\'atelier de Mère Orla. Orla trie des clous. Kaïren entre et s\'assoit sur une caisse, sans blague, sans sourire.', vignette: () => COA.vignette && COA.vignette('atelier-orla') },
    { qui: K, texte: 'Orla. Tu te souviens de la voix d\'Elya ?' },
    { qui: 'Mère Orla', texte: 'Quelle question. Elle chantait faux. Fort, et faux. Elle riait comme une porte qui grince. Tout le port l\'entendait quand elle t\'appelait pour le dîner.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren ferme les yeux. Il écoute la description comme on écoute une musique. Rien ne revient.' },
    { qui: K, texte: 'Encore.' },
    { qui: 'Mère Orla', texte: 'Mon garçon… Je peux te dire comment elle était. Je ne peux pas te la rendre.', cote: 'droite' },
    { qui: NA, texte: 'Un long silence. Kaïren se lève.' }
  ],
  // Niveau 3 : de l'atelier d'Orla au bout du quai, à la tombée du jour ; puis fin de la séquence 5 et séquence 6
  'c2_maree:apres': [
    { qui: NA, texte: 'Kaïren assis au bord du quai, la cloche sur les genoux. Nima flotte à côté.', vignette: () => COA.vignette && COA.vignette('bout-quai') },
    { qui: K, texte: 'Je ne la rends pas aux Veilleurs. Si elle sait quelque chose sur Elya, je la garde.' },
    { qui: NI, texte: 'Et si elle te prend autre chose ?', cote: 'droite' },
    { qui: K, texte: 'Alors je ne la fais sonner que quand quelqu\'un en a besoin. Pas pour frimer. Pas pour comprendre. Pas pour me prouver que je vaux quelque chose.' },
    { qui: NI, texte: 'C\'est une promesse ?', cote: 'droite' },
    { qui: K, texte: 'C\'est une règle. Les promesses, je les tiens mal.' },
    { qui: NA, texte: 'Nima regarde la cloche. Elle fredonne trois notes, sans s\'en rendre compte.', son: 'comptine' },
    { qui: K, texte: 'C\'est quoi, cet air ?' },
    { qui: NI, texte: 'Je ne sais pas. Je le connais. Je ne sais pas d\'où il vient.', cote: 'droite' },
    { qui: NA, texte: 'La marée du soir monte. Elle monte trop vite, puis s\'arrête net, comme si elle hésitait. Les bateaux tanguent sans vent.' },
    { qui: NA, texte: 'Dans la sacoche, la cloche s\'éclaire seule. Kaïren la sort. Il ne l\'a pas frappée.', vignette: () => COA.vignette && COA.vignette('sacoche') },
    { qui: K, texte: 'Je n\'ai rien fait. Je te jure que je n\'ai rien fait.' },
    { qui: NA, texte: 'Les lignes cyan de la carte réapparaissent au-dessus de la cloche, plus faibles qu\'au pilote. Un symbole clignote au rythme de la marée. Une ligne fine s\'en détache et file vers le nord, le long de la côte.', vignette: () => COA.vignette && COA.vignette('carte-cyan') },
    { qui: NI, texte: 'Elle ne te donne pas d\'ordre. Elle répond à la mer.', cote: 'droite' },
    { qui: NA, texte: 'La ligne s\'arrête sur un cap. Un petit dessin s\'y forme : une tour.' },
    { qui: K, texte: 'Le vieux phare du cap Hérisson. Il est éteint depuis avant ma naissance.' },
    { qui: NA, texte: 'Au même moment, sur un rempart de la caserne, Dargan regarde le port. Il voit la lueur cyan au bout du quai.', vignette: () => COA.vignette && COA.vignette('rempart') },
    { qui: DA, texte: 'Doublez la garde sur les quais. Et personne ne quitte le port sans que je le sache.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren regarde vers le nord. À l\'horizon, le cap est vide : pas de phare, juste des rochers.', vignette: () => COA.vignette && COA.vignette('cap-vide') },
    { qui: NA, texte: 'Il baisse les yeux vers l\'eau. Dans le reflet de la mer, au même endroit, se dresse un phare. Intact. Sa lanterne est allumée, et sa lumière est tournée vers le fond.', vignette: () => COA.vignette && COA.vignette('cap-reflet') },
    { qui: NA, texte: 'Kaïren relève les yeux : rien. Il les baisse : le phare est là.' },
    { qui: K, texte: 'Nima… tu le vois aussi ?' },
    { qui: NI, texte: 'Oui. Et lui aussi, il nous voit.', cote: 'droite' },
    { qui: NA, texte: 'Le reflet se trouble. Le phare disparaît.' }
  ],
  /* ---------- Chapitre 3 « Les Cartes qui saignent » (S1E03) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Tout l'épisode se joue sans Résonance. Aucune image de l'épisode n'existe encore. ---------- */
  'c3_toits:avant': [
    { qui: NA, texte: 'La cloche montre un chemin. Encore faut-il savoir le lire.' }
  ],
  // Séquences 1 (l'atelier de cartographie) et 2 (l'atlas amputé)
  'c3_toits:apres': [
    { qui: NA, texte: 'L\'atelier de cartographie de Brèche-Lune, le matin. Une grande salle sous les toits. Des tables couvertes de cartes, des compas, des règles en laiton, des fenêtres rondes sur le port. Un marin bougon pose un doigt sur une carte.' },
    { qui: 'Marin', texte: 'Ta carte est fausse, gamine. Il y a un récif ici. J\'y ai laissé une hélice.', cote: 'droite' },
    { qui: NA, texte: 'Lysa Venn ne lève même pas les yeux.' },
    { qui: 'Lysa', texte: 'Il y a un récif là où vous avez navigué ivre, à trois encablures au sud. Le relevé de marée est en marge. Lisez la marge.', cote: 'droite' },
    { qui: NA, texte: 'Les apprentis étouffent un rire. Le marin repart en grognant. Kaïren entre, trempé de pluie, un rouleau de papier sous le bras. Nima flotte derrière lui et observe tout avec curiosité.' },
    { qui: K, texte: 'On m\'a dit que tu étais la meilleure.' },
    { qui: 'Lysa', texte: 'On t\'a dit vrai. On t\'a aussi dit que je suis chère ?', cote: 'droite' },
    { qui: K, texte: 'On m\'a dit que tu étais désagréable.' },
    { qui: 'Lysa', texte: 'C\'est inclus dans le prix.', cote: 'droite' },
    { qui: NA, texte: 'Il déroule son papier : un dessin maladroit de la carte cyan, recopié de mémoire. Lysa jette un œil, prête à le renvoyer. Puis elle s\'arrête. Elle baisse ses lunettes.' },
    { qui: 'Lysa', texte: 'Une projection en spirale. Plus personne ne dessine comme ça depuis deux siècles.', cote: 'droite' },
    { qui: K, texte: 'Donc tu sais où ça mène ?' },
    { qui: 'Lysa', texte: 'Je sais que ces coordonnées sont impossibles. Ce point-là est en pleine mer, à un endroit où il n\'y a rien. D\'où tu sors ça ?', cote: 'droite' },
    { qui: K, texte: 'D\'une cloche.' },
    { qui: 'Lysa', texte: 'Reviens avec une preuve matérielle. Pas avec une légende.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren n\'est pas parti. Il attend, assis sur une caisse. Lysa finit par soupirer et l\'emmène dans la réserve. Sur un pupitre, un atlas énorme relié de cuir : l\'atlas de Corvel.' },
    { qui: 'Lysa', texte: 'Tu veux savoir pourquoi ton dessin m\'intéresse ? Regarde.', cote: 'droite' },
    { qui: NA, texte: 'Elle ouvre l\'atlas. Entre deux pages, les talons de plusieurs feuilles manquantes. La coupe est nette, droite.' },
    { qui: 'Lysa', texte: 'Quatre pages. Coupées à la lame, pas rongées par le temps. Toutes sur la même zone : la mer au nord du cap Hérisson.', cote: 'droite' },
    { qui: K, texte: 'Le phare.' },
    { qui: 'Lysa', texte: 'Quel phare ? Il n\'y a plus de phare là-bas depuis cinquante ans.', cote: 'droite' },
    { qui: K, texte: 'Il y en a un. Mais seulement dans l\'eau.' },
    { qui: NA, texte: 'Lysa ne répond pas. Elle passe la main sur la tranche des pages coupées.' },
    { qui: 'Lysa', texte: 'Maître Corvel m\'a appris le métier sur cet atlas. Il disait : « Les cartes ne mentent pas, Lysa. Ce sont les marins qui mentent. »', cote: 'droite' },
    { qui: NI, texte: 'Elle a peur. Pas de toi. De ce qu\'elle va trouver.', cote: 'droite' },
    { qui: K, texte: 'Qui a coupé les pages ?' },
    { qui: 'Lysa', texte: 'Un revendeur. Fennick. Il achète tout ce qui touche aux vieilles routes et il revend aux Veilleurs. Il a racheté le fonds de l\'atelier quand Corvel est mort.', cote: 'droite' },
    { qui: NA, texte: 'Elle referme l\'atlas d\'un coup sec.' },
    { qui: 'Lysa', texte: 'Je veux ces pages. Tu veux ton phare. On ne s\'aime pas, mais on peut marcher dans la même direction pendant une nuit.', cote: 'droite' }
  ],
  // Séquence 3 : le marché des documents (le niveau 8 est la diversion de Kaïren, à mains nues)
  'c3_entrepots:avant': [
    { qui: NA, texte: 'Les entrepôts du vieux port, la nuit. Un hangar de bois au-dessus de l\'eau. Au fond, une lanterne. Fennick fait l\'inventaire de rouleaux de papier. Deux hommes de main montent la garde. Kaïren et Lysa observent depuis une passerelle.' },
    { qui: 'Lysa', texte: 'Le coffre est sous la lanterne. Si on tire sur cette corde-là, le treuil fait basculer la palette de tonneaux vers l\'entrée. Ça fait du bruit, ça bloque la porte, les deux gardes y vont. Il me faut trente secondes pour fixer la poulie.', cote: 'droite' },
    { qui: K, texte: 'Ou je descends, je fais sonner la cloche, et tout le monde a très peur.' },
    { qui: 'Lysa', texte: 'Ou tu descends, tu fais sonner ta cloche, et le port entier sait où on est. Trente secondes. Tu sais compter jusqu\'à trente ?', cote: 'droite' },
    { qui: K, texte: 'Jusqu\'à vingt, sûr.' },
    { qui: NA, texte: 'Lysa fixe la poulie. Kaïren s\'impatiente, se penche trop, et une planche craque sous son pied.' },
    { qui: 'Homme de main', texte: 'Qui est là ?', cote: 'droite' },
    { qui: NA, texte: 'Lysa lance un regard furieux à Kaïren. Elle tire la corde avant d\'avoir fini. Le treuil grince, la palette bascule à moitié. Les tonneaux roulent, mais un seul garde y va.' },
    { qui: 'Lysa', texte: 'Tu vois ce que je disais ?', cote: 'droite' },
    { qui: NA, texte: 'Kaïren saute de la passerelle sur une pile de caisses et fait diversion à mains nues, sans cloche.' }
  ],
  // Séquence 4 : la carte contre la cloche, jusqu'à la lanterne dans l'huile (le niveau 9 est la fuite)
  'c3_entrepots:apres': [
    { qui: NA, texte: 'Fennick ne bouge pas. Il sourit.' },
    { qui: 'Fennick', texte: 'Je me demandais combien de temps tu mettrais, Lysa.', cote: 'droite' },
    { qui: NA, texte: 'Les gardes tiennent Kaïren. Fennick sort du coffre quatre feuilles jaunies et les tient près de la lanterne.' },
    { qui: 'Fennick', texte: 'Les voilà, tes pages. Je te les vends à un prix honnête.', cote: 'droite' },
    { qui: NA, texte: 'Il regarde la sacoche de Kaïren.' },
    { qui: 'Fennick', texte: 'Cette cloche. Contre ces quatre feuilles. Tout le monde y gagne.', cote: 'droite' },
    { qui: K, texte: 'Pourquoi tout le monde veut ma cloche, ces temps-ci ?' },
    { qui: 'Fennick', texte: 'Parce que certains clients cherchent les mêmes endroits que toi, et qu\'ils paient très bien ceux qui y arrivent les premiers.', cote: 'droite' },
    { qui: NA, texte: 'Lysa comprend. Son regard passe des pages à la cloche.' },
    { qui: 'Lysa', texte: 'Vous ne vendez pas des cartes. Vous vendez des emplacements de Seuils.', cote: 'droite' },
    { qui: 'Fennick', texte: 'Je vends ce qu\'on m\'achète.', cote: 'droite' },
    { qui: NA, texte: 'Nima flotte au-dessus de la lanterne. Kaïren la voit. Elle lui montre du doigt le crochet de la lanterne, juste au-dessus de la flaque d\'huile qui fuit d\'un tonneau renversé.' },
    { qui: NA, texte: 'Kaïren regarde Lysa. Il fait un petit signe vers la lanterne. Lysa suit son regard et comprend tout de suite.' },
    { qui: 'Lysa', texte: 'D\'accord. Mais je vérifie d\'abord que ce sont les bonnes.', cote: 'droite' },
    { qui: NA, texte: 'Elle s\'approche, prend les feuilles, les lève vers la lumière. De l\'autre main, elle décroche discrètement le crochet de la lanterne avec la pointe de son compas.' },
    { qui: NA, texte: 'La lanterne tombe dans la flaque d\'huile. Une flamme jaillit entre eux et les gardes.' },
    { qui: 'Fennick', texte: 'Tu es folle ! Mes archives !', cote: 'droite' },
    { qui: 'Lysa', texte: 'Vous en avez des copies. Moi, non.', cote: 'droite' }
  ],
  'c3_incendie:avant': [
    { qui: NA, texte: 'Kaïren se dégage.' }
  ],
  // Fin de la séquence 4, puis séquences 5 (les lignes qui bougent) et 6 (un accord sans confiance)
  'c3_incendie:apres': [
    { qui: NA, texte: 'Lysa et lui sautent par une trappe dans l\'eau du port, les pages serrées dans une pochette étanche.' },
    { qui: NA, texte: 'L\'atelier de cartographie, la nuit. Dégoulinants, ils étalent les quatre pages sur la grande table. Lysa les sèche avec précaution. Elle sort son compas bathymétrique, un instrument de laiton à aiguille fine.' },
    { qui: 'Lysa', texte: 'Mets ta cloche à côté. Sans la frapper.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren la pose sur la table. L\'aiguille du compas tremble. Puis l\'encre des pages se met à bouger. Lentement. Les côtes glissent, des routes effacées réapparaissent comme des veines sous la peau.' },
    { qui: K, texte: 'Tes cartes saignent.' },
    { qui: 'Lysa', texte: 'Non. Elles se souviennent.', cote: 'droite' },
    { qui: NA, texte: 'Les routes effacées forment une spirale autour d\'un seul point : le cap Hérisson.' },
    { qui: 'Lysa', texte: 'Ces routes ont existé. Quelqu\'un les a grattées de l\'atlas officiel. Pas une fois : à chaque nouvelle édition.', cote: 'droite' },
    { qui: K, texte: 'Pourquoi ?' },
    { qui: 'Lysa', texte: 'Pour qu\'on ne navigue plus là. Pour qu\'on oublie que ces endroits existent.', cote: 'droite' },
    { qui: NA, texte: 'Elle s\'assoit, soudain fatiguée. Elle regarde l\'atlas de Corvel posé plus loin.' },
    { qui: 'Lysa', texte: 'Il le savait. Il savait et il m\'a appris à faire confiance à ses cartes.', cote: 'droite' },
    { qui: NA, texte: 'À l\'aube, sur le balcon de l\'atelier. Lysa et Kaïren, une couverture sur les épaules. Le port se réveille.' },
    { qui: K, texte: 'Donc tu me crois, maintenant.' },
    { qui: 'Lysa', texte: 'Je ne crois pas à ta cloche. Je ne crois pas aux fantômes. Je crois qu\'on a effacé des routes, et que personne n\'a le droit de les examiner. Ça, ça m\'intéresse.', cote: 'droite' },
    { qui: K, texte: 'C\'est une façon compliquée de dire oui.' },
    { qui: 'Lysa', texte: 'C\'est une façon précise de dire « provisoirement ». Je viens jusqu\'au phare. Je prends des relevés. Si c\'est une impasse, je rentre.', cote: 'droite' },
    { qui: K, texte: 'Marché conclu.' },
    { qui: NA, texte: 'Lysa regarde sa main sans la serrer.' },
    { qui: 'Lysa', texte: 'On n\'est pas amis.', cote: 'droite' },
    { qui: K, texte: 'Pas encore.' },
    { qui: NA, texte: 'Nima, assise sur la rambarde, sourit. Lysa regarde dans sa direction une seconde, sans la voir, comme si elle avait senti un courant d\'air.' },
    { qui: NA, texte: 'Lysa range les pages. Elle s\'arrête sur la quatrième, la dernière. Le phare du cap Hérisson y est dessiné à l\'envers : la tour pointe vers le bas, sous une mer dessinée au-dessus du ciel.' },
    { qui: 'Lysa', texte: 'Kaïren… viens voir.', cote: 'droite' }
  ],
  /* ---------- Chapitre 4 « Le Phare inversé » (S1E04) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Propositions du script encore à valider côté vidéo : le nom de la barque, Lysa qui entrevoit Nima. ---------- */
  // Ouverture et séquence 1 (le cap sans oiseaux)
  'c4_cap:avant': [
    { qui: NA, texte: 'Certains lieux n\'existent que d\'un côté de la mer.' },
    { qui: NA, texte: 'Une barque rapiécée longe la côte. Kaïren rame. Lysa, à l\'avant, a déplié trois instruments sur ses genoux. Nima est assise sur le mât, les pieds dans le vide.' },
    { qui: 'Lysa', texte: 'Ta barque prend l\'eau.', cote: 'droite' },
    { qui: K, texte: 'Elle respire.' },
    { qui: 'Lysa', texte: 'Par le fond.', cote: 'droite' },
    { qui: NA, texte: 'Ils approchent du cap Hérisson : des rochers noirs, une tour effondrée au sommet. Le vent tombe. Les vagues continuent, mais sans bruit.' },
    { qui: K, texte: 'Où sont les oiseaux ?' },
    { qui: NI, texte: 'Ils ne viennent pas ici. Ils ont plus de bon sens que vous.', cote: 'droite' },
    { qui: NA, texte: 'Lysa tapote son compas bathymétrique. L\'aiguille hésite, puis se fige en pointant deux directions à la fois.' },
    { qui: 'Lysa', texte: 'C\'est impossible. Une aiguille ne peut pas avoir deux nords.', cote: 'droite' },
    { qui: K, texte: 'Tu disais la même chose de mes fantômes.' },
    { qui: 'Lysa', texte: 'Je note. Je ne conclus pas.', cote: 'droite' }
  ],
  // Séquences 2 (la lanterne tournée vers le bas) et 3 (un mécanisme à deux marées)
  'c4_cap:apres': [
    { qui: NA, texte: 'En haut, la tour est ouverte au ciel. Rien d\'extraordinaire : des pierres, des algues sèches, un vieux mécanisme rouillé.' },
    { qui: 'Lysa', texte: 'Voilà ton phare. Une ruine. Je peux rentrer ?', cote: 'droite' },
    { qui: NA, texte: 'Kaïren s\'approche du bord et regarde la mer en bas. Dans le reflet, la tour est entière. Et sa lanterne brille.' },
    { qui: K, texte: 'Regarde en bas. Pas en face.' },
    { qui: NA, texte: 'Lysa se penche. Elle voit le phare intact dans l\'eau, sa lumière tournant lentement. Et cette lumière ne balaie pas la surface : elle descend, vers le fond.' },
    { qui: 'Lysa', texte: 'Il éclaire… vers le dessous.', cote: 'droite' },
    { qui: NA, texte: 'Une onde lumineuse traverse les vagues depuis les profondeurs. Pendant une seconde, un motif s\'imprime sur l\'eau : des cercles concentriques.' },
    { qui: NI, texte: 'C\'est le dessin de la cloche.', cote: 'droite' },
    { qui: K, texte: 'Tu sais ce qu\'il veut dire ?' },
    { qui: NI, texte: 'Je sais que je l\'ai déjà vu. C\'est tout.', cote: 'droite' },
    { qui: NA, texte: 'Lysa dégage le mécanisme : des lentilles fendues, des miroirs sur rails, des engrenages.' },
    { qui: 'Lysa', texte: 'Les deux phares ne sont pas identiques. Dans le reflet, il y a une fenêtre ici. En vrai, c\'est un mur. Et dans le reflet, cette porte n\'existe pas.', cote: 'droite' },
    { qui: K, texte: 'Donc il faut passer par une porte qui n\'existe que d\'un côté.' },
    { qui: 'Lysa', texte: 'Il faut aligner les miroirs comme dans le reflet. Mais pas en même temps. Le premier à marée haute, le second à marée basse. Le phare a été construit pour s\'ouvrir sur deux marées.', cote: 'droite' },
    { qui: K, texte: 'On a une journée à attendre ?' },
    { qui: 'Lysa', texte: 'La marée basse est dans six heures. Tu sais faire autre chose que t\'impatienter ?', cote: 'droite' },
    { qui: K, texte: 'Je sais ramer. Et préparer du poisson.' },
    { qui: NA, texte: 'Le soleil tourne. Ils mangent du poisson grillé sur les pierres. Lysa dessine le mécanisme. Kaïren dort, le foulard sur les yeux.' },
    { qui: NA, texte: 'Marée basse, au crépuscule. Lysa aligne le second miroir. Rien ne se passe.' },
    { qui: 'Lysa', texte: 'Il manque quelque chose. Les miroirs sont là, la lumière est là…', cote: 'droite' },
    { qui: NI, texte: 'Le phare d\'en bas parle avec le son. Pas avec la lumière.', cote: 'droite' },
    { qui: K, texte: 'Un petit coup. Juste un.' },
    { qui: 'Lysa', texte: 'Tu m\'as dit qu\'elle te prend des souvenirs.', cote: 'droite' },
    { qui: K, texte: 'Un petit souvenir, alors. Celui de ce poisson. Il était trop cuit.' },
    { qui: NA, texte: 'Il effleure la cloche du doigt. Une vibration minuscule. Les miroirs vibrent à l\'unisson. La lumière du phare réel s\'allume une seconde et se plie vers la mer.' }
  ],
  // Séquence 4 (la salle sous le reflet), jusqu'à l'apparition du Gardien
  'c4_phare:avant': [
    { qui: NA, texte: 'Une porte se dessine dans le mur, là où il n\'y en avait pas. Ils la franchissent et se retrouvent dans le même phare, mais à l\'envers. Le plafond est de l\'eau. Le sol est un ciel d\'encre étoilé. Les escaliers descendent vers le haut.' },
    { qui: 'Lysa', texte: 'C\'est… c\'est réel. C\'est de la pierre.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren lève la main. Son ombre bouge avant lui. Lysa se retourne : son ombre est déjà tournée.' },
    { qui: K, texte: 'Nos ombres sont en avance.' },
    { qui: NI, texte: 'Ici, ce qu\'on va faire laisse une trace avant qu\'on le fasse.', cote: 'droite' },
    { qui: NA, texte: 'Lysa sursaute. Elle regarde vers Nima.' },
    { qui: 'Lysa', texte: 'Il y a quelqu\'un à côté de toi. Une lumière.', cote: 'droite' },
    { qui: K, texte: 'Tu la vois ?' },
    { qui: 'Lysa', texte: 'Je vois… une forme. Une fillette ?', cote: 'droite' },
    { qui: NI, texte: 'Bonjour, la cartographe désagréable.', cote: 'droite' },
    { qui: NA, texte: 'Lysa ne l\'entend pas. Elle voit juste le contour bouger.' }
  ],
  // Fin de la séquence 4 (le Gardien) et séquence 5 (la plaque du gardien)
  'c4_phare:apres': [
    { qui: NA, texte: 'Au centre de la salle, une silhouette se forme : le Gardien, un vieil homme en ciré trempé, le visage flou, une lampe éteinte à la main. Sa voix arrive avant que sa bouche bouge.' },
    { qui: 'Le Gardien', texte: 'Vous avez allumé mon phare. Personne ne l\'allume plus. Pourquoi êtes-vous là ?', cote: 'droite' },
    { qui: K, texte: 'Pour trouver une route.' },
    { qui: 'Le Gardien', texte: 'Tous disent ça. Ensuite ils veulent ramener quelqu\'un. Ils fouillent les morts comme des épaves.', cote: 'droite' },
    { qui: NA, texte: 'Son ombre grandit sur les murs. Elle se penche vers Kaïren avant lui.' },
    { qui: 'Le Gardien', texte: 'Toi. Tu cherches quelqu\'un.', cote: 'droite' },
    { qui: K, texte: 'Ma sœur. Je ne veux pas la posséder. Je veux savoir où elle est.' },
    { qui: NA, texte: 'Un long silence. L\'ombre du Gardien recule. Il lève sa lampe. Elle s\'allume. Sur le mur, une route lumineuse apparaît, qui s\'éloigne dans le noir.' },
    { qui: 'Le Gardien', texte: 'Les routes ne s\'ouvrent pas à ceux qui veulent posséder les morts. Souviens-toi de ça quand tu la trouveras.', cote: 'droite' },
    { qui: NA, texte: 'Il décroche de son ciré une plaque de métal gravée et la tend. Le symbole est le même que sur la carte de la cloche. Lysa la prend. Elle est froide et lourde, bien réelle.' },
    { qui: 'Lysa', texte: 'Qu\'est-ce que c\'est ?', cote: 'droite' },
    { qui: 'Le Gardien', texte: 'Ce que portaient ceux qui gardaient les passages. Avant qu\'on les oublie.', cote: 'droite' },
    { qui: NA, texte: 'Nima s\'approche de la plaque. Son visage change. Pendant une seconde, elle a l\'air triste et beaucoup plus âgée.' },
    { qui: K, texte: 'Nima ? Tu reconnais ça ?' },
    { qui: NI, texte: 'Non. Tu as vu ? Son plafond est mouillé. C\'est drôle, un phare qui prend l\'eau par le haut.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren n\'insiste pas. Mais il a vu. Le sol tremble. L\'eau du plafond se met à couler.' },
    { qui: 'Le Gardien', texte: 'La marée remonte. Partez, ou restez pour toujours.', cote: 'droite' }
  ],
  // Séquence 6 (le retour incomplet)
  'c4_maree:apres': [
    { qui: NA, texte: 'Kaïren pousse Lysa devant lui. Ils franchissent le seuil et tombent sur les pierres du vrai phare. Derrière eux, la porte n\'existe plus. Le mur est plein.' },
    { qui: NA, texte: 'La nuit est tombée. La tour est de nouveau une ruine. Pas de lumière.' },
    { qui: K, texte: 'Dis-moi que tu l\'as toujours.' },
    { qui: NA, texte: 'Lysa ouvre la main : la plaque est là. Elle la regarde longtemps.' },
    { qui: 'Lysa', texte: 'J\'ai passé ma vie à dessiner ce qui est là. Et là, ce n\'est plus toute la mer.', cote: 'droite' },
    { qui: K, texte: 'Bienvenue chez les fous.' },
    { qui: 'Lysa', texte: 'Je n\'ai pas dit que j\'y crois. J\'ai dit que j\'ai une preuve.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren sort la cloche. Les lignes cyan de la carte apparaissent : un deuxième point s\'est allumé, plus loin sur la côte.' },
    { qui: K, texte: 'Il nous a donné la suite.' },
    { qui: NA, texte: 'Soudain, Lysa lâche presque la plaque.' },
    { qui: 'Lysa', texte: 'Elle chauffe !', cote: 'droite' },
    { qui: NA, texte: 'La plaque rougeoie. Sur la carte cyan, une petite forme se dessine, près du deuxième point : une ancre. Elle bouge lentement, dans leur direction.' },
    { qui: NI, texte: 'Quelqu\'un arrive. Quelqu\'un de vivant.', cote: 'droite' }
  ],
  /* ---------- Chapitre 5 « Le Serment brisé » (S1E05) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Propositions du script encore à valider côté vidéo : le nom de Pierre-Basse, Joas, la couleur du Poids. ---------- */
  // Ouverture et séquence 1 (le village fermé)
  'c5_route:avant': [
    { qui: NA, texte: 'Quelqu\'un vient. Et il porte une ancre.' },
    { qui: NA, texte: 'Kaïren, Lysa et Nima marchent sur une route de falaise. La carte indique le deuxième point juste devant.' }
  ],
  'c5_route:apres': [
    { qui: NA, texte: 'Au détour du chemin : une barrière de bois couverte de symboles géométriques, deux Veilleurs en faction. Derrière, un poste de contrôle en pierre.' },
    { qui: NA, texte: 'Plus bas, sur la plage, des familles sous des tentes de toile. Elles regardent toutes dans la même direction : leur village, Pierre-Basse, cinq cents mètres plus loin, désert.' },
    { qui: 'Veilleur', texte: 'Route fermée. Zone de quarantaine.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Quarantaine pour quoi ? Une épidémie ?', cote: 'droite' },
    { qui: 'Veilleur', texte: 'Pour votre sécurité. Faites demi-tour.', cote: 'droite' },
    { qui: NA, texte: 'Nima flotte au-dessus de la barrière, sans obstacle. Elle regarde le village.' },
    { qui: NI, texte: 'Là-bas, il y a des voix. Beaucoup. Elles appellent leur maison.', cote: 'droite' },
    { qui: 'Pêcheur', texte: 'Ça fait dix jours. Nos maisons sont là, nos bateaux, les tombes de nos parents. Et on n\'a même pas le droit d\'aller chercher une couverture.', cote: 'droite' },
    { qui: K, texte: 'Qu\'est-ce qui s\'est passé ?' },
    { qui: 'Pêcheur', texte: 'L\'eau est devenue noire sous le ponton. Et les morts ont commencé à frapper aux fenêtres.', cote: 'droite' },
    // Séquence 2 : l'ordre de confiscation
    { qui: NA, texte: 'Le sergent Kessel arrive avec trois Veilleurs et une caisse vide.' },
    { qui: 'Kessel', texte: 'Par ordre du Premier Seuil, tout objet appartenant à un défunt ou à un disparu est confisqué. Bijoux, vêtements, lettres. Ces objets retiennent les âmes. Ils seront détruits.', cote: 'droite' },
    { qui: NA, texte: 'Murmures. Une femme pleure. Les gens déposent des objets un à un : une pipe, une écharpe, un jouet. Mère Hanne serre un médaillon contre sa poitrine.' },
    { qui: 'Mère Hanne', texte: 'Non. Celui-là, non.', cote: 'droite' },
    { qui: 'Kessel', texte: 'Madame, je suis désolé. C\'est ce genre d\'objet qui garde la porte ouverte.', cote: 'droite' },
    { qui: 'Mère Hanne', texte: 'C\'est mon fils. Joas. La mer ne m\'a rien rendu. Pas un corps, pas une planche. J\'ai ça.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren fait un pas en avant. Lysa le retient par la manche.' },
    { qui: 'Lysa', texte: 'Attends. Ils ne sont pas méchants. Ils ont peur.', cote: 'droite' },
    { qui: K, texte: 'Moi aussi j\'ai peur, et je ne vole pas les grands-mères.' },
    // Séquence 3 : la solution de Lysa
    { qui: NA, texte: 'Depuis la falaise, Lysa observe le village à la longue-vue.' },
    { qui: 'Lysa', texte: 'Regarde le ponton. L\'eau noire part de là. Et cette tour.', cote: 'droite' },
    { qui: NA, texte: 'Au bout du ponton : une vieille tour de treuil en bois, avec trois cloches de brume suspendues.' },
    { qui: 'Lysa', texte: 'Les cloches sont mal réglées. Elles sonnent avec le vent, en continu, toujours sur la même note. C\'est exactement ce qui ouvre un Seuil, d\'après tes histoires.', cote: 'droite' },
    { qui: K, texte: 'Tu crois à mes histoires, maintenant ?' },
    { qui: 'Lysa', texte: 'Je crois à la résonance. C\'est de la physique. Si on décroche ces cloches, l\'eau noire recule. Pas besoin de brûler les souvenirs de tout un village.', cote: 'droite' },
    { qui: NI, texte: 'Elle a raison. Les voix tournent autour de la tour. Comme des papillons autour d\'une lampe.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Ensuite, on fait rentrer les gens par étapes. Les maisons les plus éloignées d\'abord. Une rue à la fois.', cote: 'droite' },
    { qui: K, texte: 'Il faut le dire au sergent.' },
    { qui: 'Lysa', texte: 'Il ne nous écoutera pas. On n\'a pas d\'insigne.', cote: 'droite' },
    { qui: 'Voix', texte: 'Moi, j\'en avais un.', cote: 'droite' }
  ],
  // Séquence 4 (l'homme à l'ancre) et début de la séquence 5
  'c5_village:avant': [
    { qui: NA, texte: 'Un homme descend vers la plage. Brann Olt : immense, cheveux longs sombres, manteau bleu nuit, une ancre métallique pendue dans le dos au bout d\'une chaîne. Sur son manteau, l\'ancien insigne des Veilleurs est rayé.' },
    { qui: NA, texte: 'Kessel tient le poignet de Mère Hanne et tire sur le médaillon. Brann pose simplement la main sur le bras du sergent.' },
    { qui: 'Brann', texte: 'Lâche-la, Kessel.', cote: 'droite' },
    { qui: 'Kessel', texte: 'Olt ?', cote: 'droite' },
    { qui: NA, texte: 'Les trois Veilleurs reculent d\'un pas. Ils le connaissent.' },
    { qui: 'Kessel', texte: 'Tu n\'as plus aucune autorité ici.', cote: 'droite' },
    { qui: 'Brann', texte: 'Je n\'en ai pas besoin. Tu sais que l\'ordre est stupide. Ce n\'est pas le médaillon qui ouvre le Seuil.', cote: 'droite' },
    { qui: 'Kessel', texte: 'C\'est le protocole. Toi plus que personne, tu sais ce qui arrive quand on ne le suit pas.', cote: 'droite' },
    { qui: NA, texte: 'Un temps. Brann ne répond pas. Lysa arrive, essoufflée, avec Kaïren.' },
    { qui: 'Lysa', texte: 'C\'est la tour de treuil. Les cloches de brume sont désaccordées, elles amplifient le Seuil. Décrochez-les et l\'eau recule.', cote: 'droite' },
    { qui: 'Brann', texte: 'Elle a raison.', cote: 'droite' },
    { qui: K, texte: 'Vous êtes qui, vous ?' },
    { qui: 'Brann', texte: 'Quelqu\'un qui n\'aurait pas dû venir.', cote: 'droite' },
    { qui: NA, texte: 'Kessel finit par céder : il laisse passer Brann, Kaïren et Lysa. Nima les suit. Le village est vide, les volets claquent. Les trois cloches de brume sonnent la même note, sans arrêt.' },
    { qui: NA, texte: 'Des formes pâles collent aux fenêtres : des âmes qui frappent doucement aux vitres de leurs propres maisons.' }
  ],
  // Séquence 5 : la tour bascule, Le Poids
  'c5_tour:avant': [
    { qui: NA, texte: 'Lysa grimpe dans la tour et commence à décrocher la première cloche. Le bois craque. La tour penche.' },
    { qui: 'Lysa', texte: 'La structure est pourrie ! Si elle tombe dans l\'eau avec les cloches, elles vont sonner au fond, encore plus fort !', cote: 'droite' },
    { qui: NA, texte: 'La tour bascule. Kaïren porte la main à sa cloche.' },
    { qui: 'Brann', texte: 'Non. Garde ta cloche. Ajouter du son à du son, c\'est la pire idée.', cote: 'droite' },
    { qui: NA, texte: 'Brann plante son ancre dans les planches du ponton. Des lignes de force grises parcourent la chaîne. La tour s\'immobilise en plein basculement, figée à un angle impossible.' },
    { qui: 'Brann', texte: 'Décroche-les. Je ne la tiendrai pas longtemps.', cote: 'droite' }
  ],
  // Fin de la séquence 5 et séquence 6 (une route commune)
  'c5_tour:apres': [
    { qui: NA, texte: 'Lysa détache les deux autres cloches et les pose sur le ponton. Le silence tombe. L\'eau noire recule, lentement, et redevient grise. Les formes aux fenêtres s\'effacent une à une.' },
    { qui: NA, texte: 'Brann relâche. La tour s\'effondre doucement, vide de cloches. Il pose un genou à terre, essoufflé. Kessel arrive avec ses hommes.' },
    { qui: 'Kessel', texte: 'Olt. J\'ai l\'ordre de ramener tout le village au poste pour inventaire. Et toi avec.', cote: 'droite' },
    { qui: 'Brann', texte: 'Le Seuil est refermé. Ces gens rentrent chez eux. Ce soir.', cote: 'droite' },
    { qui: 'Kessel', texte: 'Tu refuses un ordre du Premier Seuil ?', cote: 'droite' },
    { qui: 'Brann', texte: 'J\'en ai déjà refusé un. Je suis toujours vivant.', cote: 'droite' },
    { qui: NA, texte: 'Kessel hésite. Il regarde ses hommes, le village, l\'eau grise. Il fait signe de lever la barrière.' },
    { qui: NA, texte: 'Au crépuscule, les familles rentrent par petits groupes, comme Lysa l\'a proposé. Des lampes s\'allument aux fenêtres.' },
    { qui: NA, texte: 'Brann sort de la caisse le médaillon de Mère Hanne. Il le lui rend sans un mot. Elle le serre et lui prend la main une seconde. Il retire la sienne, gêné, et s\'éloigne. Kaïren l\'a vu.' },
    { qui: NA, texte: 'La nuit. Le groupe reprend la route. Brann marche à côté d\'eux comme si c\'était naturel.' },
    { qui: 'Lysa', texte: 'Vous nous suivez ?', cote: 'droite' },
    { qui: 'Brann', texte: 'Je vais dans la même direction.', cote: 'droite' },
    { qui: K, texte: 'C\'est ce qu\'elle a dit aussi, la première fois.' },
    { qui: 'Brann', texte: 'Tu as une Relique, aucune formation, et tu as failli faire sonner une cloche sur trois autres cloches. Quelqu\'un doit t\'empêcher de faire d\'autres erreurs.', cote: 'droite' },
    { qui: K, texte: 'Et pourquoi vous avez quitté les Veilleurs ?' },
    { qui: NA, texte: 'Brann ne répond pas. Il regarde la sacoche de Kaïren, où la cloche luit faiblement.' },
    { qui: NI, texte: 'Il ment un peu. Ce n\'est pas toi qu\'il regarde. C\'est elle.', cote: 'droite' },
    { qui: NA, texte: 'Au poste de contrôle, Kessel tend un pli scellé à un messager à cheval.' },
    { qui: 'Kessel', texte: 'Pour le Premier Seuil. En main propre.', cote: 'droite' },
    { qui: NA, texte: 'Une salle sombre. Une main gantée de noir, avec des lignes d\'or vieilli sur le gant, déplie le message.' },
    { qui: 'Messager', texte: 'Olt a été repéré avec le porteur de la cloche.', cote: 'droite' },
    { qui: NA, texte: 'La main repose le papier, très calmement.' }
  ],
  /* ---------- Chapitre 6 « Le Poids des noms » (S1E06) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Les six noms ne sont jamais lus (consigne de la saison). Propositions à valider côté vidéo : le Vigilant, Lysa voit les échos. ---------- */
  // Ouverture et séquence 1 (la tempête refuge)
  'c6_tempete:avant': [
    { qui: NA, texte: 'Chacun porte une ancre. Certaines retiennent plus que des navires.' },
    { qui: NA, texte: 'Pluie horizontale, vagues énormes. Le groupe avance plié en deux sur un chemin de falaise. Lysa protège son carnet sous sa veste. Nima flotte, intouchée par la pluie, ce qui agace visiblement Kaïren.' },
    { qui: K, texte: 'Il faut s\'abriter ! N\'importe où !' }
  ],
  'c6_tempete:apres': [
    { qui: NA, texte: 'Brann pointe un bâtiment en contrebas : un long dépôt maritime de pierre, toit de tôle, un ponton effondré, la coque d\'un navire de patrouille échouée à côté.' },
    { qui: 'Brann', texte: 'Là.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Il y a une ferme à vingt minutes, de l\'autre côté.', cote: 'droite' },
    { qui: 'Brann', texte: 'Le dépôt est le bâtiment le plus solide de la côte. C\'est tout.', cote: 'droite' },
    { qui: NA, texte: 'Il a répondu trop vite. Nima le regarde, la tête penchée.' }
  ],
  // Fin de la séquence 1, séquences 2 (les noms gravés) et 3 (le protocole de fermeture)
  'c6_depot:avant': [
    { qui: NA, texte: 'Ils entrent, trempés. Un grand hall sombre, des râteliers vides, des cordages pourris, des caisses marquées du symbole géométrique des Veilleurs. L\'eau goutte du toit.' },
    { qui: NA, texte: 'Brann reste sur le seuil une seconde de trop avant d\'entrer.' },
    { qui: K, texte: 'Vous connaissez cet endroit.' },
    { qui: 'Brann', texte: 'Tout le monde le connaît. Allume un feu.', cote: 'droite' }
  ],
  'c6_depot:apres': [
    { qui: NA, texte: 'Lysa explore avec une lanterne. Sur un mur, une plaque de bronze : « Patrouille du Vigilant », et six lignes en dessous. Les six noms ont été rayés au burin.' },
    { qui: 'Lysa', texte: 'Quelqu\'un a effacé les noms. Proprement. Comme dans mon atlas.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Je peux en lire un. Le premier, c\'est…', cote: 'droite' },
    { qui: 'Brann', texte: 'Laisse.', cote: 'droite' },
    { qui: NA, texte: 'Lysa se retourne. Brann est juste derrière elle. Il regarde la plaque comme on regarde une blessure.' },
    { qui: 'Lysa', texte: 'Vous les connaissiez.', cote: 'droite' },
    { qui: 'Brann', texte: 'La tempête se calmera vers minuit. On repart à l\'aube.', cote: 'droite' },
    { qui: NI, texte: 'Il y a six souvenirs accrochés à ce mur. Et un septième qui les regarde.', cote: 'droite' },
    { qui: NA, texte: 'La nuit. La tempête frappe le toit. Brann finit par s\'asseoir près du feu, l\'ancre posée à côté de lui. Kaïren s\'assoit en face.' },
    { qui: K, texte: 'Vous m\'avez dit que je n\'avais aucune formation. Alors formez-moi. Commencez par ici.' },
    { qui: 'Brann', texte: 'Il y a sept ans, un Seuil s\'est ouvert sous ce dépôt. Petit, d\'abord. Puis il s\'est mis à grandir. Chaque marée, il avalait un peu plus de la côte.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Et vous étiez là.', cote: 'droite' },
    { qui: 'Brann', texte: 'J\'étais le lieutenant de la patrouille. L\'ordre est arrivé : fermer immédiatement. Avant qu\'il atteigne le village.', cote: 'droite' },
    { qui: K, texte: 'Vous l\'avez fermé.' },
    { qui: 'Brann', texte: 'Je l\'ai fermé. J\'ai tenu la porte avec mon ancre jusqu\'à ce qu\'elle se scelle.', cote: 'droite' },
    { qui: 'Brann', texte: 'Ils étaient six de l\'autre côté. Partis en reconnaissance. Je les entendais encore. Ils m\'appelaient.', cote: 'droite' },
    { qui: K, texte: 'Vous auriez pu attendre.' },
    { qui: 'Brann', texte: 'Une minute de plus et le Seuil prenait le village. Trois cents personnes. Le protocole était clair. Je l\'ai suivi.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Et vous croyez avoir eu raison ?', cote: 'droite' },
    { qui: 'Brann', texte: 'Je crois que j\'ai suivi le protocole.', cote: 'droite' }
  ],
  // Séquences 4 (l'écho des absents) et début de la 5 (le poids du choix)
  'c6_echos:avant': [
    { qui: NA, texte: 'Un bruit de bottes à l\'étage. Des pas réguliers, en rythme, comme une ronde. Dans le hall, six Veilleurs translucides, bleu pâle, rejouent des gestes. Ils ne voient pas les vivants.' },
    { qui: 'Lysa', texte: 'Cette fois, je les vois. Je les vois vraiment.', cote: 'droite' },
    { qui: NI, texte: 'Ils ne sont pas méchants. Ils font leur travail. Ils ne savent pas que c\'est fini.', cote: 'droite' },
    { qui: NA, texte: 'L\'un des échos se tourne vers la porte du fond. Il regarde Brann. Les autres aussi, un à un. Kaïren, par réflexe, porte la main à sa cloche.' },
    { qui: 'Brann', texte: 'Non. Ne fais pas ça.', cote: 'droite' },
    { qui: NA, texte: 'Trop tard : le simple geste a fait vibrer la cloche. Un tintement minuscule. Les échos paniquent. Le bâtiment entier tremble.' },
    { qui: NI, texte: 'Ils revivent la fermeture ! Ils croient que la porte se referme encore !', cote: 'droite' },
    { qui: NA, texte: 'Le plancher, au centre, s\'affaisse. Dessous : de l\'eau noire. La grande poutre du toit tombe. Brann lance son ancre au sol : la poutre s\'immobilise à un mètre de leurs têtes.' },
    { qui: 'Brann', texte: 'Lysa. Le plancher. Il va céder sous eux.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Si vous l\'allégez, il tiendra le temps qu\'on les fasse sortir par la porte du fond !', cote: 'droite' },
    { qui: 'Brann', texte: 'Kaïren. Pas de cloche. Parle-leur.', cote: 'droite' },
    { qui: K, texte: 'Leur parler ? Pour dire quoi ?' },
    { qui: NI, texte: 'Que la porte est ouverte. Qu\'ils peuvent sortir.', cote: 'droite' }
  ],
  // Fin de la séquence 5 et séquence 6 (une vérité partielle)
  'c6_echos:apres': [
    { qui: NA, texte: 'Kaïren ouvre grand la porte du fond. Dehors, la tempête est tombée. La lune sur la mer.' },
    { qui: K, texte: 'C\'est fini. Vous pouvez rentrer. La porte est ouverte.' },
    { qui: NA, texte: 'Les échos ralentissent. Un par un, ils passent la porte et se dissolvent dans la lumière de la lune. Il en reste un. Il se retourne vers Brann. Puis il part, lui aussi. Brann relâche tout et s\'effondre à genoux, vidé.' },
    { qui: NA, texte: 'À l\'aube, Brann est assis au bord du ponton effondré. Kaïren lui apporte de l\'eau.' },
    { qui: K, texte: 'Ils sont partis. C\'est bien, non ?' },
    { qui: 'Brann', texte: 'Ce n\'étaient pas eux. C\'étaient leurs gestes, restés accrochés aux murs.', cote: 'droite' },
    { qui: K, texte: 'Alors où sont-ils, eux ?' },
    { qui: 'Brann', texte: 'Je ne sais pas. Détruits. Retenus. Déplacés de l\'autre côté. Personne ne me l\'a jamais dit, et je n\'ai jamais osé demander.', cote: 'droite' },
    { qui: 'Brann', texte: 'Ta cloche a ouvert un phare qui n\'existe pas. Elle pourrait peut-être ouvrir une réponse.', cote: 'droite' },
    { qui: K, texte: 'C\'est pour ça que vous nous suivez.' },
    { qui: 'Brann', texte: 'En partie.', cote: 'droite' },
    { qui: K, texte: 'Moi, j\'entends encore la phrase d\'Elya. « Ne fais confiance à personne. » Je me dis que c\'est un signe. Qu\'elle est vivante quelque part.' },
    { qui: 'Brann', texte: 'Ne confonds pas regret et preuve. Le regret te dit ce que tu veux entendre.', cote: 'droite' },
    { qui: 'Brann', texte: 'C\'est un bon conseil. Je devrais le suivre.', cote: 'droite' },
    { qui: NA, texte: 'Lysa sort du dépôt avec son carnet. Elle a recopié les six lignes rayées. Elle ne dit rien, elle range le carnet.' },
    { qui: NA, texte: 'Le hall est vide. Une goutte d\'eau tombe sur la plaque de bronze. Une voix de femme, venue de partout et de nulle part, faible :' },
    { qui: 'Voix', texte: 'Lieutenant Olt… Pourquoi nous as-tu laissés ?', cote: 'droite' },
    { qui: NA, texte: 'Sur le ponton, Brann se fige. Il a entendu. Il ne se retourne pas.' }
  ],
  /* ---------- Chapitre 7 « L'Île sans ombre » (S1E07) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot.
     Propositions à valider côté vidéo : Grise-Anse, Mila, Doran, Maren, Ysa. Le Mangeur de noms : silhouette B choisie par okba. ---------- */
  // Ouverture et séquence 1 (les habitants sans ombre)
  'c7_port:avant': [
    { qui: NA, texte: 'Les morts ne sont pas tous en colère. Certains ont juste oublié de partir.' },
    { qui: NA, texte: 'Le groupe débarque d\'un bateau de passage. Un petit port tranquille, des maisons blanches, un phare de port qui s\'allume. Il fait beau. Pourtant, les rues se vident à vue d\'œil : les habitants ferment leurs volets face au soleil couchant.' },
    { qui: K, texte: 'Ils ont peur de la nuit ?' },
    { qui: 'Lysa', texte: 'Non. Regarde leurs pieds.', cote: 'droite' }
  ],
  'c7_port:apres': [
    { qui: NA, texte: 'Un homme passe en courant. Le soleil est rasant, mais il n\'a pas d\'ombre. Puis une femme. Pas d\'ombre non plus. Sur une place, une petite fille, Mila, tourne sur elle-même en pleurant.' },
    { qui: 'Mila', texte: 'Je ne sais plus où j\'habite. C\'était par là. Ou par là.', cote: 'droite' },
    { qui: 'Doran', texte: 'Mila ! Je t\'ai cherchée partout. Viens, ta mère t\'attend.', cote: 'droite' },
    { qui: NA, texte: 'Il prend l\'enfant dans ses bras, puis s\'arrête, perdu.' },
    { qui: 'Doran', texte: 'Ta mère… ma femme… Elle s\'appelle…', cote: 'droite' },
    { qui: NA, texte: 'Il n\'y arrive pas. Il serre Mila plus fort et s\'en va sans finir sa phrase.' },
    { qui: 'Brann', texte: 'Un Noé qui mange les souvenirs. Il faut le trouver avant la nuit.', cote: 'droite' },
    // Séquence 2 : la comptine de Nima
    { qui: NA, texte: 'À l\'auberge, le soir. Nima flotte près de la fenêtre et fredonne sans y penser les trois notes, puis la suite. À la table d\'à côté, une vieille femme, Ysa, se met à chantonner exactement le même air.', son: 'comptine' },
    { qui: K, texte: 'Cet air-là. Vous le connaissez ?' },
    { qui: 'Ysa', texte: 'Tout le monde le connaît, ici. On le chante aux bébés.', cote: 'droite' },
    { qui: NA, texte: 'Un autre client reprend l\'air. Puis l\'aubergiste. Toute la salle le fredonne doucement.' },
    { qui: K, texte: 'Qui l\'a inventé ?' },
    { qui: 'Ysa', texte: 'C\'est drôle. Je l\'ai toujours su. Mais je ne sais plus qui me l\'a appris.', cote: 'droite' },
    { qui: NI, texte: 'Je ne savais pas qu\'ils la connaissaient. Je ne sais pas pourquoi je la connais.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Ton fantôme connaît une berceuse locale d\'une île où elle n\'a jamais mis les pieds ?', cote: 'droite' },
    { qui: K, texte: 'Tu as dit « fantôme ». Tu commences à y croire.' },
    { qui: 'Lysa', texte: 'J\'ai dit « ton » fantôme. Nuance.', cote: 'droite' }
  ],
  // Séquence 3 : l'enquête de Lysa
  'c7_ruelles:avant': [
    { qui: NA, texte: 'La nuit. Lysa a installé des miroirs de poche et des éclats de verre aux carrefours, chacun orienté vers la lanterne du phare.' },
    { qui: 'Lysa', texte: 'Les ombres ne disparaissent pas. Elles partent. Regarde.', cote: 'droite' },
    { qui: NA, texte: 'Dans les miroirs, des ombres détachées glissent sur les murs comme de l\'eau, toutes dans la même direction.' },
    { qui: 'Brann', texte: 'Vers la colline.', cote: 'droite' }
  ],
  'c7_colline:avant': [
    { qui: NA, texte: 'Au sommet de la colline, une vieille citerne de pierre, couverte d\'une grille. Les ombres s\'y engouffrent une par une, sans bruit.' }
  ],
  // Fin de la séquence 3 et séquence 4 (l'âme protectrice), jusqu'à l'arrivée du Mangeur
  'c7_colline:apres': [
    { qui: NA, texte: 'Lysa se penche. L\'eau de la citerne est parfaitement immobile. Elle reflète la grille, les pierres, leurs visages… mais pas le ciel étoilé.' },
    { qui: 'Lysa', texte: 'Elle ne reflète pas le ciel. Elle reflète autre chose.', cote: 'droite' },
    { qui: NI, texte: 'La Mer Inversée. La citerne est un Seuil.', cote: 'droite' },
    { qui: K, texte: 'Donc le Noé est là-dedans.' },
    { qui: NI, texte: 'Non. Là-dedans, il y a quelqu\'un qui chante.', cote: 'droite' },
    { qui: NA, texte: 'Une forme monte de l\'eau : la Berceuse, une vieille femme translucide en tablier, les bras chargés de bulles de lumière. Dans chaque bulle, une image : un visage, une rue, un bateau, un mariage.' },
    { qui: 'La Berceuse', texte: 'N\'approchez pas. Vous ne les aurez pas.', cote: 'droite' },
    { qui: K, texte: 'On ne veut rien prendre. Ces souvenirs sont aux gens de l\'île.' },
    { qui: 'La Berceuse', texte: 'Justement. Il vient les manger. Toutes les nuits, il remonte. Alors je les prends avant lui. Je les cache ici, au chaud.', cote: 'droite' },
    { qui: 'Lysa', texte: 'C\'est vous qui prenez les ombres. Pour les cacher.', cote: 'droite' },
    { qui: 'La Berceuse', texte: 'Je les protège. Je les ai tous vus naître. Je leur ai tous chanté…', cote: 'droite' },
    { qui: NI, texte: 'Tu leur as chanté la chanson. Mais maintenant, ils ne savent plus rentrer chez eux. Ils ne savent plus le nom de leurs femmes.', cote: 'droite' },
    { qui: 'La Berceuse', texte: 'Je… je les protège.', cote: 'droite' },
    { qui: 'Brann', texte: 'Vous les videz. Protéger et voler, ça se ressemble, quand on a peur.', cote: 'droite' },
    { qui: NA, texte: 'Le sol tremble. Au pied de la colline, la mer se met à bouillonner.' },
    { qui: 'La Berceuse', texte: 'Il arrive.', cote: 'droite' },
    // Séquence 5 : le choix du retour (début)
    { qui: NA, texte: 'Depuis le port, quelque chose remonte la pente : le Mangeur de noms, une masse de filets déchirés et de flotteurs, couverte de visages flous qui ouvrent la bouche sans bruit.' },
    { qui: K, texte: 'Il sent les souvenirs. Tant qu\'ils sont tous au même endroit, il les trouvera.' },
    { qui: 'Lysa', texte: 'Alors il faut les rendre. Maintenant. S\'ils retournent chez leurs propriétaires, il n\'y a plus de garde-manger.', cote: 'droite' },
    { qui: K, texte: 'Laissez-les partir. C\'est le seul moyen de les protéger.' }
  ],
  // Fin de la séquence 5 et séquence 6 (une ombre pour Nima)
  'c7_citerne:apres': [
    { qui: NA, texte: 'Les bulles s\'envolent comme des lucioles, au-dessus du village, et redescendent chacune vers une maison. Dans les rues, des ombres reviennent sous les pieds des habitants. Doran, sur son seuil, se fige.' },
    { qui: 'Doran', texte: 'Maren. Elle s\'appelle Maren.', cote: 'droite' },
    { qui: NA, texte: 'Le Mangeur de noms tourne sur lui-même, perdu. Une onde de choc le repousse vers la mer, où il se défait comme un filet qui coule. Kaïren porte la main à sa tempe. Une seconde de vide. Petit coût, il le sait.' },
    { qui: NA, texte: 'À l\'aube, le village se réveille avec ses ombres. Mila retrouve sa maison en courant. Mais tout n\'est pas revenu. La vieille Ysa est assise sur un banc, les yeux mouillés.' },
    { qui: 'Ysa', texte: 'Je revois le visage de mon fils. Ses taches de rousseur, son épi sur le front. Mais sa voix… Je n\'ai pas récupéré sa voix.', cote: 'droite' },
    { qui: K, texte: 'Le visage, c\'est déjà beaucoup.' },
    { qui: 'Ysa', texte: 'Tu crois ?', cote: 'droite' },
    { qui: K, texte: 'Je ne sais pas. Je me le dis tous les jours.' },
    { qui: NA, texte: 'À la citerne, la Berceuse, plus légère, chante la comptine une dernière fois et se dissout dans la lumière.' },
    { qui: NA, texte: 'Le groupe embarque. Le phare de port balaie le quai une dernière fois. Son faisceau passe sur Nima. Pendant une seconde, sous ses pieds flottants, apparaît une ombre. Petite. Nette. Puis plus rien.' },
    { qui: K, texte: 'Nima… tu as vu ?' },
    { qui: NI, texte: 'Vu quoi ? Il n\'y avait rien.', cote: 'droite' },
    { qui: NA, texte: 'En mer, Lysa travaille dans son carnet. Derrière le dessin de Nima, une ombre miniature est apparue à l\'encre. Personne ne l\'a dessinée.' }
  ],
  /* ---------- Chapitre 8 « Le Marchand de souvenirs » (S1E08) : répliques du script dialogué (Claude Doc du 20/12), mot pour mot ;
     didascalies du narrateur condensées. Propositions à valider côté vidéo : Marché des Lanternes, fioles sonores, Aube, le Siphon. ---------- */
  'c8_marche:avant': [
    { qui: NA, texte: 'Tout ce qui se perd finit par se vendre quelque part.' },
    { qui: NA, texte: 'Le groupe navigue sur un petit voilier loué. Le soleil se couche. D’un coup, au loin, des dizaines de lanternes de couleur s’allument sur l’eau.' },
    { qui: 'Brann', texte: 'Le Marché des Lanternes. Je croyais qu’il n’existait plus.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Il n’est sur aucune carte.', cote: 'droite' },
    { qui: 'Brann', texte: 'C’est le principe.', cote: 'droite' }
  ],
  'c8_marche:apres': [
    { qui: NA, texte: 'Une cinquantaine de barques attachées entre elles par des passerelles de planches. On y vend des objets ordinaires mais chargés d’émotion : une bague de fiançailles, une poupée, une lettre jamais envoyée. Et surtout, des fioles sonores alignées par centaines, où tourbillonnent des lueurs.' },
    { qui: NA, texte: 'Un client approche une fiole de son oreille. Il ferme les yeux et sourit.' },
    { qui: 'Client', texte: 'La mer à Port-Aurore, le matin de mes noces… Je la prends.', cote: 'droite' },
    { qui: NI, texte: 'Ça sent les gens, ici. Beaucoup de gens qui ne sont pas là.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Je cherche une carte ancienne. Quelqu’un vend forcément des cartes, ici.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren ne l’écoute plus. Il regarde les fioles. Elles chantent toutes un peu.' },
    { qui: NA, texte: 'Au centre du marché, la plus grande barque, couverte de velours. Le Courtier, élégant, gants de soie, monocle teinté, trône derrière un comptoir de fioles rangées par couleur.' },
    { qui: 'Le Courtier', texte: 'Kaïren Sol. Le porteur de la cloche. Tout le monde parle de toi, sur l’eau.', cote: 'droite' },
    { qui: K, texte: 'C’est flatteur. Et un peu inquiétant.' },
    { qui: 'Le Courtier', texte: 'On dit que la cloche t’a pris quelque chose. Une voix.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren se raidit. Brann pose la main sur son épaule.' },
    { qui: 'Le Courtier', texte: 'Je ne vends que des souvenirs authentiques. Récupérés auprès d’âmes consentantes, qui n’en ont plus besoin.', cote: 'droite' },
    { qui: NA, texte: 'Il sort d’un tiroir une fiole à la lueur bleu pâle.' },
    { qui: 'Le Courtier', texte: 'Une voix de jeune femme. Brèche-Lune, il y a environ six ans. Presque intacte. Elle appelle quelqu’un depuis un quai.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren tend la main malgré lui.' },
    { qui: K, texte: 'Qui… qui l’a donnée ?' },
    { qui: 'Le Courtier', texte: 'Le nom du donneur ne fait pas partie de la vente. La discrétion, c’est ce qui rend mon commerce possible.', cote: 'droite' },
    { qui: 'Brann', texte: 'Ou ce qui le rend illégal.', cote: 'droite' },
    { qui: 'Le Courtier', texte: 'Olt. On m’avait prévenu que vous étiez de mauvaise compagnie.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren approche la fiole de son oreille. Une voix de femme, lointaine, rieuse, qui appelle : « … ren ! » Il ferme les yeux. Son visage se défait.' },
    { qui: K, texte: 'Je ne sais pas si c’est elle. Je ne sais plus à quoi elle ressemblait.' },
    { qui: 'Le Courtier', texte: 'C’est justement pour ça que je te la vends.', cote: 'droite' }
  ],
  'c8_etals:apres': [
    { qui: NA, texte: 'Pendant ce temps, Lysa fouille les étals de cartes. Elle tombe sur un carton de contrats posés sous une caisse de fioles. Une jeune vendeuse, Aube, cheveux tressés, regard un peu vide, range des fioles à côté.' },
    { qui: 'Lysa', texte: 'Ces contrats… Ils sont signés de personnes vivantes. « Cède le souvenir de sa première maison en remboursement d’une dette de quarante pièces. »', cote: 'droite' },
    { qui: 'Aube', texte: 'C’est normal. Moi aussi, j’ai signé.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Qu’est-ce que vous avez vendu ?', cote: 'droite' },
    { qui: 'Aube', texte: 'Je ne sais plus. C’est le principe.', cote: 'droite' },
    { qui: NA, texte: 'Sur un contrat, deux signatures sont tracées de la même main. Le sceau est un faux grossier. Et dans la marge, un petit symbole géométrique, à moitié effacé.' },
    { qui: NI, texte: 'Ces fioles-là ne viennent pas des morts. Elles sont encore tièdes. Elles appartiennent à quelqu’un qui vit.', cote: 'droite' },
    { qui: NA, texte: 'Lysa ne l’entend pas, mais elle arrive à la même conclusion seule. Brann aperçoit le symbole dans la marge. Son visage se ferme.' },
    { qui: 'Brann', texte: 'C’est un tampon de réquisition des Veilleurs. Ancien modèle.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Les Veilleurs achètent ici ?', cote: 'droite' },
    { qui: 'Brann', texte: 'Ou ils fournissent.', cote: 'droite' }
  ],
  'c8_cale:avant': [
    { qui: NA, texte: 'L’eau entre les barques se met à tourner. Lentement, puis vite. Un tourbillon d’eau noire se forme sous la barque du Courtier : le Siphon, un Noyé sans visage, une bouche d’eau qui aspire.' },
    { qui: NA, texte: 'Les fioles se mettent à trembler sur les étals. L’une se brise. La lumière qui en sort est aspirée par le tourbillon. Puis dix. Puis cent. Un vieux marchand crie le prénom d’une femme qu’il n’a jamais connue.' },
    { qui: 'Lysa', texte: 'Les souvenirs se mélangent ! Les gens attrapent ceux des autres !', cote: 'droite' },
    { qui: 'Le Courtier', texte: 'Mon stock ! Faites quelque chose !', cote: 'droite' },
    { qui: NA, texte: 'Brann plante son ancre dans la plus grosse barque. Le Poids : les barques voisines s’immobilisent, le marché arrête de tanguer.' },
    { qui: 'Brann', texte: 'Lysa, le stockage ! D’où viennent toutes ces fioles ?', cote: 'droite' },
    { qui: 'Lysa', texte: 'Là ! La cale du Courtier ! Il y en a des milliers, reliées par des tubes de verre !', cote: 'droite' }
  ],
  'c8_cale:apres': [
    { qui: NA, texte: 'Kaïren tient toujours la fiole bleue dans son poing. Elle vibre. Le tourbillon l’appelle. À côté de lui, Aube est tombée à genoux.' },
    { qui: 'Aube', texte: 'Comment je m’appelle ? Je m’appelle… Je…', cote: 'droite' },
    { qui: NI, texte: 'Kaïren ! Elle est en train de se défaire !', cote: 'droite' },
    { qui: NA, texte: 'Kaïren regarde la fiole. Il regarde Aube. Une seconde, interminable. Il ouvre la main. La fiole tombe. Elle se brise sur les planches, et la voix bleue est aspirée dans le tourbillon. Il ne la regarde pas partir.' },
    { qui: K, texte: 'Regarde-moi. Tu t’appelles Aube. Tu vends des fioles. Tu ranges les bleues à gauche, je t’ai vue faire.' },
    { qui: 'Aube', texte: 'Aube… Les bleues à gauche.', cote: 'droite' }
  ],
  'c8_barque:apres': [
    { qui: NA, texte: 'Lysa coupe les tubes de verre avec la pince de sa trousse, un par un, et ferme une grande vanne de cuivre. Les fioles cessent de s’ouvrir. Privé de nourriture, le tourbillon ralentit, puis s’effondre sur lui-même et redevient de l’eau.' },
    { qui: NA, texte: 'Le marché est dévasté. Des lanternes flottent, éteintes. Aube est assise, une couverture sur les épaules. Elle se répète son nom à voix basse. La barque du Courtier s’éloigne déjà dans la brume, à la rame.' },
    { qui: 'Brann', texte: 'Il s’en va.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Qu’il s’en aille. J’ai ce qu’il me faut.', cote: 'droite' },
    { qui: NA, texte: 'Elle montre une carte roulée, récupérée dans la cale, et les contrats. Le groupe repart. Kaïren est assis à l’arrière, seul. Il regarde sa main vide. Nima vient s’asseoir à côté de lui.' },
    { qui: NI, texte: 'Tu aurais pu la garder. Personne ne t’aurait rien dit.', cote: 'droite' },
    { qui: K, texte: 'Ce n’était pas elle. Même si c’était sa voix, ce n’était pas elle. C’était un morceau de quelqu’un, vendu par quelqu’un d’autre.' },
    { qui: K, texte: 'Je veux la retrouver, elle. Pas l’acheter en pièces détachées.' },
    { qui: NA, texte: 'Nima ne dit rien. Elle pose sa tête contre son épaule, sans poids. À l’avant, Brann demande à Lysa :' },
    { qui: 'Brann', texte: 'Il t’a dit quelque chose ? Sur la fiole ?', cote: 'droite' },
    { qui: 'Lysa', texte: 'Non. Et je ne lui demanderai pas.', cote: 'droite' },
    { qui: NA, texte: 'Lysa déroule la carte du Courtier sur le pont. Kaïren pose la cloche à côté. Les lignes cyan se superposent au papier : un réseau de postes de veille, reliés par des traits fins, qui convergent tous vers le Port-Originel.' },
    { qui: 'Brann', texte: 'Les anciens postes de veille. On m’a dit qu’ils avaient tous été démolis.', cote: 'droite' }
  ],
  /* ---------- Chapitre 9 « La Cloche muette » (S1E09) : répliques du script dialogué mot pour mot (ardoise de Lysa incluse) ;
     didascalies du narrateur condensées. Propositions à valider côté vidéo : Bassin d'Hal, code de lanterne, sept secondes. ---------- */
  'c9_gradins:avant': [
    { qui: NA, texte: 'Certaines épreuves ne se gagnent pas avec du bruit.' },
    { qui: NA, texte: 'Un immense bassin de pierre en gradins, creusé dans la falaise, à moitié rempli d’eau de mer. Des colonnes brisées, des plaques de bronze enfoncées dans les marches. Au centre, l’eau est d’un bleu très sombre. Une faille la traverse.' },
    { qui: 'Lysa', texte: 'C’est le premier poste de la carte. Construit pour écouter quelque chose.', cote: 'droite' },
    { qui: 'Brann', texte: 'Ou pour l’empêcher de parler.', cote: 'droite' },
    { qui: NA, texte: 'Ils descendent. À chaque marche, le son diminue. Les vagues s’étouffent. Les mouettes deviennent muettes. Puis leurs propres pas. Kaïren parle. Sa bouche bouge. Rien ne sort.' },
    { qui: 'Ardoise de Lysa', texte: 'LE SON NE DISPARAÎT PAS. IL VA AILLEURS.', cote: 'droite' },
    { qui: NA, texte: 'Brann allume une lanterne et fait trois éclats, puis deux : un code des Veilleurs. Trois = danger, deux = avance. Seule une voix traverse le silence, légère et claire :' },
    { qui: NI, texte: 'Moi, je ne suis pas faite de bruit. Tu m’entends toujours.', cote: 'droite' }
  ],
  'c9_gradins:apres': [
    { qui: NA, texte: 'Des formes bougent dans l’eau sombre : des ombres longues, sans contour. Elles montent les marches vers le groupe, lentement. Brann fait trois éclats de lanterne. Danger.' },
    { qui: NA, texte: 'Kaïren sort la cloche, par réflexe. Il la frappe. Aucun son. Aucune onde. Les fissures restent éteintes. Il la frappe encore, plus fort. Rien. Le métal est froid et mort dans sa main.' },
    { qui: NI, texte: 'Kaïren…', cote: 'droite' },
    { qui: NA, texte: 'Il la secoue, la frappe contre une pierre. Il crie, la bouche grande ouverte. Pas un bruit. Les ombres s’arrêtent à quelques marches, comme si elles attendaient. Lysa lui attrape le poignet.' },
    { qui: 'Ardoise de Lysa', texte: 'ARRÊTE. TU LA CASSES.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren écrit à son tour, mal, avec le doigt dans la poussière : « SANS ELLE JE SERS À QUOI ? »' },
    { qui: 'Ardoise de Lysa', texte: 'À OBSERVER. COMME MOI.', cote: 'droite' }
  ],
  'c9_bassin:apres': [
    { qui: NA, texte: 'L’eau du centre se met à briller. Elle renvoie des images. Devant Brann, sur l’eau, apparaît le hall du dépôt. Six silhouettes en manteau de Veilleur. Elles lui tendent la main.' },
    { qui: 'Écho', texte: 'Lieutenant. On t’attendait. Reste avec nous, cette fois.', cote: 'droite' },
    { qui: NA, texte: 'Brann fait un pas vers l’eau. Puis un autre. Au même instant, Kaïren entend une voix de jeune femme, toute proche :' },
    { qui: 'Voix', texte: 'Kaïren… Kaïren, viens.', cote: 'droite' },
    { qui: NA, texte: 'Sur l’eau, une silhouette de dos, un foulard clair, des cheveux noirs attachés : Elya, ou ce qui lui ressemble.' },
    { qui: K, texte: 'C’est ta voix ? C’est vraiment ta voix ?' },
    { qui: NI, texte: 'Non. Regarde ses pieds.', cote: 'droite' },
    { qui: NA, texte: 'La silhouette n’a pas de reflet. Pire : son reflet est celui de Kaïren, à genoux, en train de chercher une voix.' },
    { qui: NI, texte: 'C’est ton regret qui parle. Il te dit ce que tu veux entendre.', cote: 'droite' },
    { qui: 'Brann', texte: 'Ne confonds pas regret et preuve.', cote: 'droite' },
    { qui: NA, texte: 'Brann a de l’eau jusqu’aux genoux. Kaïren court, l’attrape par le manteau et tire de toutes ses forces. Brann cède et tombe en arrière sur les marches. Les images s’éteignent. Brann hoche la tête, une fois.' },
    { qui: NA, texte: 'Pendant ce temps, Lysa regardait les marches. Elle pose la main à plat sur une plaque de bronze : elle vibre.' },
    { qui: 'Ardoise de Lysa', texte: 'LES PLAQUES VIBRENT. LE SON EST SOUS NOS PIEDS.', cote: 'droite' },
    { qui: NA, texte: 'Sous la plaque : un réseau de tuyaux de cuivre et de lamelles, comme un orgue couché. Chaque vague fait vibrer les lamelles, et le son est aspiré vers la faille.' },
    { qui: 'Ardoise de Lysa', texte: 'IL NE SUPPRIME PAS LE SON. IL LE DÉTOURNE. SI JE BOUCHE CE TUYAU, LE SON REVIENT D’UN CÔTÉ.', cote: 'droite' },
    { qui: NA, texte: 'Avec un bouchon de liège, une plaque de cuivre du marché et du fil, elle bricole un clapet et l’enfonce dans un tuyau. Le fracas des vagues revient d’un coup, et une porte de pierre pivote : un passage latéral.' }
  ],
  'c9_passage:avant': [
    { qui: NA, texte: 'Un couloir taillé dans la roche, à moitié inondé. De nouveau le silence. Au bout, la lumière du jour. Entre eux et la sortie, les ombres de l’eau se déplacent par vagues.' },
    { qui: NA, texte: 'Brann cale son ancre dans les fissures de la paroi et tend la chaîne comme une rampe. Kaïren observe les ombres et compte sur ses doigts : elles avancent avec les vagues, un coup toutes les sept secondes, et reculent entre deux.' }
  ],
  'c9_passage:apres': [
    { qui: NA, texte: 'Ils avancent par bonds, entre deux vagues. Une fois, Lysa glisse. Kaïren la rattrape par la sangle de sa sacoche, juste avant qu’une ombre passe. Pas de cloche. Juste son rythme à lui.' },
    { qui: NI, texte: 'Tu écoutes sans tes oreilles. Comme la première fois.', cote: 'droite' },
    { qui: NA, texte: 'Ils sortent à l’air libre. D’un coup, tout revient : le vent, les vagues, leurs respirations, leurs rires nerveux.' },
    { qui: 'Lysa', texte: 'Je ne me plaindrai plus jamais du bruit.', cote: 'droite' },
    { qui: 'Brann', texte: 'Tu l’as dit hier.', cote: 'droite' },
    { qui: NA, texte: 'Dans la sacoche de Kaïren, la cloche émet un tintement, toute seule, doux. Les fissures se rallument. Il a envie de la tester, ça se voit. Il la remet dans la sacoche.' },
    { qui: K, texte: 'Note les conditions du bassin. Les sept secondes, les tuyaux, tout. Si on doit revenir, je veux savoir comment on en sort sans elle.' },
    { qui: NA, texte: 'Au crépuscule, Kaïren est assis à l’écart. Nima flotte près de lui.' },
    { qui: K, texte: 'Nima. Avant que je te trouve dans l’épave. Tu te souviens du son de la cloche ? Avant ?' },
    { qui: NI, texte: 'Je me souviens… du silence autour.', cote: 'droite' },
    { qui: NA, texte: 'Brann est remonté seul au bord du bassin. Sur un pilier, une inscription : REGISTRE DES VEILLEURS DU PREMIER SEUIL – ACCÈS AUTORISÉS. Une liste de noms gravés. L’un d’eux : B. OLT.' },
    { qui: 'Lysa', texte: 'Vous étiez déjà venu ici.', cote: 'droite' },
    { qui: 'Brann', texte: 'Une fois. Avant le Vigilant. On m’a fait descendre les yeux bandés. On m’avait dit que c’était un exercice.', cote: 'droite' }
  ],
  /* ---------- Chapitre 10 « Les Veilleurs de sel » (S1E10) : répliques du script dialogué mot pour mot ; didascalies condensées.
     Propositions à valider côté vidéo : poste de Salvaire, Ilse, serment gravé. ---------- */
  'c10_saline:avant': [
    { qui: NA, texte: 'Les Veilleurs gardent la frontière. Mais qui garde leurs secrets ?' },
    { qui: NA, texte: 'Des bassins de sel blanc à perte de vue, des monticules brillants, des sauniers au travail. Au bout, un fort de pierre blanche aux murs épais, des tours carrées, l’insigne géométrique des Veilleurs peint sur la porte.' },
    { qui: 'Lysa', texte: 'D’après le registre du bassin, toutes les archives de la côte sont centralisées ici.', cote: 'droite' },
    { qui: K, texte: 'On entre comment ?' },
    { qui: 'Brann', texte: 'Pas par la grande porte.', cote: 'droite' },
    { qui: K, texte: 'Vous connaissez les codes, non ? Vous étiez des leurs.' },
    { qui: 'Brann', texte: 'Justement. La grande porte, on y consigne tous les passages. Mon nom y est connu. Et je ne veux pas le lire sur un registre de plus.', cote: 'droite' },
    { qui: NA, texte: 'Il montre un canal d’évacuation d’eau salée, au pied du mur.' },
    { qui: 'Brann', texte: 'Le canal des sauniers. On s’en servait pour sortir boire en ville, quand j’avais vingt ans.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Vous ?', cote: 'droite' },
    { qui: 'Brann', texte: 'J’ai eu vingt ans.', cote: 'droite' }
  ],
  'c10_saline:apres': [
    { qui: NA, texte: 'Ils avancent dans l’eau salée jusqu’à la taille. Nima flotte au-dessus, la tête penchée.' },
    { qui: NI, texte: 'Les murs, ici, ils écoutent. Il y a beaucoup de noms dedans.', cote: 'droite' },
    { qui: NA, texte: 'Ils sortent du canal dans une cour intérieure, puis se glissent dans un grand hall. Sur le mur du fond, gravé en lettres d’or : « NOUS VEILLONS POUR QUE NUL NE SOIT PERDU. »' },
    { qui: K, texte: 'Vous l’avez prêté, ce serment ?' },
    { qui: 'Brann', texte: 'Mot pour mot.', cote: 'droite' },
    { qui: NA, texte: 'Il regarde les noms de ses six compagnons, qui ne sont nulle part ici.' },
    { qui: 'Brann', texte: 'Ils ont gardé les mots. Ils ont effacé les gens.', cote: 'droite' }
  ],
  'c10_archives:avant': [
    { qui: NA, texte: 'Une salle immense, des étagères jusqu’au plafond, des échelles sur rails, l’odeur du papier et du sel. Lysa est dans son élément.' },
    { qui: 'Lysa', texte: 'Registres des passages, rapports d’anomalies… Ces pages ont été remplacées. Le papier est plus récent que la reliure.', cote: 'droite' }
  ],
  'c10_archives:apres': [
    { qui: 'Lysa', texte: '« Rapport sur les Reliques sonores ». Il date de quatre-vingts ans. Ils savaient pour ta cloche bien avant qu’elle te choisisse.', cote: 'droite' },
    { qui: 'Lysa', texte: '« Enfants présentant une perception de la Mer Inversée. Recensement et transfert. »', cote: 'droite' },
    { qui: NA, texte: 'Kaïren cherche fiévreusement dans les registres de transfert. L’année. Le mois. Les noms défilent. Il s’arrête. Sa main tremble. Une ligne manuscrite : « SOL, Elya. 22 ans. Brèche-Lune. »' },
    { qui: K, texte: 'Elle est là.' },
    { qui: NA, texte: 'La ligne renvoie à une chemise de cuir, scellée d’un cachet de cire noire. Lysa l’ouvre délicatement avec son couteau, sans briser le sceau. Une seule feuille lisible.' },
    { qui: 'Lysa', texte: '« Transfert vers zone de Seuil classée. Motif : non communiqué. Dossier scellé sur ordre supérieur. » Il y a six ans.', cote: 'droite' },
    { qui: K, texte: 'Transfert. Pas disparue. Pas noyée. Transférée.' },
    { qui: 'Brann', texte: 'Il n’y a pas de certificat de décès.', cote: 'droite' },
    { qui: K, texte: 'Ils m’ont laissé croire que la mer l’avait prise. Pendant six ans. Ils savaient où elle allait.' },
    { qui: 'Brann', texte: 'Ils savaient où elle était envoyée. Ce n’est pas pareil. Ne conclus pas plus que ce qui est écrit.', cote: 'droite' },
    { qui: NA, texte: 'Les autres pages sont noircies à l’encre, ligne par ligne. Nima pose la main dessus.' },
    { qui: NI, texte: 'Il y avait beaucoup de choses écrites. Elles ont eu peur.', cote: 'droite' },
    { qui: 'Ilse', texte: 'Il en manque la moitié. Je peux vous dire laquelle.', cote: 'droite' },
    { qui: NA, texte: 'Ilse, lunettes de lecture, manches tachées d’encre, se tient au bout du rayon, une lampe à la main. Brann se place devant les autres, l’ancre à portée.' },
    { qui: 'Ilse', texte: 'Pas besoin de ça. Si j’avais voulu vous dénoncer, j’aurais crié il y a dix minutes.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Pourquoi vous ne l’avez pas fait ?', cote: 'droite' },
    { qui: 'Ilse', texte: 'Parce que tous les mois, on me demande de noircir des pages. Et tous les mois, je les recopie avant. Je ne veux pas renverser l’ordre. Je veux juste qu’on arrête d’effacer des gens.', cote: 'droite' },
    { qui: 'Ilse', texte: 'Le dossier Sol était l’un des premiers. Je n’en ai sauvé qu’une partie : les coordonnées de la zone. Pas la raison du transfert.', cote: 'droite' },
    { qui: K, texte: 'Donnez-les-moi.' },
    { qui: 'Ilse', texte: 'Je vous en donne une copie. L’original reste ici. Si quelqu’un détruit tout, il faut qu’il reste une trace.', cote: 'droite' },
    { qui: 'Ilse', texte: 'Vous êtes le lieutenant Olt. Votre dossier est trois rayons plus loin. Vous voulez le voir ?', cote: 'droite' },
    { qui: 'Brann', texte: 'Pas aujourd’hui.', cote: 'droite' }
  ],
  'c10_alarme:avant': [
    { qui: NA, texte: 'Une porte s’ouvre. La commandante Héral entre avec deux gardes. Elle voit le groupe, le carnet, le sceau ouvert.' },
    { qui: 'Héral', texte: 'Intrusion dans les archives scellées. Sonnez l’alarme.', cote: 'droite' },
    { qui: 'Ilse', texte: 'Ils m’ont surprise, commandante !', cote: 'droite' },
    { qui: 'Brann', texte: 'Partez. Par le canal.', cote: 'droite' },
    { qui: NA, texte: 'Il lance son ancre dans l’encadrement de la porte. Le Poids : l’ancre devient si lourde que la porte se bloque. Les gardes poussent en vain.' },
    { qui: 'Héral', texte: 'Olt ! Tu viens de signer ta condamnation.', cote: 'droite' },
    { qui: 'Brann', texte: 'Je l’ai signée il y a sept ans.', cote: 'droite' },
    { qui: NA, texte: 'Lysa court, le carnet serré contre elle. D’autres Veilleurs arrivent par une galerie. Kaïren porte la main à sa sacoche, puis la retire.' },
    { qui: NI, texte: 'Tu ne la fais pas sonner ?', cote: 'droite' },
    { qui: K, texte: 'Ce sont des gardes, pas des monstres. Et je ne veux pas oublier ce que je viens de lire.' }
  ],
  'c10_alarme:apres': [
    { qui: NA, texte: 'Il renverse un chariot de registres dans la galerie, sans en déchirer un seul, et bloque le passage. Ils plongent dans le canal. Brann relâche son ancre et les rejoint.' },
    { qui: NA, texte: 'Ils sortent dans une petite cour de sel, à l’extérieur des murs. Un homme est assis sur un muret, comme s’il les attendait. Cheveux longs blancs, yeux dorés, armure cérémonielle noire et bleu nuit aux lignes d’or vieilli. Il ne porte pas d’arme.' },
    { qui: 'Avarn', texte: 'Le canal des sauniers. Olt, tu as toujours eu le goût des sorties discrètes.', cote: 'droite' },
    { qui: 'Brann', texte: 'Premier Veilleur.', cote: 'droite' },
    { qui: 'Avarn', texte: 'Kaïren Sol. J’ai lu tous les rapports sur toi. Le Collecteur, le phare, Pierre-Basse, le marché. Tu as sauvé beaucoup de gens. Et tu as fait sonner une Relique que personne ne comprend.', cote: 'droite' },
    { qui: K, texte: 'Vous êtes venu la reprendre ?' },
    { qui: 'Avarn', texte: 'Si je voulais la prendre, nous n’aurions pas cette conversation.', cote: 'droite' },
    { qui: NA, texte: 'Il s’approche, lentement. Nima recule derrière Kaïren. Avarn ne semble pas la voir. Ou fait semblant.' },
    { qui: 'Avarn', texte: 'Cette cloche peut réveiller quelque chose que mon ordre contient depuis des générations. Je te propose de la comprendre. Avec moi. Sous ma supervision.', cote: 'droite' },
    { qui: K, texte: 'Votre ordre a scellé le dossier de ma sœur.' },
    { qui: 'Avarn', texte: 'Oui.', cote: 'droite' },
    { qui: K, texte: 'Pourquoi ?' },
    { qui: 'Avarn', texte: 'Parce qu’elle cherchait la même chose que toi. Et qu’elle l’a trouvée.', cote: 'droite' },
    { qui: 'Avarn', texte: 'Pars. Je ne retiens pas ceux qui ne comprennent pas encore. Tu reviendras quand tu auras vu ce que j’ai vu.', cote: 'droite' },
    { qui: K, texte: 'Vous ne savez rien de ce que je cherche.' },
    { qui: 'Avarn', texte: 'Tu cherches une personne. Moi, j’essaie d’empêcher un monde de disparaître.', cote: 'droite' }
  ],
  /* ---------- Chapitre 11 « La Marée noire » (S1E11) : répliques du script dialogué mot pour mot ; didascalies condensées.
     Propositions à valider côté vidéo : baie de Corne-Rouge, Tobb, cornes de brume, flash « K. et E. ». ---------- */
  'c11_baie:avant': [
    { qui: NA, texte: 'Avarn a parlé. Maintenant, la mer répond.' },
    { qui: NA, texte: 'En haut d’une falaise. En bas, une grande baie fermée par des récifs, deux tours de garde à l’entrée. Un convoi de huit bateaux sort lentement du port. Le ciel s’assombrit d’un coup, sans nuages.' },
    { qui: NA, texte: 'Dans la baie, des nappes d’eau noire glissent à contre-courant, comme de l’huile vivante, et encerclent le convoi.' },
    { qui: 'Lysa', texte: 'Les courants sont inversés. L’eau noire va vers le large alors que la marée monte.', cote: 'droite' },
    { qui: NA, texte: 'Sous les coques, dans l’eau noire, des silhouettes pâles : des Noyés, des dizaines, qui regardent vers le haut.' },
    { qui: NI, texte: 'Ils sont attirés. Quelque chose les appelle.', cote: 'droite' },
    { qui: NA, texte: 'Plus loin, un mince filet d’eau se détache de la mer et monte vers le ciel, à l’envers, comme une pluie qui remonte.' },
    { qui: K, texte: 'C’est le ciel qui tombe dans la mer, ou l’inverse ?' },
    { qui: 'Brann', texte: 'C’est un Seuil qu’on force.', cote: 'droite' }
  ],
  'c11_baie:apres': [
    { qui: NA, texte: 'Le groupe dévale jusqu’au port. Un cordon de Veilleurs bloque les quais. À leur tête, la commandante Héral, la même qu’à Salvaire.' },
    { qui: 'Héral', texte: 'Olt. Et le porteur de la cloche. Quelle surprise.', cote: 'droite' },
    { qui: K, texte: 'Il y a des familles sur ces bateaux ! Faites-les rentrer !' },
    { qui: 'Héral', texte: 'C’est une opération de confinement. Un Seuil s’ouvre sous la baie. Si nous ne le refermons pas maintenant, il avalera toute la côte.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Et le convoi ?', cote: 'droite' },
    { qui: 'Héral', texte: 'Sacrifier quelques navires pour éviter l’ouverture d’un Seuil plus vaste, c’est le calcul que fait tout commandant. Restez à distance. C’est un ordre.', cote: 'droite' },
    { qui: NA, texte: 'Sur le quai, des femmes et des enfants appellent les bateaux. Un vieux pêcheur, Tobb, se bat contre deux Veilleurs pour atteindre sa barque.' },
    { qui: 'Tobb', texte: 'Mon fils est sur le Goujon ! Laissez-moi passer !', cote: 'droite' },
    { qui: NA, texte: 'Il voit Brann. Il s’arrête net. La haine sur son visage.' },
    { qui: 'Tobb', texte: 'Toi. Encore toi. Tu viens nous dire qu’il faut laisser nos gens de l’autre côté ?', cote: 'droite' },
    { qui: NA, texte: 'Brann encaisse sans répondre. Il s’écarte, regarde la baie à la longue-vue de Lysa. Sur les récifs, des pieux de bronze gravés, plantés dans la roche. Ils luisent faiblement.' },
    { qui: 'Brann', texte: 'Des balises de confinement. Je ne pensais pas en revoir.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Elles servent à quoi ?', cote: 'droite' },
    { qui: 'Brann', texte: 'À forcer un Seuil à se refermer. Elles créent un appel. Tout ce qui est de l’autre côté est aspiré vers elles, puis on ferme.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Et tout ce qui est entre les balises et le Seuil…', cote: 'droite' },
    { qui: 'Brann', texte: 'Est aspiré aussi. Les Noyés montent vers les balises. Et les bateaux sont exactement sur leur chemin.', cote: 'droite' },
    { qui: K, texte: 'Alors on arrache les balises.' },
    { qui: 'Brann', texte: 'Si on les arrache toutes d’un coup, le Seuil s’ouvre en grand. Héral n’a pas tort sur tout.', cote: 'droite' },
    { qui: 'Lysa', texte: 'On ne les arrache pas. On détourne ce qu’elles attirent.', cote: 'droite' }
  ],
  'c11_recifs:avant': [
    { qui: NA, texte: 'Derrière les entrepôts, Lysa étale son croquis sur un tonneau. Kaïren a ramené Tobb et quatre pêcheurs.' },
    { qui: 'Lysa', texte: 'Le courant noir tourne autour des récifs dans ce sens. Si on tend des voiles entre ces deux rochers, on crée un contre-courant. On ne sauve pas tous les bateaux au même endroit : on les répartit. Trois sortent par la passe nord, trois par le sud, deux restent collés à la jetée.', cote: 'droite' },
    { qui: 'Tobb', texte: 'Tu n’as jamais tenu une barre de ta vie, gamine.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Non. Mais j’ai cartographié cette baie l’an dernier. Le récif du Chien est à deux mètres sous la surface à marée haute. Vous passez dessus en ce moment.', cote: 'droite' },
    { qui: NA, texte: 'Tobb la regarde. Il hoche la tête.' },
    { qui: K, texte: 'On ne peut pas aller à tous les bateaux. Il faut qu’ils bougent ensemble, au bon moment. Vous avez des cornes de brume ?' },
    { qui: 'Tobb', texte: 'Tout le monde en a.', cote: 'droite' },
    { qui: K, texte: 'Un coup : nord. Deux coups : sud. Trois coups : vous restez. Je donne le signal depuis la tour.' },
    { qui: NA, texte: 'Avant de partir, Brann s’arrête devant Tobb.' },
    { qui: 'Brann', texte: 'Il y a sept ans, je t’ai empêché d’aller chercher ton frère. Je suivais un ordre. J’avais peut-être raison, peut-être tort. Je suis désolé de ce que ça t’a coûté.', cote: 'droite' },
    { qui: NA, texte: 'Tobb ne répond pas.' },
    { qui: 'Brann', texte: 'Je ne te demande pas de me pardonner. Je te demande de tenir ta barre.', cote: 'droite' }
  ],
  'c11_recifs:apres': [
    { qui: NA, texte: 'Lysa et deux pêcheurs tendent une voile entre deux rochers. Le courant noir se plie, tourne.' }
  ],
  'c11_balises:avant': [
    { qui: NA, texte: 'Brann part vers les récifs. Sur la roche, à intervalles réguliers, les pieux de bronze gravés bourdonnent.' },
    { qui: NA, texte: 'Brann, sur le récif, plante son ancre près d\'une balise. Le Poids : il l\'enfonce dans la roche et l\'étouffe, sans l\'arracher.' }
  ],
  'c11_balises:apres': [
    { qui: NA, texte: 'Le bourdonnement baisse d\'un cran.' }
  ],
  'c11_tour:avant': [
    { qui: NA, texte: 'Kaïren grimpe la tour de garde. D’en haut, il verra la baie comme une carte vivante.' }
  ],
  'c11_tour:apres': [
    { qui: K, texte: 'Un coup, Goujon ! Nord !' },
    { qui: NA, texte: 'Le Goujon vire au nord. Une épave flottante, détachée par le courant, fonce vers le caboteur des familles. Kaïren sort la cloche. Un seul coup court. Une impulsion cyan, fine comme une lame, dévie l’épave. Un deuxième débris. Un troisième.' },
    { qui: NA, texte: 'Kaïren chancelle. Il porte la main à sa tempe. Flash très court : le dessin d’enfant « K. et E. » sur le mur de sa chambre, qui pâlit.' },
    { qui: NI, texte: 'Kaïren. Ta limite.', cote: 'droite' },
    { qui: NA, texte: 'Il voit un quatrième débris. Il lève la cloche. Il hésite. Il la baisse.' },
    { qui: K, texte: 'Trois coups ! Tout le monde reste sur place !' },
    { qui: NA, texte: 'Il souffle trois fois dans la corne. Les bateaux s’immobilisent. Le débris passe entre eux, sans toucher personne.' },
    { qui: K, texte: 'Je ne l’ai pas frappée. J’ai dit aux autres d’attendre.' },
    { qui: NI, texte: 'C’est mieux. C’est beaucoup mieux.', cote: 'droite' },
    { qui: NA, texte: 'Un à un, les bateaux sortent de la baie par les deux passes. Brann étouffe la dernière balise. L’eau noire se dissout, le ciel s’éclaircit. Les Noyés redescendent dans le noir, calmés.' },
    { qui: 'Lysa', texte: 'Brann. Ces balises n’étaient pas réglées pour fermer le Seuil.', cote: 'droite' },
    { qui: 'Brann', texte: 'Explique.', cote: 'droite' },
    { qui: 'Lysa', texte: 'Elles amplifiaient l’anomalie. Elles l’ont rendue plus grosse, plus visible, plus bruyante. Comme un phare.', cote: 'droite' },
    { qui: 'Brann', texte: 'Un phare pour qui ?', cote: 'droite' },
    { qui: 'Lysa', texte: 'Pour une cloche.', cote: 'droite' },
    { qui: NA, texte: 'Les familles débarquent. Tobb serre son fils dans ses bras. Il croise le regard de Brann. Un temps. Il hoche la tête, une fois. Ce n’est pas un pardon. C’est autre chose.' },
    { qui: 'Héral', texte: 'Vous avez désobéi à un ordre direct.', cote: 'droite' },
    { qui: K, texte: 'Et personne n’est mort. Vous allez l’écrire dans votre rapport ?' },
    { qui: 'Héral', texte: 'L’ordre ne venait pas de Salvaire. Ni de moi. Il est arrivé signé d’un sceau que je n’avais jamais vu.', cote: 'droite' },
    { qui: 'Brann', texte: 'C’était un test. Ils voulaient voir si la cloche viendrait. Maintenant, ils savent qu’elle vient.', cote: 'droite' },
    { qui: NA, texte: 'La nuit, sur le récif, Lysa ramasse un fragment de balise. Sur la face interne, des chiffres gravés : les mêmes coordonnées que la page recopiée chez Ilse. Celles du dossier d’Elya.' },
    { qui: NA, texte: 'Kaïren approche la cloche. Les lignes cyan apparaissent. Un point s’allume, puis une ligne qui ne va pas vers l’horizon, mais vers le bas, sous la surface : un passage vers la Mer Inversée.' },
    { qui: K, texte: 'C’est là qu’ils l’ont emmenée.' }
  ],
  /* ---------- Chapitre 12 « La Route d'Elya » (S1E12) : répliques du script dialogué mot pour mot ; didascalies condensées.
     Le mot ancien de Nima s'affiche en glyphes illisibles (script). Propositions à valider côté vidéo : Pointe-aux-Marées, La Tenace, la bille de Tilo. ---------- */
  'c12_chaussee:avant': [
    { qui: NA, texte: 'Six ans d’absence. Douze étapes. Et maintenant, une porte.' },
    { qui: NA, texte: 'Un rocher isolé, relié à la côte par une chaussée que la marée recouvre. Au sommet, une coupole de cuivre vert. Le groupe traverse à marée basse.' }
  ],
  'c12_chaussee:apres': [
    { qui: 'Lysa', texte: 'Les coordonnées du dossier d’Elya, celles de la balise… C’est ici. Exactement ici.', cote: 'droite' },
    { qui: K, texte: 'On voit Brèche-Lune d’ici. Elle était à une heure de la maison. Pendant six ans.' }
  ],
  'c12_observatoire:avant': [
    { qui: NA, texte: 'Une salle ronde sous la coupole. Des lunettes astronomiques, des sextants, des cartes de marée sur les murs. Et partout, mêlés aux instruments, les symboles géométriques des Veilleurs. Au sol, une grande rosace de bronze, avec au centre une ouverture ronde sur l’eau, loin en dessous.' }
  ],
  'c12_observatoire:apres': [
    { qui: 'Lysa', texte: 'Ils ne regardaient pas les étoiles. « Passage du 3 mars, marée de vive-eau, ouverture quatre minutes. » Ils notaient les passages vers la Mer Inversée. Comme des horaires de bateaux.', cote: 'droite' },
    { qui: 'Brann', texte: 'Les équipes de Seuil. On en parlait à voix basse, à la caserne. Des Veilleurs triés sur le volet, qui partaient en mission et dont on ne parlait plus. Ce passage leur était réservé.', cote: 'droite' },
    { qui: K, texte: 'Et Elya y a été « transférée ».' },
    { qui: NA, texte: 'Par la fenêtre, Nima aperçoit deux silhouettes en manteau bleu nuit sur la côte, avec une longue-vue. Des observateurs des Veilleurs.' },
    { qui: NI, texte: 'On nous regarde.', cote: 'droite' },
    { qui: 'Brann', texte: 'Qu’ils regardent.', cote: 'droite' },
    { qui: NA, texte: 'Plus tard. Lysa a étalé toutes les cartes de la saison sur la rosace : l’atlas de Corvel, la carte du Courtier, ses propres relevés. Elle les fait tourner.' },
    { qui: 'Lysa', texte: 'La rosace est une table de calcul. Il faut aligner trois choses : la marée réelle, son reflet dans la Mer Inversée et une note.', cote: 'droite' },
    { qui: K, texte: 'Une note. La cloche.' },
    { qui: 'Lysa', texte: 'Une note stable. Pas un coup. Pas une onde de choc. Une vibration tenue, le temps qu’on aligne le reste.', cote: 'droite' },
    { qui: 'Brann', texte: 'Tenir combien de temps ?', cote: 'droite' },
    { qui: 'Lysa', texte: 'Quatre minutes, d’après eux. Mais ils étaient six à se relayer.', cote: 'droite' }
  ],
  'c12_rosace:avant': [
    { qui: NA, texte: 'Kaïren sort la cloche. Il la pose au centre de la rosace et l’effleure. Une note douce et continue s’installe. Brann pose son ancre sur un côté de la rosace. Le Poids : la structure cesse de trembler.' },
    { qui: 'Lysa', texte: 'Kaïren, tu n’as pas à la tenir seul. Dès que l’alignement est fait, la rosace prend le relais.', cote: 'droite' },
    { qui: K, texte: 'Tu as calculé ça, ou tu le découvres ?' },
    { qui: 'Lysa', texte: 'Les deux.', cote: 'droite' }
  ],
  'c12_rosace:apres': [
    { qui: NA, texte: 'Les anneaux s’alignent un à un. Sur le bord de la rosace, une inscription s’illumine en cyan, dans une écriture qu’aucun d’eux ne connaît. Nima s’approche. Son visage change.' },
    { qui: NI, texte: 'Je connais ces signes.', cote: 'droite' },
    { qui: NI, texte: '◈⋔◇⟁', cote: 'droite' },
    { qui: NA, texte: 'Nima s’interrompt net. Elle met les mains sur sa bouche, terrifiée.' },
    { qui: K, texte: 'Nima ? Qu’est-ce que ça veut dire ?' },
    { qui: NI, texte: 'Je ne sais pas. Je ne veux pas savoir. Ne me demande pas de lire la suite.', cote: 'droite' },
    { qui: 'Lysa', texte: 'On ne te le demandera pas.', cote: 'droite' },
    { qui: NA, texte: 'Lysa, qui ne peut ni voir ni entendre Nima ici, a quand même répondu au bon endroit. Kaïren la regarde, surpris. Elle hausse les épaules.' },
    { qui: 'Lysa', texte: 'Ton visage parle pour vous deux.', cote: 'droite' },
    { qui: NA, texte: 'Le dernier anneau s’aligne. Une fenêtre s’ouvre dans le sol : une mer au-dessus d’un ciel, des îles qui flottent à l’envers, des épaves suspendues. Sur un quai suspendu qui ne mène nulle part, une jeune femme marche. Elle a 22 ans. Exactement l’âge qu’elle avait.' },
    { qui: K, texte: 'Elya.' },
    { qui: K, texte: 'Elya ! C’est moi ! C’est Kaïren !' },
    { qui: NA, texte: 'Elle ne l’entend pas. Elle s’arrête pourtant, tourne la tête, regarde dans leur direction sans les voir. Elle porte la main à sa poitrine, comme pour se présenter. Sa bouche forme une syllabe, puis s’arrête.' },
    { qui: NI, texte: 'Elle essaie de dire son nom. Elle n’y arrive pas.', cote: 'droite' },
    { qui: K, texte: 'Elle a oublié son nom ?' },
    { qui: NA, texte: 'Il cherche dans sa propre mémoire la voix de sa sœur pour lui souffler son nom. Il n’a plus cette voix non plus. La fenêtre commence à rétrécir.' },
    { qui: 'Lysa', texte: 'La marée redescend ! On perd l’alignement !', cote: 'droite' },
    { qui: NA, texte: 'Kaïren recule pour prendre son élan. Brann l’attrape par le bras, sans Poids, juste avec sa force.' },
    { qui: K, texte: 'Lâchez-moi ! Elle est là ! Elle est juste là !' },
    { qui: 'Brann', texte: 'Et de l’autre côté, tu feras quoi ? Tu ne sais pas où tu atterris. Tu ne sais pas comment revenir. La fenêtre se ferme dans trente secondes.', cote: 'droite' },
    { qui: K, texte: 'Je m’en fiche !' },
    { qui: 'Brann', texte: 'J’ai fermé une porte sur six personnes. Je ne te regarderai pas passer de l’autre côté d’une porte qui se ferme. Une traversée sans retour ne sauvera personne. Ni elle, ni toi.', cote: 'droite' },
    { qui: NI, texte: 'Le Gardien te l’a dit. Les routes ne s’ouvrent pas à ceux qui veulent posséder les morts. Elle n’est peut-être pas morte. Mais elle n’est pas à toi.', cote: 'droite' },
    { qui: NA, texte: 'Kaïren cesse de se débattre. Elya s’est détournée. Elle s’éloigne sur son quai suspendu. La fenêtre se referme. Silence.' },
    { qui: K, texte: 'On prépare le voyage. Le vrai. Avec un retour.' },
    { qui: NA, texte: 'La cloche pulse seule. Les lignes cyan débordent les murs : sous la surface, plusieurs points s’allument dans la Mer Inversée. Une route.' },
    { qui: 'Lysa', texte: 'Ce n’est plus une direction. C’est un itinéraire.', cote: 'droite' },
    { qui: NA, texte: 'Quelques jours plus tard, à l’aube, au port de Brèche-Lune. Amarré au bout du quai, un vieux cotre repeint : La Tenace.' },
    { qui: 'Mère Orla', texte: 'Elle est plus vieille que toi, mais elle flotte mieux que ta Rouille. Ramène-la entière.', cote: 'droite' },
    { qui: K, texte: 'Et mes trois pièces ?' },
    { qui: 'Mère Orla', texte: 'Ramène ta sœur. On sera quittes.', cote: 'droite' },
    { qui: NA, texte: 'Tilo arrive en courant. Kaïren s’accroupit et lui rend la bille de verre bleue.' },
    { qui: K, texte: 'Garde-la pour moi. Je reviendrai la chercher. C’est une promesse.' },
    { qui: 'Tilo', texte: 'Tu tiens mal tes promesses, tu l’as dit.', cote: 'droite' },
    { qui: K, texte: 'Celle-là, je la tiendrai.' },
    { qui: NA, texte: 'Pour la première fois, il ne saute pas. Il attend.' },
    { qui: K, texte: 'C’est vous qui dites quand on part.' },
    { qui: 'Lysa', texte: 'Marée haute dans dix minutes. Ce sera le bon moment.', cote: 'droite' },
    { qui: 'Brann', texte: 'Dix minutes.', cote: 'droite' },
    { qui: NA, texte: 'Sur le rempart, Dargan regarde le cotre à la longue-vue. Il la baisse. Il ne donne aucun ordre. Sur la falaise, Avarn regarde le port, une rangée de Veilleurs derrière lui.' },
    { qui: 'Avarn', texte: 'Laissez-les partir. La mer nous les ramènera.', cote: 'droite' },
    { qui: NA, texte: 'La Tenace sort du port, voiles gonflées. Sur le pont, la cloche pulse. Pour la première fois, les lignes cyan forment des mots :' },
    { qui: NA, texte: '« LA PREMIÈRE MER FUT CRÉÉE POUR CACHER LA SECONDE. »' },
    { qui: NA, texte: 'Fin de la saison 1.' }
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
const PORTRAIT = { 'Mère Orla': 'orla', 'Tilo': 'tilo', [DA]: 'dargan', 'Elya': 'elya', 'Souvenir d\'Elya': 'elya', [K]: 'kairen', [NI]: 'nima',
  'Lysa': 'lysa', 'Brann': 'brann', 'Avarn': 'avarn', 'Le Courtier': 'courtier', 'Ilse': 'ilse', 'Héral': 'heral', 'Tobb': 'tobb', 'Aube': 'aube',
  'Kessel': 'kessel', 'Le Gardien': 'gardien', 'Fennick': 'fennick', 'Mère Hanne': 'hanne', 'Mila': 'mila', 'Doran': 'doran', 'Ysa': 'ysa',
  'La Berceuse': 'berceuse', 'Veilleur': 'veilleur' };
for (const cle in COA.SCENES) for (const L of COA.SCENES[cle]) {
  const p = PORTRAIT[L.qui]; if (p && COA.PORTRAITS && COA.PORTRAITS[p] && !L.image) L.image = COA.PORTRAITS[p];
}
})();

COA.PISTES = {
};
COA.R_PISTES = { VOLUME: 0.6, FONDU: 0.8 };   // volume des fichiers (ordinateur), durée du fondu (s)
