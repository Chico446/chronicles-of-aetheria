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
   raccourcies pour le jeu. Les lignes marquées « (jeu) » n'existent pas dans le script : à valider. */
(function () {
const K = 'Kaïren', NI = 'Nima', DA = 'Dargan', NA = 'Narrateur';
COA.SCENES = {
  'intro': [
    { qui: NA, texte: 'Depuis la nuit des temps, deux mers se partagent Néréide.' },
    { qui: NA, texte: 'La Mer Vivante, que l\'on navigue. Et la Mer Inversée, que personne ne voit.' },
    { qui: NA, texte: 'La mer garde les secrets des vivants. Les profondeurs gardent les secrets des morts.' },
    { qui: 'Mère Orla', texte: 'Kaïren Sol ! Tu me dois encore trois pièces pour la lanterne de la semaine dernière.', cote: 'droite' },
    { qui: K, texte: 'Et tu les auras, Mère Orla ! Avec les intérêts. En trésor.' },
    { qui: 'Mère Orla', texte: 'Les trésors, ça n\'existe pas, mon garçon. Il n\'y a que de la rouille et des noyés.', cote: 'droite' },
    { qui: K, texte: 'Alors je te rapporterai de la rouille de qualité.' },
    { qui: 'Un marin', texte: 'Tu vas plonger sur l\'épave du cap ? Personne n\'y va. On dit que l\'eau y est trop calme.', cote: 'droite' },
    { qui: K, texte: 'L\'eau calme, c\'est mon genre d\'eau.' },
    { qui: 'Tilo', texte: 'Kaïren ! Tu me ramènes un trésor, à moi aussi ?', cote: 'droite' },
    { qui: K, texte: 'Le plus gros. Promis.' }
  ],
  'c1_quai:apres': [
    { qui: K, texte: 'Six ans, Elya. Toujours rien.' },
    { qui: NA, texte: 'Au bout du quai, Kaïren plonge vers l\'épave. Dans une poche d\'air, sur un autel couvert de coquillages : une cloche noire, fissurée de lignes cyan.' },
    { qui: K, texte: '… Toi, en revanche, tu vaux sûrement plus que trois pièces.' },
    { qui: NI, texte: 'Tu es vivant ?', cote: 'droite' },
    { qui: K, texte: 'Qu\'est-ce que… Oui ! Enfin, je crois. Et toi ?' },
    { qui: NI, texte: 'Personne ne me voit, d\'habitude. Elle t\'a répondu. Elle ne répond jamais.', cote: 'droite' },
    { qui: NI, texte: 'Je crois que je vais plutôt te suivre.', cote: 'droite' },
    { qui: DA, texte: 'Kaïren Sol. Donne-moi ce que tu as remonté de l\'épave.', cote: 'droite' },
    { qui: K, texte: 'C\'est de la récupération. La loi du port dit que l\'épave est à celui qui plonge.' },
    { qui: DA, texte: 'Ce n\'est pas un trésor. C\'est une porte. Et tu viens de frapper dessus.', cote: 'droite' },
    { qui: NA, texte: 'La mer se retire d\'un coup, comme aspirée. Derrière les navires, une tour d\'épaves se dresse : le Collecteur.' },
    { qui: DA, texte: 'Évacuez le port ! Tout le monde vers la ville haute !', cote: 'droite' },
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
    { qui: NA, texte: 'Le noyau éclate en lumière. Des dizaines de petites âmes s\'échappent des épaves et montent vers le ciel. La mer revient, calmement.' },
    { qui: NI, texte: 'Kaïren… ça va ?', cote: 'droite' },
    { qui: K, texte: 'Je l\'ai entendue. Nima, c\'était elle. C\'était Elya. Elle m\'a parlé.' },
    { qui: NI, texte: 'Qu\'est-ce qu\'elle a dit ?', cote: 'droite' },
    { qui: K, texte: 'Elle a dit… Attends. Sa voix. Elle avait quelle voix ?' },
    { qui: K, texte: 'Je l\'entendais encore il y a une minute. Je l\'entendais depuis six ans…' },
    { qui: NI, texte: 'La cloche prend toujours quelque chose. Je suis désolée.', cote: 'droite' },
    { qui: NA, texte: 'La cloche vibre seule dans le sable. Ses ondes dessinent des côtes, des courants, des îles qu\'aucune carte ne montre. Au centre, un point qui pulse.' },
    { qui: NI, texte: 'Ce signe… je le connais. Je ne sais pas. Je ne sais plus.', cote: 'droite' },
    { qui: DA, texte: 'Le Port-Originel. La cloche t\'a choisi, gamin. Rends-moi cette cloche, et oublie tout ça.', cote: 'droite' },
    { qui: K, texte: 'Oublier, j\'ai déjà commencé. Sans vous demander votre avis.' },
    { qui: K, texte: 'Si ce port sait quelque chose sur ma sœur, j\'irai.' },
    { qui: 'Voix inconnue', texte: 'La cloche a choisi son héritier.', cote: 'droite' }
  ],
  // Souvenirs d'Elya (fragments de mémoire du niveau 1) : textes du projet vidéo (LIAISON 22/12), à garder tels quels.
  'souvenir:c1_quai-rune1': [
    { qui: 'Souvenir d\'Elya', texte: 'Elya recoud l\'accroc de ma veste, assise sur le ponton. « Encore un trésor ? Rapporte-moi plutôt ta peau en entier, Kaïren. »' }
  ],
  'souvenir:c1_quai-rune2': [
    { qui: 'Souvenir d\'Elya', texte: 'Au bout du ponton, Elya m\'apprend à retenir mon souffle. « Compte avec moi. Un… deux… La mer n\'aime pas ceux qui paniquent. »' }
  ]
};
// Portraits pixel art (src/art/portraits.js, d'après REF_VALIDEES) ajoutés aux répliques de chaque personnage
const PORTRAIT = { 'Mère Orla': 'orla', 'Tilo': 'tilo', [DA]: 'dargan', 'Elya': 'elya', 'Souvenir d\'Elya': 'elya' };
for (const cle in COA.SCENES) for (const L of COA.SCENES[cle]) {
  const p = PORTRAIT[L.qui]; if (p && COA.PORTRAITS && COA.PORTRAITS[p] && !L.image) L.image = COA.PORTRAITS[p];
}
})();

COA.PISTES = {
};
COA.R_PISTES = { VOLUME: 0.6, FONDU: 0.8 };   // volume des fichiers (ordinateur), durée du fondu (s)
