// Les nouvelles collections : elles jouent avec tous les nouveaux types de questions.
// Chaque liste contient bien plus que ce qu’une partie demande, et chaque tirage suit la graine du quiz :
// la même graine redonne la même partie, donc le même défi pour tout le monde.

/* ---- Vrai ou faux : [phrase, vrai (1) ou faux (0), explication] ---- */
const plusFacts = [
  // Vrai : l’espace
  [
    "Vénus met plus de temps à tourner sur elle-même qu’à faire le tour du Soleil.",
    1,
    "243 jours pour un tour sur elle-même, 225 jours pour un tour du Soleil.",
  ],
  ["Saturne est moins dense que l’eau.", 1, "Cette géante est faite surtout d’hydrogène et d’hélium."],
  [
    "Le Soleil contient plus de 99 % de la masse du système solaire.",
    1,
    "Toutes les planètes réunies ne pèsent presque rien à côté de lui.",
  ],
  ["Les traces de pas des astronautes sont toujours sur la Lune.", 1, "Il n’y a ni vent ni pluie pour les effacer."],
  ["La Lune s’éloigne un peu de nous chaque année.", 1, "D’environ 3,8 centimètres par an."],
  ["Mars est rouge à cause du fer rouillé de son sol.", 1, "Sa poussière est pleine d’oxydes de fer."],
  ["Il serait impossible de marcher sur Jupiter.", 1, "C’est une géante de gaz : elle n’a pas de sol."],
  ["Il fait plus chaud sur Vénus que sur Mercure.", 1, "Son épaisse atmosphère garde la chaleur : près de 460 °C."],
  ["Vu de l’espace, le Soleil est blanc.", 1, "C’est l’air de la Terre qui nous le montre jaune."],
  ["Une chienne est allée dans l’espace avant le premier être humain.", 1, "Laïka en 1957, Youri Gagarine en 1961."],
  // Vrai : la Terre
  ["L’Australie est plus large que la Lune.", 1, "Environ 4 000 km d’est en ouest, contre 3 474 km de diamètre."],
  [
    "La plus longue frontière terrestre de la France est avec le Brésil.",
    1,
    "Elle se trouve en Guyane et mesure environ 730 km.",
  ],
  [
    "Une île russe et une île américaine sont à moins de 5 km l’une de l’autre.",
    1,
    "La Grande et la Petite Diomède, dans le détroit de Béring.",
  ],
  ["L’Antarctique est un désert.", 1, "Un désert froid : il y tombe très peu de neige en un an."],
  ["Istanbul s’étend sur deux continents.", 1, "Le détroit du Bosphore y sépare l’Europe de l’Asie."],
  ["On flotte sans effort dans la mer Morte.", 1, "Le sel compte pour environ un tiers de son poids."],
  ["Le Sahara a déjà été vert, avec des lacs et des hippopotames.", 1, "C’était il y a environ 8 000 ans."],
  ["Rome est plus au nord que New York.", 1, "Rome est à 42 degrés de latitude, New York à moins de 41."],
  ["Paris est plus au nord que Montréal.", 1, "L’océan rend pourtant les hivers de Paris bien plus doux."],
  ["Le Portugal ne touche qu’un seul autre pays.", 1, "L’Espagne. Partout ailleurs, c’est l’océan."],
  ["Le Danube traverse ou longe dix pays.", 1, "De l’Allemagne à l’Ukraine, en passant par Vienne et Budapest."],
  ["Il y a plus de pyramides au Soudan qu’en Égypte.", 1, "Les rois de Koush en ont bâti environ deux cents."],
  [
    "Un gros nuage blanc peut peser plusieurs centaines de tonnes.",
    1,
    "Ses gouttes sont si fines que l’air les porte.",
  ],
  [
    "Un arc-en-ciel est en réalité un cercle entier.",
    1,
    "Le sol nous en cache le bas. En avion, on le voit parfois complet.",
  ],
  ["Un éclair est plus chaud que la surface du Soleil.", 1, "Près de 30 000 °C, contre environ 5 500 °C."],
  [
    "Il y a plus d’arbres sur la Terre que d’étoiles dans la Voie lactée.",
    1,
    "Environ 3 000 milliards d’arbres, contre 100 à 400 milliards d’étoiles.",
  ],
  // Vrai : les animaux et les plantes
  [
    "Les empreintes digitales du koala ressemblent beaucoup aux nôtres.",
    1,
    "Ses doigts aussi doivent bien s’accrocher aux branches.",
  ],
  ["Une pieuvre a trois cœurs.", 1, "Deux pour ses branchies, un pour le reste du corps."],
  ["Un flamant rose naît gris.", 1, "Sa couleur vient des algues et des crevettes qu’il mange."],
  [
    "Les requins existaient déjà avant les dinosaures.",
    1,
    "Ils nagent dans les mers depuis environ 400 millions d’années.",
  ],
  [
    "Le tyrannosaure est plus proche de nous dans le temps que du stégosaure.",
    1,
    "Environ 80 millions d’années les séparent, contre 66 entre le tyrannosaure et nous.",
  ],
  ["Le colibri sait voler en marche arrière.", 1, "C’est le seul oiseau qui le fait vraiment bien."],
  [
    "Un dauphin dort avec une moitié du cerveau à la fois.",
    1,
    "L’autre moitié veille et le fait remonter pour respirer.",
  ],
  [
    "La langue d’un caméléon peut être plus longue que son corps.",
    1,
    "Il la lance sur sa proie en une fraction de seconde.",
  ],
  ["Les crocodiles avalent des pierres.", 1, "Elles restent dans leur estomac. On les appelle des gastrolithes."],
  ["Il existe un poisson qui marche sur la vase.", 1, "Le périophtalme s’appuie sur ses nageoires."],
  ["Un cheval peut dormir debout.", 1, "Ses jambes se bloquent toutes seules. Il se couche pour dormir profondément."],
  ["Un chat ne sent pas le goût du sucre.", 1, "Il lui manque le détecteur du sucré sur la langue."],
  ["Sous ses poils, l’ours polaire a la peau noire.", 1, "Et ses poils sont transparents, pas vraiment blancs."],
  ["L’ornithorynque mâle a un aiguillon venimeux.", 1, "Il le porte sur la patte arrière."],
  ["Une étoile de mer n’a pas de cerveau.", 1, "Ses nerfs forment un anneau et courent le long de ses bras."],
  ["Les abeilles dansent pour dire où sont les fleurs.", 1, "Leur danse donne la direction et la distance."],
  ["La « corne » du narval est une dent.", 1, "Une seule dent, torsadée, qui peut dépasser deux mètres."],
  ["Seuls les moustiques femelles piquent.", 1, "Le sang les aide à fabriquer leurs œufs."],
  ["Un escargot a des milliers de dents.", 1, "Elles sont minuscules et couvrent sa langue, comme une râpe."],
  ["Un papillon goûte avec ses pattes.", 1, "Il lui suffit de se poser pour savoir si la plante est bonne."],
  ["Une grenouille boit par la peau.", 1, "L’eau entre par son ventre quand elle se pose au frais."],
  ["Le corail est un animal.", 1, "C’est une colonie de tout petits polypes."],
  [
    "L’hippopotame fabrique sa propre crème solaire.",
    1,
    "Un liquide rougeâtre qui protège sa peau du soleil et des microbes.",
  ],
  ["Le kiwi a les narines tout au bout du bec.", 1, "Cet oiseau de Nouvelle-Zélande cherche les vers à l’odeur."],
  ["Le bambou est une herbe géante.", 1, "Il est de la même famille que le blé et le gazon."],
  [
    "Pour un botaniste, la banane est une baie, mais pas la fraise.",
    1,
    "Les vrais fruits de la fraise sont les petits grains posés dessus.",
  ],
  ["La vanille vient d’une orchidée.", 1, "La gousse de vanille est le fruit de cette fleur."],
  ["Les cacahuètes mûrissent sous la terre.", 1, "Après la floraison, la plante enfonce ses gousses dans le sol."],
  ["Le thé vert et le thé noir viennent de la même plante.", 1, "Tout change dans la façon de préparer les feuilles."],
  [
    "L’ambre est de la résine d’arbre devenue fossile.",
    1,
    "Des insectes y sont restés pris il y a des millions d’années.",
  ],
  ["Le plus petit os du corps humain est dans l’oreille.", 1, "L’étrier mesure environ trois millimètres."],
  // Vrai : l’histoire, les arts, les mots
  ["La guerre de Cent Ans a duré plus de cent ans.", 1, "De 1337 à 1453, avec de longues trêves : 116 ans."],
  [
    "Dans le temps, Cléopâtre est plus proche de nous que de la grande pyramide.",
    1,
    "À sa naissance, la pyramide avait déjà environ 2 500 ans.",
  ],
  [
    "Il y a eu des épreuves de peinture et de musique aux Jeux olympiques.",
    1,
    "De 1912 à 1948, des artistes y ont gagné des médailles.",
  ],
  ["La licorne est l’animal national de l’Écosse.", 1, "Elle figure sur les armoiries du pays."],
  ["Louis XIV a été roi de France pendant plus de soixante-dix ans.", 1, "72 ans, de 1643 à 1715."],
  ["Léonard de Vinci est mort en France.", 1, "À Amboise, en 1519. Le roi François Ier l’avait invité."],
  ["La statue de la Liberté a été fabriquée à Paris.", 1, "Elle a traversé l’océan en pièces détachées."],
  ["La tour de Pise penchait déjà pendant sa construction.", 1, "Le sol trop mou s’est enfoncé d’un côté."],
  ["La tour Eiffel est un peu plus haute en été qu’en hiver.", 1, "La chaleur allonge le fer de quelques centimètres."],
  ["La Joconde n’a pas de sourcils visibles.", 1, "On ignore s’ils ont été peints, puis effacés par le temps."],
  [
    "Beethoven était presque sourd en composant sa Neuvième Symphonie.",
    1,
    "On raconte qu’à la première, il a fallu le tourner vers la salle pour qu’il voie les applaudissements.",
  ],
  ["Mozart composait déjà à cinq ans.", 1, "Son père notait ses premiers morceaux dans un cahier."],
  ["Un piano a plus de deux cents cordes.", 1, "Presque chaque note en a deux ou trois."],
  ["Le saxophone porte le nom de son inventeur.", 1, "Le Belge Adolphe Sax, qui l’a fait breveter en 1846."],
  ["La poubelle porte le nom d’un préfet.", 1, "Eugène Poubelle, qui l’a imposée aux Parisiens au XIXᵉ siècle."],
  [
    "Jules Verne a imaginé un voyage vers la Lune dès 1865.",
    1,
    "Dans « De la Terre à la Lune », plus de cent ans avant Apollo 11.",
  ],
  ["L’hymne national de l’Espagne n’a pas de paroles officielles.", 1, "On l’écoute ou on le fredonne."],
  ["Le mot « robot » vient du tchèque.", 1, "Il apparaît en 1920 dans une pièce de Karel Čapek."],
  ["Le mot « oiseau » contient cinq voyelles différentes.", 1, "O, I, E, A et U, avec une seule consonne : le S."],
  ["Septembre était le septième mois de l’année romaine.", 1, "L’année commençait alors en mars. Octobre, c’est huit."],
  [
    "Le troisième millénaire a commencé le 1er janvier 2001.",
    1,
    "Le tout premier avait commencé en l’an 1 : il n’y a pas eu d’an 0.",
  ],
  // Vrai : les nombres et la matière
  ["Un mètre cube d’eau pèse une tonne.", 1, "Mille litres, à un kilo chacun."],
  [
    "Un milliard de secondes, c’est plus de trente ans.",
    1,
    "Presque 32 ans. Un million de secondes ne dure que 11 jours et demi.",
  ],
  ["Un carré est aussi un rectangle.", 1, "Il a quatre angles droits : c’est un rectangle aux côtés égaux."],
  ["Il existe un nombre premier pair.", 1, "Un seul : 2."],
  [
    "Avec 23 personnes, deux anniversaires le même jour, c’est une chance sur deux.",
    1,
    "Et même un peu plus : à 23, on peut former 253 duos différents.",
  ],
  ["111 111 111 × 111 111 111 = 12 345 678 987 654 321.", 1, "Les chiffres montent jusqu’à 9, puis redescendent."],
  ["Il existe un métal qui fond dans la main.", 1, "Le gallium devient liquide vers 30 °C."],
  ["Le son va plus vite dans l’eau que dans l’air.", 1, "Plus de quatre fois plus vite."],
  [
    "Le diamant et le graphite des crayons sont faits des mêmes atomes.",
    1,
    "Du carbone, rangé de deux façons différentes.",
  ],
  // Faux : l’espace
  [
    "La face cachée de la Lune est toujours plongée dans le noir.",
    0,
    "Elle a ses jours et ses nuits. On ne la voit simplement jamais d’ici.",
  ],
  ["Une année-lumière mesure une durée.", 0, "C’est une distance : le chemin que fait la lumière en un an."],
  ["La Lune produit sa propre lumière.", 0, "Elle renvoie celle du Soleil."],
  [
    "Neil Armstrong a été le premier homme dans l’espace.",
    0,
    "C’est Youri Gagarine, en 1961. Armstrong a marché le premier sur la Lune.",
  ],
  [
    "Le plus grand volcan du système solaire est sur la Terre.",
    0,
    "C’est Olympus Mons, sur Mars : plus de 20 km de haut.",
  ],
  [
    "Pluton est toujours l’une des planètes du système solaire.",
    0,
    "Depuis 2006, elle est classée parmi les planètes naines.",
  ],
  [
    "En juillet, la Terre est au plus près du Soleil.",
    0,
    "Elle en est alors au plus loin. C’est son inclinaison qui fait les saisons.",
  ],
  // Faux : la Terre
  [
    "Le sommet de l’Everest est le point le plus loin du centre de la Terre.",
    0,
    "C’est le Chimborazo, en Équateur : la Terre est un peu renflée à l’équateur.",
  ],
  ["Le Nil coule du nord vers le sud.", 0, "Il coule vers le nord, jusqu’à la Méditerranée."],
  ["L’Islande est presque entièrement couverte de glace.", 0, "Les glaciers n’en couvrent qu’un dixième environ."],
  ["Le Japon est une seule grande île.", 0, "Il en compte des milliers, dont quatre grandes."],
  [
    "Le Groenland est plus grand que l’Afrique.",
    0,
    "L’Afrique est quatorze fois plus grande. Ce sont les cartes qui trompent.",
  ],
  ["On parle surtout espagnol au Brésil.", 0, "La langue officielle y est le portugais."],
  ["Toronto est la capitale du Canada.", 0, "C’est Ottawa."],
  ["Rio de Janeiro est la capitale du Brésil.", 0, "Brasília l’a remplacée en 1960."],
  ["Genève est la capitale de la Suisse.", 0, "Le gouvernement siège à Berne."],
  ["Les icebergs sont faits d’eau de mer gelée.", 0, "Ils se détachent des glaciers : c’est de l’eau douce."],
  ["La foudre ne tombe jamais deux fois au même endroit.", 0, "La tour Eiffel est touchée plusieurs fois par an."],
  ["Un flocon de neige a huit branches.", 0, "Il en a six, à cause de la forme des cristaux de glace."],
  [
    "Un lavabo se vide toujours dans l’autre sens au sud de l’équateur.",
    0,
    "La forme de la cuve compte bien plus que la rotation de la Terre.",
  ],
  // Faux : les animaux et les plantes
  [
    "Le rouge met les taureaux en colère.",
    0,
    "Ils voient mal cette couleur. C’est le mouvement de la cape qui les excite.",
  ],
  ["Un poisson rouge oublie tout au bout de trois secondes.", 0, "Il peut retenir quelque chose pendant des mois."],
  ["Quand elle a peur, l’autruche met la tête dans le sable.", 0, "Elle s’enfuit, et vite : jusqu’à 70 km/h."],
  ["Les chauves-souris sont aveugles.", 0, "Elles voient, et s’aident en plus de l’écho de leurs cris."],
  ["La bosse du chameau est remplie d’eau.", 0, "Elle contient de la graisse : c’est une réserve d’énergie."],
  ["Le dromadaire a deux bosses.", 0, "Il en a une. C’est le chameau de Bactriane qui en a deux."],
  [
    "La girafe a bien plus d’os dans le cou que nous.",
    0,
    "Elle a sept vertèbres, comme nous. Mais quelles vertèbres !",
  ],
  ["Les points d’une coccinelle donnent son âge.", 0, "Ils dépendent de son espèce : deux, sept, quatorze…"],
  ["Les loups hurlent à cause de la pleine lune.", 0, "Ils hurlent pour se parler, quelle que soit la lune."],
  [
    "Un hibou peut faire un tour complet avec la tête.",
    0,
    "Trois quarts de tour, et c’est déjà beaucoup : 270 degrés.",
  ],
  [
    "Les ours polaires chassent les manchots.",
    0,
    "Les ours vivent au nord, les manchots au sud : ils ne se croisent jamais.",
  ],
  ["Tous les cygnes sont blancs.", 0, "Le cygne noir vit en Australie."],
  ["Toucher un crapaud donne des verrues.", 0, "Les verrues viennent d’un virus humain."],
  [
    "Le caméléon peut imiter n’importe quel décor.",
    0,
    "Ses couleurs montrent surtout son humeur et s’il a chaud ou froid.",
  ],
  ["La baleine bleue se nourrit de gros poissons.", 0, "Elle avale des tonnes de krill, de toutes petites crevettes."],
  ["Une poule a besoin d’un coq pour pondre des œufs.", 0, "Il en faut un seulement pour avoir des poussins."],
  ["Le lièvre est le mâle du lapin.", 0, "Ce sont deux espèces. La femelle du lièvre est la hase."],
  ["Le hibou est le mâle de la chouette.", 0, "Ce sont deux oiseaux différents. Seul le hibou a des aigrettes."],
  ["La grenouille est la femelle du crapaud.", 0, "Il y a des grenouilles mâles et des crapauds femelles."],
  ["Un ver de terre coupé en deux donne deux vers.", 0, "Au mieux, le côté de la tête survit."],
  ["Le koala est un ours.", 0, "C’est un marsupial : son petit grandit dans une poche."],
  ["Le requin-baleine est une baleine.", 0, "C’est un requin, et le plus gros de tous les poissons."],
  ["Les hyènes sont de la famille des chiens.", 0, "Elles ont leur propre famille, plus proche de celle des chats."],
  ["Le cri du canard n’a pas d’écho.", 0, "Il en a un, comme tous les sons."],
  ["Tous les mille-pattes ont mille pattes.", 0, "Presque tous en ont beaucoup moins."],
  ["Les premiers humains ont connu les grands dinosaures.", 0, "Plus de soixante millions d’années les séparent."],
  ["L’ananas pousse en haut d’un arbre.", 0, "Il pousse près du sol, au milieu d’une touffe de feuilles."],
  ["Les champignons sont des plantes.", 0, "Ils forment un règne à part, plus proche des animaux."],
  ["Les plantes ne respirent que la nuit.", 0, "Elles respirent jour et nuit, comme nous."],
  // Faux : le corps
  ["Nous n’utilisons que 10 % de notre cerveau.", 0, "Nous l’utilisons tout entier, même en dormant."],
  ["Un adulte a plus d’os qu’un bébé.", 0, "Le bébé en a plus : beaucoup se soudent en grandissant."],
  ["Dans nos veines, le sang est bleu.", 0, "Il est rouge sombre. C’est la peau qui change la couleur."],
  ["Le cœur est tout à gauche de la poitrine.", 0, "Il est presque au centre. Seule sa pointe penche à gauche."],
  // Faux : l’histoire, les arts, les mots
  ["Napoléon était très petit pour son époque.", 0, "Avec environ 1,68 m, il était dans la moyenne."],
  [
    "Les Vikings portaient des casques à cornes.",
    0,
    "Les archéologues n’en ont trouvé aucun. L’image vient surtout de l’opéra.",
  ],
  ["Einstein était nul en maths à l’école.", 0, "Il y brillait déjà très jeune."],
  [
    "Magellan est rentré vivant du premier tour du monde.",
    0,
    "Il est mort aux Philippines en 1521. Elcano a fini le voyage.",
  ],
  ["Le continent américain porte le nom de Christophe Colomb.", 0, "Il porte celui d’Amerigo Vespucci."],
  [
    "Les Romains de l’Antiquité mangeaient des tomates.",
    0,
    "La tomate est arrivée d’Amérique bien plus tard, au XVIᵉ siècle.",
  ],
  ["Charlemagne a inventé l’école.", 0, "Il y avait déjà des écoles dans l’Antiquité. Lui en a fait ouvrir d’autres."],
  [
    "La Grande Muraille de Chine a été construite en un seul chantier.",
    0,
    "Plusieurs dynasties y ont travaillé, sur environ deux mille ans.",
  ],
  ["On ne trouve des pyramides anciennes qu’en Égypte.", 0, "Il y en a aussi au Soudan, au Mexique et au Guatemala."],
  ["Picasso était italien.", 0, "Il est né en Espagne, à Málaga."],
  ["Dans le roman, Frankenstein est le nom du monstre.", 0, "C’est le nom du savant qui le fabrique."],
  ["Le cor anglais est un cor de chasse venu d’Angleterre.", 0, "C’est un grand hautbois, et il n’est pas anglais."],
  ["Autrefois, les cordes de violon étaient en boyau de chat.", 0, "En boyau de mouton, malgré ce qu’on raconte."],
  ["Le basque vient du latin, comme le français.", 0, "On ne lui connaît aucune langue parente."],
  ["Le finnois et le suédois sont deux langues cousines.", 0, "Le finnois est parent de l’estonien, pas du suédois."],
  [
    "« Barbecue » vient de l’expression « de la barbe à la queue ».",
    0,
    "Il vient de « barbacoa », un mot des Caraïbes.",
  ],
  // Faux : les nombres et la matière
  [
    "Un kilo de plomb est plus lourd qu’un kilo de plumes.",
    0,
    "Un kilo, c’est un kilo. Les plumes prennent juste plus de place.",
  ],
  ["Un marathon mesure exactement 42 kilomètres.", 0, "Il manque 195 mètres : 42,195 km."],
  [
    "Après cinq « pile » de suite, « face » a plus de chances de sortir.",
    0,
    "La pièce n’a pas de mémoire : toujours une chance sur deux.",
  ],
  ["Une année sur quatre est bissextile, sans aucune exception.", 0, "1900 ne l’était pas. 2000, oui."],
  [
    "À volume égal, la glace est plus lourde que l’eau liquide.",
    0,
    "Elle est plus légère : c’est pour cela que les glaçons flottent.",
  ],
  ["Une pièce lâchée du haut de la tour Eiffel percerait le trottoir.", 0, "L’air la freine trop pour cela."],
  [
    "Dans un arc-en-ciel simple, le rouge est à l’intérieur.",
    0,
    "Le rouge est à l’extérieur, le violet à l’intérieur.",
  ],
  [
    "L’eau parfaitement pure conduit très bien l’électricité.",
    0,
    "Elle la conduit très mal. Ce sont les sels dissous qui la laissent passer.",
  ],
];

/* ---- Anagrammes : [indice, mot, explication] ---- */
const plusAnagrams = [
  ["Quel est le plus gros animal terrestre ?", "ÉLÉPHANT", "Un grand mâle d’Afrique pèse autour de six tonnes."],
  [
    "Quel grand oiseau gris pêche debout dans l’eau, sans bouger ?",
    "HÉRON",
    "Il vole avec le cou replié, la cigogne avec le cou tendu.",
  ],
  [
    "Quelle grande fleur jaune donne des graines et de l’huile ?",
    "TOURNESOL",
    "Jeune, elle tourne vraiment avec le soleil.",
  ],
  ["Quel légume fait pleurer quand on le coupe ?", "OIGNON", "En le coupant, on libère un gaz qui pique les yeux."],
  [
    "Quel objet mesure le temps avec deux ampoules de verre ?",
    "SABLIER",
    "Il servait sur les navires, pour compter les quarts.",
  ],
  [
    "Quel insecte fabrique le miel ?",
    "ABEILLE",
    "On dit qu’il faut la vie entière d’une douzaine d’abeilles pour une petite cuillère de miel.",
  ],
  ["Quel grand félin porte des rayures ?", "TIGRE", "Ses rayures existent aussi sur sa peau, sous les poils."],
  [
    "Quel arbre produit les châtaignes ?",
    "CHÂTAIGNIER",
    "Ne le confonds pas avec le marronnier : ses fruits, eux, ne se mangent pas.",
  ],
  ["Quel animal d’Asie a deux bosses ?", "CHAMEAU", "Le dromadaire n’en a qu’une."],
  ["Quelle pierre précieuse est verte ?", "ÉMERAUDE", "Le rubis est rouge, le saphir est souvent bleu."],
  ["Quel bijou un roi porte-t-il sur la tête ?", "COURONNE", "C’est aussi le nom de la monnaie danoise."],
  [
    "Quel jour de la semaine porte le nom du dieu Mercure ?",
    "MERCREDI",
    "Mardi est le jour de Mars, vendredi celui de Vénus.",
  ],
  [
    "Quel astre de glace traîne une longue queue lumineuse ?",
    "COMÈTE",
    "Celle de Halley revient tous les 76 ans environ.",
  ],
  [
    "Quel est le métier de Victor Hugo ou de Jules Verne ?",
    "ÉCRIVAIN",
    "Il écrit des romans, des pièces ou des poèmes.",
  ],
  [
    "Comment appelle-t-on un nuage posé sur le sol ?",
    "BROUILLARD",
    "On parle de brume quand on y voit à plus d’un kilomètre.",
  ],
  ["Quel animal commence sa vie en têtard ?", "GRENOUILLE", "Le têtard respire dans l’eau, comme un poisson."],
  ["Qu’est-ce que l’escargot porte sur le dos ?", "COQUILLE", "Elle grandit avec lui, tour après tour."],
  ["Quel train roule en ville, sur des rails au milieu des rues ?", "TRAMWAY", "Le mot vient de l’anglais."],
  ["Dans quelles montagnes se trouve le mont Blanc ?", "ALPES", "Elles s’étendent sur huit pays."],
  ["Sur quel continent se trouve le Sahara ?", "AFRIQUE", "C’est le plus grand désert chaud du monde."],
  ["Quel fromage normand est rond, dans une boîte en bois ?", "CAMEMBERT", "Il porte le nom d’un village de l’Orne."],
  ["Quel poisson remonte les rivières pour pondre ?", "SAUMON", "Il retrouve souvent la rivière où il est né."],
  ["Quel oiseau coloré sait imiter la voix humaine ?", "PERROQUET", "Le gris du Gabon est l’un des plus doués."],
  [
    "Quel instrument à soufflet appelle-t-on « piano à bretelles » ?",
    "ACCORDÉON",
    "L’air poussé par le soufflet fait vibrer de petites lames.",
  ],
  ["Qui pétrit et cuit le pain ?", "BOULANGER", "Il commence souvent son travail en pleine nuit."],
  [
    "En quelle saison les feuilles des chênes jaunissent-elles ?",
    "AUTOMNE",
    "Elles perdent leur vert, et le jaune déjà présent apparaît.",
  ],
  ["Où range-t-on un avion ?", "HANGAR", "On écrit « hangar », sans D à la fin."],
  ["Avec quel outil enfonce-t-on un clou ?", "MARTEAU", "La « panne » est le bout étroit de sa tête."],
  ["Quel insecte brille la nuit dans l’herbe ?", "LUCIOLE", "Elle produit une lumière presque sans chaleur."],
  [
    "Quel dessert se fait avec des blancs d’œufs et du sucre ?",
    "MERINGUE",
    "On bat les blancs en neige avant la cuisson.",
  ],
  [
    "Quel mammifère marin siffle et saute devant les bateaux ?",
    "DAUPHIN",
    "Chaque dauphin a un sifflement à lui, comme un prénom.",
  ],
  [
    "Quel grand désert chaud couvre le nord de l’Afrique ?",
    "SAHARA",
    "Son nom vient de l’arabe et veut dire « désert ».",
  ],
  [
    "Quel engin emmène les astronautes dans l’espace ?",
    "FUSÉE",
    "La plus grande partie de son poids est du carburant.",
  ],
  ["Quelle science étudie les étoiles et les planètes ?", "ASTRONOMIE", "L’astrologie, elle, n’est pas une science."],
  ["À quel sport joue-t-on à Roland-Garros ?", "TENNIS", "Le tournoi se joue sur de la terre battue."],
  ["Comment s’appelle la mer gelée des pôles ?", "BANQUISE", "Elle flotte : c’est de l’eau de mer gelée."],
  [
    "Comment s’appelle un très long pont au-dessus d’une vallée ?",
    "VIADUC",
    "Celui de Millau passe au-dessus du Tarn.",
  ],
  ["Quel poète grec aurait composé l’Iliade et l’Odyssée ?", "HOMÈRE", "On le décrit comme un poète aveugle."],
  ["Où va-t-on voir jouer une pièce de Molière ?", "THÉÂTRE", "On y frappe trois coups avant le lever du rideau."],
  [
    "Avec quelle arme Guillaume Tell a-t-il visé la pomme, selon la légende ?",
    "ARBALÈTE",
    "C’est un arc monté sur un manche de bois.",
  ],
  [
    "Quel petit dessin servait à écrire dans l’Égypte ancienne ?",
    "HIÉROGLYPHE",
    "Champollion les a déchiffrés en 1822.",
  ],
  [
    "Quel monument est fait d’une grande pierre posée sur d’autres ?",
    "DOLMEN",
    "Le menhir, lui, est une seule pierre dressée.",
  ],
  [
    "Qu’est-ce qui fait monter et descendre la mer chaque jour ?",
    "MARÉE",
    "Elle vient surtout de l’attraction de la Lune.",
  ],
  ["Quel tout petit singe a des touffes blanches près des oreilles ?", "OUISTITI", "Il tient dans deux mains."],
  ["Dans quel gâteau cache-t-on une fève en janvier ?", "GALETTE", "Celui qui trouve la fève devient roi ou reine."],
  [
    "Comment appelle-t-on un château fait pour résister à l’ennemi ?",
    "FORTERESSE",
    "Ses murs sont épais et ses tours surveillent la plaine.",
  ],
  [
    "Quel jeu se joue avec des pions noirs et blancs, sans roi ni reine ?",
    "DAMES",
    "Un pion qui atteint le bout du plateau devient une dame.",
  ],
  ["Quel petit animal à piquants se roule en boule ?", "HÉRISSON", "Il porte plusieurs milliers de piquants."],
  ["Quel arbre donne les glands ?", "CHÊNE", "Il peut vivre plusieurs siècles."],
  ["Quelle mer borde Nice et Marseille ?", "MÉDITERRANÉE", "Son nom veut dire « au milieu des terres »."],
  ["Quel reptile porte sa maison sur son dos ?", "TORTUE", "Certaines vivent plus de cent ans."],
];

/* ---- Mots cachés : [consigne, mot, explication] ---- */
const plusSoups = [
  ["Trouve l’arbre dont la feuille orne le drapeau du Canada.", "ÉRABLE", "Sa sève donne le sirop d’érable."],
  ["Trouve la capitale de la Pologne.", "VARSOVIE", "La Vistule la traverse."],
  ["Trouve la capitale de l’Autriche.", "VIENNE", "Mozart et Beethoven y ont vécu."],
  ["Trouve le grand fleuve d’Égypte.", "NIL", "Il se jette dans la Méditerranée."],
  [
    "Trouve le plus grand instrument des églises.",
    "ORGUE",
    "L’air souffle dans des centaines, parfois des milliers de tuyaux.",
  ],
  ["Trouve le petit animal couvert de piquants.", "HÉRISSON", "Il dort presque tout l’hiver."],
  ["Trouve la troisième planète du système solaire.", "TERRE", "C’est la nôtre !"],
  ["Trouve le mois le plus court.", "FÉVRIER", "28 jours, ou 29 les années bissextiles."],
  ["Trouve la couleur obtenue avec du bleu et du jaune.", "VERT", "En peinture, en tout cas."],
  ["Trouve le fruit qui donne le vin.", "RAISIN", "Il pousse en grappes, sur la vigne."],
  ["Trouve l’île où est né Napoléon.", "CORSE", "Il est né à Ajaccio, en 1769."],
  ["Trouve le fleuve qui traverse Londres.", "TAMISE", "Elle se jette dans la mer du Nord."],
  ["Trouve la matière transparente des vitres.", "VERRE", "On le fabrique avec du sable."],
  ["Trouve l’animal rayé cousin du cheval.", "ZÈBRE", "Chaque zèbre a ses propres rayures."],
  ["Trouve l’oiseau qui claque du bec sur les toits d’Alsace.", "CIGOGNE", "Elle y fait de très gros nids."],
  ["Trouve le contraire du jour.", "NUIT", "Au pôle Nord, elle peut durer des mois."],
  ["Trouve le petit de la vache.", "VEAU", "Il tète plusieurs fois par jour."],
  ["Trouve la mer entre la France et l’Angleterre.", "MANCHE", "Un tunnel passe dessous depuis 1994."],
  ["Trouve l’inventeur de la dynamite, qui a donné son nom à des prix.", "NOBEL", "Le Suédois Alfred Nobel."],
  ["Trouve le peintre des nymphéas.", "MONET", "Il les a peints dans son jardin de Giverny."],
  ["Trouve l’auteur des « Misérables ».", "HUGO", "Jean Valjean et Cosette sont ses héros."],
  ["Trouve le compositeur de « La Flûte enchantée ».", "MOZART", "Il est mort à 35 ans, la même année."],
  ["Trouve l’animal roux qui cache des noisettes.", "ÉCUREUIL", "Il en oublie, et des arbres poussent."],
  ["Trouve la capitale de la Grèce.", "ATHÈNES", "Le Parthénon la domine depuis plus de 2 400 ans."],
  ["Trouve la ville des gondoles.", "VENISE", "Elle est bâtie sur plus de cent îles."],
  ["Trouve le pays du Soleil-Levant.", "JAPON", "Son drapeau montre un disque rouge."],
  ["Trouve le métal de la troisième médaille.", "BRONZE", "Un mélange de cuivre et d’étain."],
  ["Trouve l’instrument aux 88 touches.", "PIANO", "52 blanches et 36 noires."],
  ["Trouve l’outil du bûcheron.", "HACHE", "On la tient à deux mains."],
  ["Trouve la demeure d’un roi.", "CHÂTEAU", "Celui du roi Franck s’appelle Dasteorguaska."],
  ["Trouve l’insecte qui a d’abord été une chenille.", "PAPILLON", "Entre les deux, il y a la chrysalide."],
  [
    "Trouve l’épice la plus chère, tirée d’une fleur.",
    "SAFRAN",
    "Il faut environ 150 fleurs pour en obtenir un gramme.",
  ],
  ["Trouve le vent froid de la vallée du Rhône.", "MISTRAL", "Il chasse les nuages de Provence."],
  ["Trouve le cheval de légende à une corne.", "LICORNE", "C’est l’animal national de l’Écosse."],
  ["Trouve le monstre qui crache du feu.", "DRAGON", "En Chine, il porte chance."],
  [
    "Trouve la grande pierre dressée, célèbre à Carnac.",
    "MENHIR",
    "Le mot est formé de deux mots bretons : pierre et longue.",
  ],
  ["Trouve la capitale de l’Irlande.", "DUBLIN", "La Liffey la traverse."],
  ["Trouve le gaz que nous respirons pour vivre.", "OXYGÈNE", "Il forme environ un cinquième de l’air."],
  ["Trouve l’animal le plus rapide sur terre.", "GUÉPARD", "Il dépasse 100 km/h, mais pas longtemps."],
  ["Trouve la boisson préférée des Anglais, à cinq heures.", "THÉ", "On y ajoute souvent un nuage de lait."],
  ["Trouve le fruit jaune que l’on presse sur le poisson.", "CITRON", "Son jus protégeait les marins du scorbut."],
  ["Trouve l’ouvrier de la ruche.", "ABEILLE", "Ce sont des femelles : on dit les ouvrières."],
];

/* ---- Textes à trous : [consigne, phrase, mots en trop, explication] ---- */
const plusSayings = [
  [
    "Complète le proverbe.",
    "Après la {pluie}, le beau {temps}.",
    ["neige", "jour"],
    "Les ennuis finissent toujours par passer.",
  ],
  [
    "Complète le proverbe.",
    "L’{appétit} vient en {mangeant}.",
    ["argent", "dormant"],
    "Plus on en a, plus on en veut.",
  ],
  [
    "Complète le proverbe.",
    "Mieux vaut {tard} que {jamais}.",
    ["demain", "beaucoup"],
    "Même en retard, c’est mieux que rien.",
  ],
  ["Complète le proverbe.", "Qui ne {tente} rien n’a {rien}.", ["mange", "tout"], "Il faut essayer pour réussir."],
  [
    "Complète le proverbe.",
    "Les bons {comptes} font les bons {amis}.",
    ["repas", "voisins"],
    "Entre amis, mieux vaut rembourser ses dettes.",
  ],
  [
    "Complète le proverbe.",
    "Il ne faut pas vendre la {peau} de l’{ours} avant de l’avoir tué.",
    ["laine", "mouton"],
    "On ne compte pas sur un succès avant de l’avoir obtenu.",
  ],
  [
    "Complète le proverbe.",
    "Une {hirondelle} ne fait pas le {printemps}.",
    ["cigogne", "nid"],
    "Un seul signe ne prouve rien.",
  ],
  [
    "Complète le proverbe.",
    "Tout vient à {point} à qui sait {attendre}.",
    ["pied", "courir"],
    "La patience est récompensée.",
  ],
  [
    "Complète le proverbe.",
    "Chat {échaudé} craint l’eau {froide}.",
    ["mouillé", "chaude"],
    "Une mauvaise surprise rend prudent.",
  ],
  [
    "Complète le proverbe.",
    "Il n’y a pas de {fumée} sans {feu}.",
    ["nuage", "vent"],
    "Une rumeur cache souvent un peu de vrai.",
  ],
  [
    "Complète le proverbe.",
    "La {nuit}, tous les {chats} sont gris.",
    ["lune", "loups"],
    "Dans le noir, tout se ressemble.",
  ],
  [
    "Complète le proverbe.",
    "C’est en {forgeant} qu’on devient {forgeron}.",
    ["marchant", "roi"],
    "On apprend en pratiquant.",
  ],
  [
    "Complète le proverbe.",
    "Loin des {yeux}, loin du {cœur}.",
    ["mains", "feu"],
    "On oublie ceux que l’on ne voit plus.",
  ],
  [
    "Complète le proverbe.",
    "À {cheval} donné, on ne regarde pas les {dents}.",
    ["mouton", "sabots"],
    "On ne critique pas un cadeau.",
  ],
  [
    "Complète le proverbe.",
    "Qui sème le {vent} récolte la {tempête}.",
    ["blé", "pluie"],
    "Celui qui provoque des disputes finit par en souffrir.",
  ],
  [
    "Complète le proverbe.",
    "Il ne faut pas mettre tous ses {œufs} dans le même {panier}.",
    ["pains", "four"],
    "Mieux vaut ne pas tout risquer d’un coup.",
  ],
  ["Complète l’expression.", "Mettre la {charrue} avant les {bœufs}.", ["brouette", "poules"], "Commencer par la fin."],
  ["Complète le proverbe.", "L’{union} fait la {force}.", ["école", "loi"], "C’est aussi la devise de la Belgique."],
  ["Complète le proverbe.", "Les {murs} ont des {oreilles}.", ["portes", "yeux"], "Parle bas, on pourrait t’entendre."],
  [
    "Complète le proverbe.",
    "Tout ce qui {brille} n’est pas {or}.",
    ["tombe", "argent"],
    "Les apparences sont parfois trompeuses.",
  ],
  [
    "Complète le proverbe.",
    "Il faut battre le {fer} pendant qu’il est {chaud}.",
    ["tambour", "froid"],
    "C’est maintenant qu’il faut agir.",
  ],
  [
    "Complète le proverbe.",
    "{Rome} ne s’est pas faite en un {jour}.",
    ["Noël", "mois"],
    "Les grandes choses prennent du temps.",
  ],
  [
    "Complète le proverbe.",
    "Qui va à la {chasse} perd sa {place}.",
    ["cave", "flèche"],
    "Quand on s’absente, un autre s’installe.",
  ],
  [
    "Complète le proverbe.",
    "Qui veut voyager {loin} ménage sa {monture}.",
    ["vite", "valise"],
    "Une monture est l’animal sur lequel on voyage.",
  ],
  [
    "Complète l’expression.",
    "Quand on parle du {loup}, on en voit la {queue}.",
    ["lion", "crinière"],
    "On le dit quand quelqu’un arrive juste quand on parle de lui.",
  ],
  [
    "Complète le proverbe.",
    "Rira bien qui rira le {dernier}.",
    ["premier", "matin", "roi"],
    "Attends la fin avant de te moquer.",
  ],
  [
    "Complète le vers de Corneille.",
    "À vaincre sans {péril}, on triomphe sans {gloire}.",
    ["armée", "couronne"],
    "Dans « Le Cid », joué pour la première fois en 1637.",
  ],
  [
    "Complète la morale de La Fontaine.",
    "La raison du plus {fort} est toujours la {meilleure}.",
    ["petit", "dernière"],
    "Le Loup et l’Agneau.",
  ],
  [
    "Complète le début de la fable.",
    "La {Cigale}, ayant chanté tout l’{été}, se trouva fort dépourvue quand la {bise} fut venue.",
    ["Fourmi", "hiver"],
    "La bise est un vent froid du nord.",
  ],
  [
    "Complète la morale de La Fontaine.",
    "Tout {flatteur} vit aux dépens de celui qui l’{écoute}.",
    ["voleur", "aide"],
    "C’est la leçon du Renard au Corbeau.",
  ],
  [
    "Complète la morale de La Fontaine.",
    "On a souvent besoin d’un plus {petit} que soi.",
    ["grand", "riche", "rapide"],
    "Le Lion et le Rat.",
  ],
  [
    "Complète la morale de La Fontaine.",
    "Patience et {longueur} de temps font plus que {force} ni que rage.",
    ["largeur", "ruse"],
    "C’est aussi la leçon du Lion et du Rat.",
  ],
  [
    "Complète la phrase de Descartes.",
    "Je {pense}, donc je {suis}.",
    ["mange", "dors"],
    "En latin : « Cogito, ergo sum ».",
  ],
  [
    "Complète les mots de Jules César.",
    "Je suis {venu}, j’ai {vu}, j’ai {vaincu}.",
    ["perdu", "couru"],
    "En latin : « Veni, vidi, vici ».",
  ],
  [
    "Complète la phrase de Neil Armstrong.",
    "Un petit {pas} pour l’{homme}, un {bond} de géant pour l’humanité.",
    ["mot", "oiseau"],
    "Il l’a dite sur la Lune, en juillet 1969.",
  ],
  [
    "Complète la comptine.",
    "{Frère} Jacques, dormez-vous ? Sonnez les {matines} !",
    ["Oncle", "cloches"],
    "Les matines étaient la prière de la nuit, au monastère.",
  ],
  [
    "Complète la chanson.",
    "Sur le {pont} d’{Avignon}, l’on y danse, l’on y danse.",
    ["toit", "Lyon"],
    "Ce pont du Rhône s’arrête aujourd’hui au milieu du fleuve.",
  ],
  [
    "Complète la chanson.",
    "Il était un petit {navire} qui n’avait ja, ja, jamais {navigué}.",
    ["canard", "dormi"],
    "Une vieille chanson de marins.",
  ],
  [
    "Complète la chanson.",
    "Il {pleut}, il pleut, {bergère}, presse tes blancs {moutons}.",
    ["neige", "chevaux"],
    "Une chanson du XVIIIᵉ siècle, de Fabre d’Églantine.",
  ],
  [
    "Complète l’expression.",
    "Il pleut des {cordes} et il fait un froid de {canard}.",
    ["cailloux", "poule"],
    "En automne, le chasseur de canards attend dans le froid.",
  ],
  [
    "Complète l’expression.",
    "J’ai d’autres {chats} à {fouetter}.",
    ["chiens", "peigner"],
    "J’ai des choses plus importantes à faire.",
  ],
  ["Complète l’expression.", "Mettre la {main} à la {pâte}.", ["tête", "porte"], "Participer au travail soi-même."],
  [
    "Complète l’expression.",
    "Se lever du {pied} {gauche}.",
    ["bras", "droit"],
    "Être de mauvaise humeur dès le matin.",
  ],
  ["Complète l’expression.", "Jeter l’{argent} par les {fenêtres}.", ["eau", "cheminées"], "Dépenser sans compter."],
  [
    "Complète l’expression.",
    "Chercher une {aiguille} dans une {botte} de {foin}.",
    ["épingle", "maison"],
    "Chercher une chose presque introuvable.",
  ],
  [
    "Complète l’expression.",
    "Ménager la {chèvre} et le {chou}.",
    ["vache", "blé"],
    "Ne fâcher personne, ni d’un côté ni de l’autre.",
  ],
  [
    "Complète l’expression.",
    "Donner sa {langue} au {chat}.",
    ["main", "loup"],
    "Avouer qu’on ne trouve pas la réponse.",
  ],
  [
    "Complète l’expression.",
    "Être comme un {poisson} dans l’{eau}.",
    ["oiseau", "huile"],
    "Se sentir parfaitement à l’aise.",
  ],
  [
    "Complète l’expression.",
    "Quand les {poules} auront des {dents}.",
    ["grenouilles", "ailes"],
    "Autrement dit : jamais.",
  ],
  [
    "Complète l’expression.",
    "Vouloir le {beurre} et l’argent du {beurre}.",
    ["pain", "lait"],
    "Vouloir tout à la fois, sans rien donner.",
  ],
  [
    "Complète l’expression.",
    "Faire d’une {pierre} deux {coups}.",
    ["flèche", "trous"],
    "Obtenir deux résultats d’un seul geste.",
  ],
  ["Complète l’expression.", "Mettre de l’{eau} dans son {vin}.", ["huile", "lait"], "Se montrer moins exigeant."],
  [
    "Complète l’expression.",
    "Entre la {poire} et le {fromage}.",
    ["pomme", "pain"],
    "À la fin du repas, quand on bavarde tranquillement.",
  ],
  [
    "Complète l’expression.",
    "Être haut comme trois {pommes}.",
    ["poires", "œufs", "tours"],
    "On le dit d’un tout petit enfant.",
  ],
  [
    "Complète l’expression.",
    "Ne pas avoir sa {langue} dans sa {poche}.",
    ["main", "bouche"],
    "Parler facilement, et répondre du tac au tac.",
  ],
  ["Complète l’expression.", "Avoir un {poil} dans la {main}.", ["clou", "botte"], "Être très paresseux."],
  [
    "Complète l’expression.",
    "Tirer des plans sur la {comète}.",
    ["lune", "planète", "plage"],
    "Faire des projets impossibles.",
  ],
  [
    "Complète l’expression.",
    "C’est la {goutte} d’eau qui fait déborder le {vase}.",
    ["larme", "lac"],
    "Le petit ennui de trop, celui qui fait tout éclater.",
  ],
  [
    "Complète le proverbe.",
    "Il n’y a que le premier {pas} qui {coûte}.",
    ["jour", "chante"],
    "Le plus dur, c’est de commencer.",
  ],
  [
    "Complète le proverbe.",
    "Les {cordonniers} sont toujours les plus mal {chaussés}.",
    ["boulangers", "coiffés"],
    "On oublie souvent de faire pour soi ce qu’on fait pour les autres.",
  ],
  [
    "Complète le proverbe.",
    "Un homme {averti} en vaut {deux}.",
    ["endormi", "dix"],
    "Celui qui connaît le danger s’en sort mieux.",
  ],
  [
    "Complète le proverbe.",
    "Pas de {nouvelles}, {bonnes} nouvelles.",
    ["lettres", "mauvaises"],
    "Si personne n’écrit, c’est que tout va bien.",
  ],
  [
    "Complète le proverbe.",
    "À bon {chat}, bon {rat}.",
    ["chien", "lait"],
    "Chacun a trouvé un adversaire à sa taille.",
  ],
  [
    "Complète le proverbe.",
    "Bien mal {acquis} ne profite {jamais}.",
    ["rangé", "toujours"],
    "Ce que l’on vole ne rend pas heureux.",
  ],
  [
    "Complète le proverbe.",
    "L’{argent} ne fait pas le {bonheur}.",
    ["hiver", "moine"],
    "On ajoute parfois : « mais il y contribue » !",
  ],
  [
    "Complète le proverbe.",
    "Qui veut la {fin} veut les {moyens}.",
    ["paix", "amis"],
    "Pour réussir, il faut accepter ce que cela demande.",
  ],
  ["Complète le proverbe.", "Qui {dort} {dîne}.", ["rit", "danse"], "Quand on dort, on oublie sa faim."],
  [
    "Complète le proverbe.",
    "Les {absents} ont toujours {tort}.",
    ["enfants", "faim"],
    "Quand on n’est pas là, on ne peut pas se défendre.",
  ],
  [
    "Complète le proverbe.",
    "L’{erreur} est {humaine}.",
    ["étoile", "royale"],
    "Tout le monde se trompe un jour. Même le roi !",
  ],
  [
    "Complète le proverbe.",
    "Tel est {pris} qui croyait {prendre}.",
    ["assis", "dormir"],
    "Le rusé tombe dans son propre piège.",
  ],
  [
    "Complète le proverbe.",
    "Il ne faut pas réveiller le {chat} qui {dort}.",
    ["loup", "mange"],
    "Laisse de côté les vieux problèmes.",
  ],
  ["Complète l’expression.", "Ce n’est pas la {mer} à {boire} !", ["soupe", "traverser"], "Ce n’est pas si difficile."],
  [
    "Complète l’expression.",
    "Décrocher la {lune}.",
    ["lampe", "pomme", "cloche"],
    "Obtenir quelque chose d’impossible.",
  ],
  [
    "Complète le proverbe.",
    "{Chien} qui aboie ne {mord} pas.",
    ["Loup", "dort"],
    "Ceux qui crient le plus fort ne sont pas les plus dangereux.",
  ],
  [
    "Complète le proverbe.",
    "{Noël} au {balcon}, Pâques au {tison}.",
    ["salon", "jardin"],
    "S’il fait doux à Noël, il fera froid à Pâques, dit-on.",
  ],
  [
    "Complète le proverbe.",
    "En {avril}, ne te découvre pas d’un {fil}.",
    ["juillet", "pied"],
    "Au printemps, le froid peut encore revenir.",
  ],
  [
    "Complète le proverbe.",
    "Une {pomme} par jour éloigne le {médecin}.",
    ["tarte", "voisin"],
    "Manger des fruits, c’est bon pour la santé.",
  ],
];
// La même chose, avec des connaissances.
const plusGaps = [
  [
    "Complète la formule de l’eau.",
    "Une molécule d’eau contient deux atomes d’{hydrogène} et un atome d’{oxygène}.",
    ["hélium", "azote"],
    "C’est pour cela que l’on écrit H₂O.",
  ],
  [
    "Complète la leçon de géographie.",
    "Le {Nil} coule vers le nord et se jette dans la mer {Méditerranée}.",
    ["Danube", "Rouge"],
    "Son delta se trouve en Égypte.",
  ],
  [
    "Complète la fiche du musée.",
    "Léonard de Vinci a peint la {Joconde} pendant la {Renaissance}.",
    ["Nuit étoilée", "Révolution"],
    "Le tableau est au musée du Louvre.",
  ],
  [
    "Complète la leçon d’astronomie.",
    "La {Lune} fait le tour de la {Terre} en 27 {jours} environ.",
    ["ans", "Sirius"],
    "D’une pleine lune à l’autre, il se passe 29 jours et demi.",
  ],
  [
    "Complète la leçon de biologie.",
    "Le sang quitte le cœur par les {artères} et y revient par les {veines}.",
    ["os", "poumons"],
    "Il fait ce voyage en une minute environ.",
  ],
  [
    "Complète la leçon sur le calendrier.",
    "Une année {bissextile} compte {366} jours.",
    ["scolaire", "360"],
    "Le jour en plus est le 29 février.",
  ],
  [
    "Complète la leçon de sciences.",
    "Le {têtard} devient {grenouille}, la {chenille} devient papillon.",
    ["hibou", "souris"],
    "On appelle cela une métamorphose.",
  ],
  [
    "Complète la leçon de géographie.",
    "La {Loire} est le plus long {fleuve} de France.",
    ["Seine", "lac"],
    "Elle parcourt environ 1 000 km jusqu’à l’Atlantique.",
  ],
  [
    "Complète la leçon de géographie.",
    "Le mont {Blanc}, dans les {Alpes}, dépasse {4\u00a0800} mètres.",
    ["Ventoux", "Vosges"],
    "Sa hauteur change un peu, car son sommet est fait de neige.",
  ],
  [
    "Complète la gamme.",
    "Do, {ré}, mi, {fa}, sol, {la}, si, do.",
    ["le", "ut"],
    "Ces noms viennent d’un vieux chant latin.",
  ],
  [
    "Complète la leçon de géométrie.",
    "Un triangle {équilatéral} a trois côtés {égaux}.",
    ["rectangle", "parallèles"],
    "Ses trois angles mesurent 60 degrés.",
  ],
  [
    "Complète la leçon sur les saisons.",
    "Dans l’hémisphère Nord, l’{automne} commence en {septembre}.",
    ["été", "mars"],
    "Au même moment, c’est le printemps en Australie.",
  ],
  [
    "Complète la leçon de géographie.",
    "L’{Amazone} traverse la plus grande forêt {tropicale} du monde.",
    ["Rhin", "polaire"],
    "Elle couvre une grande partie du nord du Brésil.",
  ],
  [
    "Complète la leçon d’histoire.",
    "La statue de la {Liberté} a été offerte aux États-Unis par la {France}.",
    ["Victoire", "Suède"],
    "Elle est l’œuvre du sculpteur Auguste Bartholdi.",
  ],
  [
    "Complète la leçon d’histoire.",
    "Au Pérou, les {Incas} ont bâti {Machu Picchu} dans les {Andes}.",
    ["Romains", "Alpes"],
    "La cité se trouve à plus de 2 400 mètres d’altitude.",
  ],
  [
    "Complète la leçon de sciences.",
    "Le {cœur} pompe le sang, les {poumons} prennent l’{oxygène} de l’air.",
    ["genoux", "or"],
    "Le cœur bat environ cent mille fois par jour.",
  ],
  [
    "Complète la leçon d’histoire.",
    "En {1789}, les Parisiens prennent la {Bastille}.",
    ["1515", "Joconde"],
    "C’était le 14 juillet.",
  ],
  [
    "Complète la règle du jeu.",
    "Aux échecs, le {fou} se déplace en diagonale et la {tour} en ligne droite.",
    ["lion", "carte"],
    "La reine fait les deux, et elle va aussi loin qu’elle veut.",
  ],
  [
    "Complète la leçon de physique.",
    "L’aimant a un pôle {nord} et un pôle sud. Deux pôles {opposés} s’attirent.",
    ["pareils", "haut"],
    "Deux pôles identiques, eux, se repoussent.",
  ],
  [
    "Complète la leçon d’orientation.",
    "Le soleil se lève à l’{est} et se couche à l’{ouest}.",
    ["nord", "sud"],
    "À midi, en France, il est au sud.",
  ],
];

/* ---- Paires : [question, paires à tirer, explication] ---- */
const plusTwins = [
  [
    "Relie chaque mot à son synonyme.",
    [
      ["Content", "Joyeux"],
      ["Maison", "Logis"],
      ["Vite", "Rapidement"],
      ["Peur", "Crainte"],
      ["Bateau", "Navire"],
      ["Cadeau", "Présent"],
      ["Finir", "Terminer"],
      ["Bizarre", "Étrange"],
      ["Docteur", "Médecin"],
      ["Courage", "Bravoure"],
      ["Gagner", "Vaincre"],
      ["Colère", "Fureur"],
    ],
    "Deux mots de même sens s’appellent des synonymes.",
  ],
  [
    "Relie chaque mot familier au mot courant.",
    [
      ["Bouquin", "Livre"],
      ["Bagnole", "Voiture"],
      ["Boulot", "Travail"],
      ["Fringues", "Vêtements"],
      ["Pote", "Ami"],
      ["Bouffe", "Nourriture"],
      ["Flotte", "Eau"],
      ["Godasse", "Chaussure"],
      ["Piaule", "Chambre"],
    ],
    "Le même objet, mais pas le même ton !",
  ],
  [
    "Relie chaque mot à son contraire.",
    [
      ["Vide", "Plein"],
      ["Amont", "Aval"],
      ["Vendre", "Acheter"],
      ["Fragile", "Solide"],
      ["Début", "Fin"],
      ["Victoire", "Défaite"],
      ["Monter", "Descendre"],
      ["Gaspiller", "Économiser"],
      ["Permettre", "Interdire"],
      ["Ennemi", "Allié"],
      ["Paix", "Guerre"],
    ],
    "L’amont d’une rivière est du côté de sa source, l’aval du côté de la mer.",
  ],
  [
    "Relie chaque bébé à son espèce.",
    [
      ["Louveteau", "Loup"],
      ["Renardeau", "Renard"],
      ["Aiglon", "Aigle"],
      ["Ourson", "Ours"],
      ["Lionceau", "Lion"],
      ["Éléphanteau", "Éléphant"],
      ["Têtard", "Grenouille"],
      ["Baleineau", "Baleine"],
      ["Girafon", "Girafe"],
      ["Levraut", "Lièvre"],
      ["Cygneau", "Cygne"],
      ["Paonneau", "Paon"],
    ],
    "Beaucoup de ces noms finissent en -eau ou en -on.",
  ],
  [
    "Relie chaque mâle à sa femelle.",
    [
      ["Cerf", "Biche"],
      ["Sanglier", "Laie"],
      ["Bélier", "Brebis"],
      ["Bouc", "Chèvre"],
      ["Coq", "Poule"],
      ["Cheval", "Jument"],
      ["Lièvre", "Hase"],
      ["Singe", "Guenon"],
      ["Jars", "Oie"],
      ["Canard", "Cane"],
      ["Taureau", "Vache"],
    ],
    "Le mâle de l’oie s’appelle le jars.",
  ],
  [
    "Relie chaque animal à sa maison.",
    [
      ["Lapin", "Terrier"],
      ["Abeille", "Ruche"],
      ["Cheval", "Écurie"],
      ["Vache", "Étable"],
      ["Poule", "Poulailler"],
      ["Aigle", "Aire"],
      ["Chien", "Niche"],
      ["Mouton", "Bergerie"],
      ["Cochon", "Porcherie"],
      ["Fourmi", "Fourmilière"],
      ["Pigeon", "Colombier"],
    ],
    "L’aire est le grand nid plat de l’aigle.",
  ],
  [
    "Relie les mots qui se prononcent pareil.",
    [
      ["Mer", "Maire"],
      ["Seau", "Saut"],
      ["Verre", "Ver"],
      ["Pain", "Pin"],
      ["Encre", "Ancre"],
      ["Cygne", "Signe"],
      ["Paire", "Père"],
      ["Conte", "Compte"],
      ["Faim", "Fin"],
      ["Chêne", "Chaîne"],
      ["Cerf", "Serre"],
      ["Poids", "Pois"],
    ],
    "On les appelle des homophones : le même son, mais pas la même orthographe.",
  ],
  [
    "Complète chaque comparaison.",
    [
      ["Rusé comme", "un renard"],
      ["Malin comme", "un singe"],
      ["Têtu comme", "une mule"],
      ["Muet comme", "une carpe"],
      ["Gai comme", "un pinson"],
      ["Fier comme", "un coq"],
      ["Blanc comme", "neige"],
      ["Rouge comme", "une tomate"],
      ["Sage comme", "une image"],
      ["Jolie comme", "un cœur"],
      ["Bavard comme", "une pie"],
      ["Lent comme", "une tortue"],
    ],
    "Ces comparaisons sont si connues qu’on les dit sans y penser.",
  ],
  [
    "Relie chaque groupe à ses animaux.",
    [
      ["Un essaim", "d’abeilles"],
      ["Une meute", "de loups"],
      ["Un banc", "de sardines"],
      ["Un troupeau", "de vaches"],
      ["Une portée", "de chiots"],
      ["Une colonie", "de fourmis"],
      ["Une harde", "de cerfs"],
      ["Une couvée", "de poussins"],
    ],
    "Une portée naît de la même mère, une couvée éclot du même nid.",
  ],
  [
    "Que veut dire cette expression ?",
    [
      ["Poser un lapin", "Ne pas venir à un rendez-vous"],
      ["Avoir le cafard", "Être triste"],
      ["Casser les pieds", "Embêter"],
      ["Tomber dans les pommes", "S’évanouir"],
      ["Coûter les yeux de la tête", "Être très cher"],
      ["Vendre la mèche", "Trahir un secret"],
      ["Prendre ses jambes à son cou", "S’enfuir en courant"],
      ["Avoir la main verte", "Savoir soigner les plantes"],
      ["Raconter des salades", "Dire des mensonges"],
      ["Avoir le bras long", "Avoir de l’influence"],
    ],
    "Pris au pied de la lettre, cela donnerait de drôles de scènes.",
  ],
  [
    "Relie chaque racine grecque à son sens.",
    [
      ["Hydro-", "Eau"],
      ["Thermo-", "Chaleur"],
      ["Chrono-", "Temps"],
      ["Bio-", "Vie"],
      ["Géo-", "Terre"],
      ["Photo-", "Lumière"],
      ["Biblio-", "Livre"],
      ["Zoo-", "Animal"],
      ["Hippo-", "Cheval"],
      ["Cardio-", "Cœur"],
      ["Philo-", "Qui aime"],
    ],
    "« Hippo- » veut dire cheval : l’hippopotame est, mot à mot, un « cheval du fleuve ».",
  ],
  [
    "Relie chaque habitant à sa ville.",
    [
      ["Lillois", "Lille"],
      ["Bordelais", "Bordeaux"],
      ["Niçois", "Nice"],
      ["Rémois", "Reims"],
      ["Stéphanois", "Saint-Étienne"],
      ["Malouin", "Saint-Malo"],
      ["Rennais", "Rennes"],
      ["Brestois", "Brest"],
      ["Messin", "Metz"],
      ["Bisontin", "Besançon"],
      ["Madrilène", "Madrid"],
    ],
    "Certains noms cachent bien leur ville : un Bisontin vient de Besançon.",
  ],
  [
    "Relie chaque métier à ce qu’il fabrique ou vend.",
    [
      ["Le fromager", "Le fromage"],
      ["Le chocolatier", "Les truffes"],
      ["Le luthier", "Les violons"],
      ["Le potier", "Les vases"],
      ["L’ébéniste", "Les meubles"],
      ["Le fleuriste", "Les bouquets"],
      ["Le cordonnier", "Les chaussures"],
      ["Le vigneron", "Le vin"],
      ["Le libraire", "Les livres"],
      ["Le bijoutier", "Les bagues"],
    ],
    "Le luthier fabrique aussi des guitares et des violoncelles.",
  ],
  [
    "Relie chaque mot à son anagramme.",
    [
      ["Niche", "Chien"],
      ["Marie", "Aimer"],
      ["Gare", "Rage"],
      ["Argent", "Gérant"],
      ["Crâne", "Nacre"],
      ["Soigneur", "Guérison"],
      ["Signe", "Singe"],
      ["Ordre", "Dorer"],
      ["Parisien", "Aspirine"],
      ["Image", "Magie"],
    ],
    "Les mêmes lettres, dans un autre ordre, accents mis à part.",
  ],
  [
    "Relie chaque verbe à sa famille.",
    [
      ["Hiberner", "Hiver"],
      ["Atterrir", "Terre"],
      ["Mûrir", "Mûr"],
      ["Embrasser", "Bras"],
      ["Noircir", "Noir"],
      ["Empoisonner", "Poison"],
      ["Débarquer", "Barque"],
      ["Encadrer", "Cadre"],
      ["Ensoleiller", "Soleil"],
    ],
    "« Embrasser » voulait d’abord dire : prendre dans ses bras.",
  ],
];
const plusLinks = [
  [
    "Relie chaque pays à sa capitale.",
    [
      ["Japon", "Tokyo"],
      ["Égypte", "Le Caire"],
      ["Canada", "Ottawa"],
      ["Brésil", "Brasília"],
      ["Pérou", "Lima"],
      ["Kenya", "Nairobi"],
      ["Australie", "Canberra"],
      ["Turquie", "Ankara"],
      ["Maroc", "Rabat"],
      ["Inde", "New Delhi"],
      ["Mongolie", "Oulan-Bator"],
      ["Cuba", "La Havane"],
      ["Vietnam", "Hanoï"],
      ["Sénégal", "Dakar"],
    ],
    "Ottawa, Brasília, Canberra, Ankara et Rabat surprennent souvent : ce ne sont pas les villes les plus célèbres de leur pays.",
  ],
  [
    "Relie chaque pays à son emblème.",
    [
      ["Canada", "La feuille d’érable"],
      ["Écosse", "Le chardon"],
      ["Irlande", "Le trèfle"],
      ["Pays de Galles", "Le dragon rouge"],
      ["France", "Le coq"],
      ["Nouvelle-Zélande", "Le kiwi"],
      ["Japon", "La fleur de cerisier"],
      ["Liban", "Le cèdre"],
    ],
    "Le dragon gallois et le cèdre libanais sont sur leur drapeau.",
  ],
  [
    "Relie chaque plat à son pays.",
    [
      ["Le sushi", "Japon"],
      ["La paella", "Espagne"],
      ["La moussaka", "Grèce"],
      ["Le goulasch", "Hongrie"],
      ["La pizza", "Italie"],
      ["Le guacamole", "Mexique"],
      ["La raclette", "Suisse"],
      ["Les köttbullar", "Suède"],
      ["Le fish and chips", "Angleterre"],
      ["Le kimchi", "Corée"],
    ],
    "Les köttbullar sont des boulettes de viande, servies avec des airelles.",
  ],
  [
    "Relie chaque danse à son pays.",
    [
      ["Le flamenco", "Espagne"],
      ["Le tango", "Argentine"],
      ["La samba", "Brésil"],
      ["Le sirtaki", "Grèce"],
      ["Le haka", "Nouvelle-Zélande"],
      ["La tarentelle", "Italie"],
      ["Le kathak", "Inde"],
      ["La gavotte", "France"],
    ],
    "Le haka vient des Maoris, et les rugbymen néo-zélandais l’ont rendu célèbre.",
  ],
  [
    "Relie chaque invention à son inventeur.",
    [
      ["Le cinématographe", "Les frères Lumière"],
      ["Le téléphone", "Graham Bell"],
      ["L’imprimerie en Europe", "Gutenberg"],
      ["La pile électrique", "Volta"],
      ["Le paratonnerre", "Benjamin Franklin"],
      ["Le phonographe", "Thomas Edison"],
      ["Le saxophone", "Adolphe Sax"],
      ["Le stéthoscope", "René Laennec"],
      ["Le Web", "Tim Berners-Lee"],
    ],
    "Laennec a eu l’idée du stéthoscope avec un simple rouleau de papier.",
  ],
  [
    "Relie chaque voyageur à son exploit.",
    [
      ["Magellan", "Un détroit d’Amérique du Sud"],
      ["Jacques Cartier", "Le Saint-Laurent"],
      ["Vasco de Gama", "La route maritime des Indes"],
      ["Marco Polo", "La Chine de Kubilaï Khan"],
      ["Roald Amundsen", "Le pôle Sud"],
      ["Youri Gagarine", "L’espace"],
      ["Louis Blériot", "La Manche en avion"],
      ["Christophe Colomb", "Les Antilles en 1492"],
    ],
    "Amundsen a atteint le pôle Sud en décembre 1911.",
  ],
  [
    "Relie chaque instrument à ce qu’il mesure.",
    [
      ["Le thermomètre", "La température"],
      ["Le baromètre", "La pression de l’air"],
      ["L’anémomètre", "La vitesse du vent"],
      ["Le sismographe", "Les tremblements de terre"],
      ["Le chronomètre", "La durée"],
      ["L’altimètre", "L’altitude"],
      ["Le podomètre", "Le nombre de pas"],
      ["La balance", "La masse"],
      ["Le rapporteur", "Les angles"],
    ],
    "La fin « -mètre » vient d’un mot grec qui veut dire « mesure ».",
  ],
  [
    "Qui étudie quoi ?",
    [
      ["Les volcans", "Le volcanologue"],
      ["Les oiseaux", "L’ornithologue"],
      ["Les insectes", "L’entomologiste"],
      ["Les étoiles", "L’astronome"],
      ["Le temps qu’il fait", "Le météorologue"],
      ["Les plantes", "Le botaniste"],
      ["Les fossiles", "Le paléontologue"],
      ["Les grottes", "Le spéléologue"],
    ],
    "Le paléontologue s’occupe des fossiles, l’archéologue des traces des humains.",
  ],
  [
    "Relie chaque compositeur à son œuvre.",
    [
      ["Vivaldi", "Les Quatre Saisons"],
      ["Ravel", "Le Boléro"],
      ["Bizet", "Carmen"],
      ["Tchaïkovski", "Le Lac des cygnes"],
      ["Mozart", "La Flûte enchantée"],
      ["Beethoven", "La Lettre à Élise"],
      ["Verdi", "La Traviata"],
      ["Saint-Saëns", "Le Carnaval des animaux"],
      ["Prokofiev", "Pierre et le Loup"],
      ["Grieg", "Peer Gynt"],
    ],
    "Dans « Pierre et le Loup », chaque personnage a son instrument.",
  ],
  [
    "Relie chaque héros à son auteur.",
    [
      ["Sherlock Holmes", "Arthur Conan Doyle"],
      ["Hercule Poirot", "Agatha Christie"],
      ["Phileas Fogg", "Jules Verne"],
      ["Jean Valjean", "Victor Hugo"],
      ["D’Artagnan", "Alexandre Dumas"],
      ["Harpagon", "Molière"],
      ["Roméo", "Shakespeare"],
      ["La Petite Sirène", "Andersen"],
      ["Le Petit Prince", "Saint-Exupéry"],
      ["Pinocchio", "Carlo Collodi"],
      ["Arsène Lupin", "Maurice Leblanc"],
    ],
    "Harpagon est l’avare de la pièce de Molière.",
  ],
  [
    "Relie chaque planète à son portrait.",
    [
      ["Mercure", "La plus proche du Soleil"],
      ["Vénus", "La plus chaude"],
      ["Mars", "La planète rouge"],
      ["Jupiter", "La plus grosse"],
      ["Saturne", "Elle a les plus beaux anneaux"],
      ["Uranus", "Elle est couchée sur le côté"],
      ["Neptune", "La plus loin du Soleil"],
    ],
    "L’axe d’Uranus est presque à l’horizontale.",
  ],
  [
    "Relie chaque ville à son surnom.",
    [
      ["Paris", "La Ville lumière"],
      ["Rome", "La Ville éternelle"],
      ["New York", "La Grosse Pomme"],
      ["Venise", "La Sérénissime"],
      ["Toulouse", "La Ville rose"],
      ["Marseille", "La Cité phocéenne"],
      ["Prague", "La Ville aux cent clochers"],
      ["Saint-Malo", "La Cité corsaire"],
    ],
    "Toulouse doit son surnom à ses briques roses.",
  ],
  [
    "Relie chaque souverain à son pays.",
    [
      ["Charlemagne", "Les Francs"],
      ["Ramsès II", "L’Égypte"],
      ["Élisabeth Ire", "L’Angleterre"],
      ["Gustave Vasa", "La Suède"],
      ["Pierre le Grand", "La Russie"],
      ["Atahualpa", "Les Incas"],
      ["Kubilaï Khan", "Les Mongols"],
      ["Jules César", "Rome"],
      ["Harald à la Dent bleue", "Le Danemark"],
    ],
    "Le Bluetooth de nos téléphones porte le nom d’Harald à la Dent bleue.",
  ],
  [
    "De quelle langue vient ce mot ?",
    [
      ["Kayak", "Inuit"],
      ["Robot", "Tchèque"],
      ["Chocolat", "Nahuatl (aztèque)"],
      ["Piano", "Italien"],
      ["Week-end", "Anglais"],
      ["Tsunami", "Japonais"],
      ["Algèbre", "Arabe"],
      ["Vasistas", "Allemand"],
      ["Yaourt", "Turc"],
      ["Ski", "Norvégien"],
      ["Menhir", "Breton"],
    ],
    "« Vasistas » vient de la question allemande « Was ist das ? » : « Qu’est-ce que c’est ? »",
  ],
  [
    "Relie chaque arbre à son fruit.",
    [
      ["Le chêne", "Le gland"],
      ["Le hêtre", "La faîne"],
      ["Le noyer", "La noix"],
      ["Le palmier-dattier", "La datte"],
      ["L’olivier", "L’olive"],
      ["L’églantier", "Le cynorhodon"],
      ["Le châtaignier", "La châtaigne"],
      ["Le prunellier", "La prunelle"],
    ],
    "La faîne du hêtre a trois côtés. Les écureuils en raffolent.",
  ],
  [
    "Relie chaque île à sa mer ou son océan.",
    [
      ["La Corse", "Mer Méditerranée"],
      ["Madagascar", "Océan Indien"],
      ["Hawaï", "Océan Pacifique"],
      ["La Jamaïque", "Mer des Caraïbes"],
      ["Les Açores", "Océan Atlantique"],
      ["Gotland", "Mer Baltique"],
      ["Jersey", "La Manche"],
      ["Le Spitzberg", "Océan Arctique"],
    ],
    "Les Açores sont portugaises, Gotland est suédoise et le Spitzberg est norvégien.",
  ],
];

/* ---- Paniers : [question, paniers, une réserve par panier, explication] ---- */
const plusNets = [
  [
    "Masculin ou féminin ?",
    ["Un", "Une"],
    [
      ["Armistice", "Entracte", "Éloge", "Pétale", "Organe", "Tubercule"],
      ["Azalée", "Ébène", "Écritoire", "Énigme", "Idole", "Nacre"],
    ],
    "On dit un éloge, mais une énigme.",
  ],
  [
    "Pluriel en -s ou en -x ?",
    ["-s", "-x"],
    [
      ["Clou", "Trou", "Fou", "Cou", "Landau", "Pneu", "Bleu"],
      ["Bijou", "Caillou", "Chou", "Genou", "Hibou", "Joujou", "Pou"],
    ],
    "Sept mots en -ou prennent un X. Bleu, pneu et landau, eux, prennent un S.",
  ],
  [
    "On écrit « l’ » ou on garde « le » ?",
    ["L’", "Le"],
    [
      ["Hôtel", "Hiver", "Homme", "Habit", "Horizon", "Hôpital"],
      ["Hibou", "Hérisson", "Homard", "Hamster", "Héros", "Haricot"],
    ],
    "Devant un H aspiré, on ne fait ni liaison ni apostrophe : le haricot, les haricots.",
  ],
  [
    "Nom, verbe ou adjectif ?",
    ["Nom", "Verbe", "Adjectif"],
    [
      ["Montagne", "Courage", "Fenêtre", "Chanson"],
      ["Courir", "Dessiner", "Apprendre", "Rêver"],
      ["Joyeux", "Immense", "Timide", "Fragile"],
    ],
    "Le nom désigne, le verbe raconte, l’adjectif décrit.",
  ],
  [
    "CH comme dans « chat » ou comme dans « chorale » ?",
    ["« chat »", "« chorale »"],
    [
      ["Cheval", "Chocolat", "Chemise", "Architecte", "Chimie"],
      ["Orchestre", "Chrono", "Écho", "Chaos", "Orchidée"],
    ],
    "Quand il se prononce K, le CH vient presque toujours du grec.",
  ],
  [
    "Synonymes de « grand » ou de « petit » ?",
    ["Grand", "Petit"],
    [
      ["Immense", "Gigantesque", "Colossal", "Énorme"],
      ["Minuscule", "Infime", "Microscopique", "Nain"],
    ],
    "« Colossal » vient de « colosse », une statue géante.",
  ],
  [
    "Comment se termine ce mot au féminin ?",
    ["-euse", "-trice"],
    [
      ["Danseur", "Vendeur", "Coiffeur", "Nageur", "Menteur"],
      ["Acteur", "Facteur", "Directeur", "Lecteur", "Inventeur"],
    ],
    "Une actrice, une factrice, mais une danseuse.",
  ],
  [
    "Combien de syllabes à l’oral ?",
    ["Une", "Deux", "Trois"],
    [
      ["Chat", "Roi", "Pont", "Loup"],
      ["Château", "Maison", "Lapin", "Cheval"],
      ["Éléphant", "Cinéma", "Domino", "Kangourou"],
    ],
    "On compte en tapant dans ses mains : châ-teau, deux coups !",
  ],
  [
    "Lettre muette à la fin, ou non ?",
    ["Muette", "Prononcée"],
    [
      ["Tabac", "Estomac", "Fusil", "Trop", "Loup", "Riz"],
      ["Avril", "Parc", "Lac", "Chef", "Ours", "Cap"],
    ],
    "« Tabac » et « estomac » cachent un C que l’on n’entend pas.",
  ],
];
const plusSplits = [
  [
    "Reptile ou amphibien ?",
    ["Reptiles", "Amphibiens"],
    [
      ["Lézard", "Tortue", "Crocodile", "Vipère", "Iguane"],
      ["Grenouille", "Crapaud", "Salamandre", "Triton", "Rainette"],
    ],
    "Les amphibiens ont la peau nue et pondent dans l’eau. Les reptiles ont des écailles.",
  ],
  [
    "Insecte ou non ?",
    ["Insectes", "Autres"],
    [
      ["Fourmi", "Moustique", "Sauterelle", "Scarabée", "Mouche"],
      ["Araignée", "Cloporte", "Scorpion", "Ver de terre", "Escargot"],
    ],
    "Un insecte a toujours six pattes. Le cloporte, cousin des crevettes, en a quatorze.",
  ],
  [
    "Carnivore ou herbivore ?",
    ["Mange des animaux", "Mange des plantes"],
    [
      ["Tigre", "Loutre", "Aigle", "Crocodile", "Phoque"],
      ["Girafe", "Cheval", "Éléphant", "Lapin", "Bison"],
    ],
    "Ceux qui mangent de tout, comme nous, s’appellent des omnivores.",
  ],
  [
    "Amérique du Sud, Afrique ou Asie ?",
    ["Amérique du Sud", "Afrique", "Asie"],
    [
      ["Pérou", "Chili", "Bolivie", "Uruguay"],
      ["Nigeria", "Tanzanie", "Mali", "Namibie"],
      ["Thaïlande", "Laos", "Indonésie", "Corée du Sud"],
    ],
    "La Bolivie est l’un des deux pays d’Amérique du Sud sans accès à la mer, avec le Paraguay.",
  ],
  [
    "Mer ou montagne ?",
    ["Mers", "Montagnes"],
    [
      ["La Baltique", "L’Adriatique", "La Méditerranée", "La Manche"],
      ["Les Andes", "Les Vosges", "L’Himalaya", "Les Carpates"],
    ],
    "L’Himalaya compte tous les sommets de plus de 8 000 mètres, avec la chaîne voisine du Karakoram.",
  ],
  [
    "Antiquité, Moyen Âge ou après 1900 ?",
    ["Antiquité", "Moyen Âge", "Après 1900"],
    [
      ["Jules César", "Cléopâtre", "Le Colisée", "Alexandre le Grand"],
      ["Jeanne d’Arc", "Charlemagne", "Saint Louis", "Guillaume le Conquérant"],
      ["Édith Piaf", "La télévision", "Le Web", "Le premier pas sur la Lune"],
    ],
    "Le Moyen Âge dure environ mille ans, du Vᵉ au XVᵉ siècle.",
  ],
  [
    "Écrivain, peintre ou savant ?",
    ["Écrivains", "Peintres", "Savants"],
    [
      ["Molière", "Colette", "George Sand", "Jules Verne"],
      ["Cézanne", "Frida Kahlo", "Matisse", "Botticelli"],
      ["Marie Curie", "Galilée", "Newton", "Darwin"],
    ],
    "George Sand est une femme : elle s’appelait Aurore Dupin.",
  ],
  [
    "Roche ou métal ?",
    ["Roches", "Métaux"],
    [
      ["Granite", "Marbre", "Craie", "Ardoise", "Basalte"],
      ["Fer", "Aluminium", "Cuivre", "Étain", "Nickel"],
    ],
    "Le basalte est de la lave refroidie.",
  ],
  [
    "Légume racine, feuille ou fruit ?",
    ["Racine", "Feuille", "Fruit"],
    [
      ["Carotte", "Navet", "Radis", "Betterave"],
      ["Laitue", "Épinard", "Chou", "Oseille"],
      ["Courgette", "Aubergine", "Concombre", "Poivron"],
    ],
    "Pour un botaniste, tout ce qui contient les graines est un fruit, même la courgette.",
  ],
  [
    "Instrument à cordes frottées ou pincées ?",
    ["Frottées", "Pincées"],
    [
      ["Violon", "Alto", "Violoncelle", "Contrebasse"],
      ["Guitare", "Harpe", "Mandoline", "Banjo", "Luth"],
    ],
    "On frotte les cordes avec un archet. On peut aussi, de temps en temps, les pincer.",
  ],
  [
    "Seul ou en équipe ?",
    ["Chacun pour soi", "En équipe"],
    [
      ["Golf", "Ski alpin", "Saut à la perche", "Marathon"],
      ["Rugby", "Handball", "Volley-ball", "Water-polo", "Basket-ball"],
    ],
    "Au rugby à XV, chaque équipe aligne quinze joueurs.",
  ],
  [
    "Qui vit au nord, qui vit au sud ?",
    ["Près du pôle Nord", "Près du pôle Sud"],
    [
      ["Ours polaire", "Morse", "Narval", "Renard arctique", "Renne"],
      ["Manchot empereur", "Manchot Adélie", "Léopard de mer", "Phoque de Weddell"],
    ],
    "Le mot « arctique » vient du grec « arktos », l’ours.",
  ],
];

/* ---- L’intrus : [famille, intrus avec leur raison, ce qui unit la famille] ---- */
const plusOuts = [
  [
    ["Bijou", "Caillou", "Genou", "Hibou", "Chou", "Pou"],
    [
      ["Clou", "Clou prend un S au pluriel : des clous."],
      ["Trou", "Trou prend un S au pluriel : des trous."],
      ["Kangourou", "Kangourou prend un S au pluriel : des kangourous."],
    ],
    "Les autres prennent un X au pluriel.",
  ],
  [
    ["Cheval", "Journal", "Animal", "Hôpital", "Canal", "Bocal"],
    [
      ["Bal", "On dit des bals."],
      ["Carnaval", "On dit des carnavals."],
      ["Festival", "On dit des festivals."],
      ["Chacal", "On dit des chacals."],
    ],
    "Les autres font leur pluriel en -aux.",
  ],
  [
    ["Joli", "Magnifique", "Superbe", "Ravissant", "Splendide"],
    [
      ["Affreux", "Affreux veut dire très laid."],
      ["Hideux", "Hideux veut dire très laid."],
      ["Immense", "Immense parle de la taille."],
    ],
    "Les autres veulent dire « beau ».",
  ],
  [
    ["Courir", "Galoper", "Filer", "Foncer", "Se hâter"],
    [
      ["Flâner", "Flâner, c’est se promener sans se presser."],
      ["Traîner", "Traîner, c’est aller lentement."],
    ],
    "Les autres parlent de vitesse.",
  ],
  [
    ["Château", "Bateau", "Cadeau", "Manteau", "Gâteau"],
    [
      ["Boyau", "Boyau s’écrit sans E."],
      ["Tuyau", "Tuyau s’écrit sans E."],
      ["Noyau", "Noyau s’écrit sans E."],
    ],
    "Les autres finissent par -eau.",
  ],
  [
    ["Lundi", "Mardi", "Jeudi", "Samedi", "Vendredi"],
    [
      ["Midi", "Midi est une heure."],
      ["Après-midi", "L’après-midi est un moment de la journée."],
    ],
    "Les autres sont des jours de la semaine.",
  ],
  [
    ["Je", "Tu", "Il", "Nous", "Elles"],
    [
      ["Mais", "« Mais » est une conjonction."],
      ["Avec", "« Avec » est une préposition."],
    ],
    "Les autres sont des pronoms personnels.",
  ],
  [
    ["Mais", "Ou", "Et", "Donc", "Or", "Ni"],
    [
      ["Dans", "« Dans » est une préposition."],
      ["Pour", "« Pour » est une préposition."],
    ],
    "Les autres, avec « car », forment la phrase : mais où est donc Ornicar ?",
  ],
  [
    ["Main", "Voix", "Souris", "Noix", "Forêt"],
    [
      ["Nez", "On dit un nez."],
      ["Poids", "On dit un poids."],
      ["Toit", "On dit un toit."],
    ],
    "Les autres mots sont féminins.",
  ],
  [
    ["Éveil", "Soleil", "Réveil", "Orteil", "Conseil"],
    [
      ["Abeille", "Abeille finit par -eille."],
      ["Oreille", "Oreille finit par -eille."],
      ["Corbeille", "Corbeille finit par -eille."],
    ],
    "Les autres sont masculins et finissent par -eil.",
  ],
  [
    ["Circuit", "Nuit", "Fruit", "Bruit", "Minuit"],
    [
      ["Pluie", "Pluie finit par -uie."],
      ["Parapluie", "Parapluie finit par -uie."],
      ["Suie", "Suie finit par -uie."],
    ],
    "Les autres mots finissent par -uit.",
  ],
];
const plusOdds = [
  [
    ["La Seine", "La Loire", "Le Rhône", "La Garonne", "Le Rhin"],
    [
      ["Le Léman", "Le Léman est un lac."],
      ["Le mont Blanc", "Le mont Blanc est une montagne."],
    ],
    "Les autres sont des fleuves.",
  ],
  [
    ["Etna", "Vésuve", "Stromboli", "Fuji", "Krakatoa"],
    [
      ["Everest", "L’Everest n’est pas un volcan."],
      ["Mont Blanc", "Le mont Blanc n’est pas un volcan."],
      ["Cervin", "Le Cervin n’est pas un volcan."],
    ],
    "Les autres sont des volcans.",
  ],
  [
    ["Suisse", "Autriche", "Hongrie", "Luxembourg", "Slovaquie"],
    [
      ["Portugal", "Le Portugal donne sur l’océan Atlantique."],
      ["Grèce", "La Grèce a des milliers de kilomètres de côtes."],
      ["Pologne", "La Pologne donne sur la mer Baltique."],
    ],
    "Les autres pays n’ont pas accès à la mer.",
  ],
  [
    ["Mozart", "Beethoven", "Bach", "Chopin", "Debussy"],
    [
      ["Rembrandt", "Rembrandt était peintre."],
      ["Molière", "Molière écrivait des pièces de théâtre."],
      ["Galilée", "Galilée était savant."],
    ],
    "Les autres sont des compositeurs.",
  ],
  [
    ["Truite", "Sardine", "Requin", "Hippocampe", "Thon"],
    [
      ["Dauphin", "Le dauphin est un mammifère."],
      ["Pieuvre", "La pieuvre est un mollusque."],
      ["Crevette", "La crevette est un crustacé."],
    ],
    "Les autres sont des poissons.",
  ],
  [
    ["Araignée", "Scorpion", "Tique", "Acarien"],
    [
      ["Fourmi", "La fourmi est un insecte à six pattes."],
      ["Puce", "La puce est un insecte à six pattes."],
      ["Coccinelle", "La coccinelle est un insecte à six pattes."],
    ],
    "Les autres ont huit pattes : ce sont des arachnides.",
  ],
  [
    ["Souris", "Écureuil", "Castor", "Hamster", "Marmotte"],
    [
      ["Hérisson", "Le hérisson mange des insectes et n’est pas un rongeur."],
      ["Taupe", "La taupe mange des vers et n’est pas un rongeur."],
      ["Lapin", "Le lapin a deux dents de plus en haut : c’est un lagomorphe, comme le lièvre."],
    ],
    "Les autres sont des rongeurs.",
  ],
  [
    ["Belle-Île", "Ouessant", "Groix", "Bréhat", "Molène"],
    [
      ["Noirmoutier", "Noirmoutier est en Vendée."],
      ["Oléron", "Oléron est en Charente-Maritime."],
      ["Porquerolles", "Porquerolles est en Méditerranée."],
    ],
    "Les autres sont des îles bretonnes.",
  ],
  [
    ["Texas", "Californie", "Floride", "Alaska", "Nevada"],
    [
      ["Ontario", "L’Ontario est une province du Canada."],
      ["Québec", "Le Québec est une province du Canada."],
      ["Chicago", "Chicago est une ville."],
    ],
    "Les autres sont des États des États-Unis.",
  ],
  [
    ["Mistral", "Tramontane", "Sirocco", "Alizé"],
    [
      ["Cumulus", "Le cumulus est un nuage."],
      ["Geyser", "Le geyser est un jet d’eau chaude."],
      ["Lagon", "Le lagon est une étendue d’eau."],
    ],
    "Les autres sont des vents.",
  ],
  [
    ["Valse", "Tango", "Polka", "Salsa", "Gavotte"],
    [
      ["Sonate", "La sonate est un morceau de musique qui ne se danse pas."],
      ["Fresque", "La fresque est une peinture sur un mur."],
    ],
    "Les autres sont des danses.",
  ],
  [
    ["Danois", "Suédois", "Norvégien", "Islandais", "Féroïen"],
    [
      ["Finnois", "Le finnois est parent de l’estonien."],
      ["Breton", "Le breton est une langue celtique."],
      ["Hongrois", "Le hongrois est un lointain cousin du finnois."],
    ],
    "Les autres langues descendent de celle des Vikings.",
  ],
  [
    ["Notre-Dame", "La Sainte-Chapelle", "Le Panthéon", "Le Louvre"],
    [
      ["Le Colisée", "Le Colisée est à Rome."],
      ["Le mont Saint-Michel", "Le mont Saint-Michel est en Normandie."],
      ["Le pont du Gard", "Le pont du Gard est dans le Gard, près de Nîmes."],
    ],
    "Les autres monuments sont à Paris.",
  ],
  [
    ["Triangle", "Carré", "Losange", "Hexagone"],
    [
      ["Cube", "Le cube est un volume, pas une figure plate."],
      ["Sphère", "La sphère est un volume, pas une figure plate."],
      ["Pyramide", "La pyramide est un volume, pas une figure plate."],
    ],
    "Les autres sont des figures plates.",
  ],
  [
    ["Laine", "Soie", "Mohair", "Cachemire"],
    [
      ["Coton", "Le coton vient d’une plante."],
      ["Lin", "Le lin vient d’une plante."],
      ["Nylon", "Le nylon est fabriqué par l’industrie."],
    ],
    "Les autres matières viennent d’un animal.",
  ],
];

/* ---- Plusieurs réponses : [question, bonnes, mauvaises, explication] ---- */
const plusTicks = [
  [
    "Lesquels de ces pays touchent la Méditerranée ?",
    ["Italie", "Grèce", "Égypte", "Maroc", "Turquie", "Tunisie"],
    ["Portugal", "Suisse", "Bulgarie", "Norvège"],
    "Le Portugal donne seulement sur l’Atlantique.",
  ],
  [
    "Lesquels de ces pays sont des îles, sans voisin par la terre ?",
    ["Islande", "Japon", "Madagascar", "Nouvelle-Zélande", "Jamaïque"],
    ["Portugal", "Danemark", "Corée du Sud", "Vietnam"],
    "Le Danemark touche l’Allemagne.",
  ],
  [
    "Dans lesquels de ces pays l’allemand est-il langue officielle ?",
    ["Allemagne", "Autriche", "Suisse", "Liechtenstein"],
    ["Danemark", "Hongrie", "Pologne", "Suède"],
    "La Suisse a quatre langues : l’allemand, le français, l’italien et le romanche.",
  ],
  [
    "Dans lesquels de ces pays parle-t-on officiellement portugais ?",
    ["Portugal", "Brésil", "Angola", "Mozambique", "Cap-Vert"],
    ["Mexique", "Argentine", "Maroc", "Espagne"],
    "Le Brésil compte à lui seul plus de 200 millions d’habitants.",
  ],
  [
    "Lesquels de ces animaux sont des reptiles ?",
    ["Tortue", "Lézard", "Vipère", "Crocodile", "Caméléon"],
    ["Salamandre", "Grenouille", "Anguille", "Escargot"],
    "La salamandre et la grenouille sont des amphibiens, l’anguille est un poisson.",
  ],
  [
    "Lesquels de ces animaux sont des félins ?",
    ["Lynx", "Puma", "Panthère", "Guépard", "Chat"],
    ["Hyène", "Loup", "Renard", "Belette"],
    "Le loup et le renard sont des canidés, comme le chien.",
  ],
  [
    "Lesquels de ces animaux dorment presque tout l’hiver ?",
    ["Marmotte", "Hérisson", "Loir", "Chauve-souris"],
    ["Renard", "Lièvre", "Mésange", "Sanglier"],
    "Pendant ce long sommeil, leur cœur bat très lentement.",
  ],
  [
    "Lesquels de ces peintres sont impressionnistes ?",
    ["Claude Monet", "Auguste Renoir", "Berthe Morisot", "Camille Pissarro"],
    ["Léonard de Vinci", "Pablo Picasso", "Rembrandt", "Salvador Dalí"],
    "Ils peignaient souvent dehors, pour saisir la lumière.",
  ],
  [
    "Lesquels de ces romans sont de Jules Verne ?",
    ["L’Île mystérieuse", "Michel Strogoff", "Voyage au centre de la Terre", "Cinq semaines en ballon"],
    ["Les Misérables", "L’Île au trésor", "Le Comte de Monte-Cristo", "Germinal"],
    "« L’Île au trésor » est de l’Écossais Stevenson.",
  ],
  [
    "Lesquelles de ces œuvres sont de Victor Hugo ?",
    ["Les Misérables", "Notre-Dame de Paris", "Hernani", "Les Contemplations"],
    ["Madame Bovary", "Le Rouge et le Noir", "Candide", "Les Fleurs du mal"],
    "« Madame Bovary » est de Flaubert, « Candide » de Voltaire.",
  ],
  [
    "Lesquelles de ces villes sont des capitales ?",
    ["Lima", "Bogota", "Santiago", "Quito", "Montevideo"],
    ["São Paulo", "Rio de Janeiro", "Guayaquil", "Medellín"],
    "Quito se trouve à 2 850 mètres d’altitude.",
  ],
  [
    "Lesquels de ces instruments sont des bois de l’orchestre ?",
    ["Clarinette", "Hautbois", "Basson", "Flûte traversière"],
    ["Trompette", "Tuba", "Trombone", "Violon"],
    "La flûte est en métal aujourd’hui, mais elle reste dans la famille des bois.",
  ],
  [
    "Lesquels de ces aliments viennent d’Amérique ?",
    ["Tomate", "Maïs", "Cacao", "Pomme de terre", "Piment"],
    ["Riz", "Blé", "Carotte", "Café"],
    "Le café vient d’Afrique, le riz d’Asie.",
  ],
  [
    "Lesquels de ces nombres sont premiers ?",
    ["2", "13", "29", "31", "47"],
    ["9", "21", "39", "51", "1"],
    "51, c’est 3 × 17, et 39, c’est 3 × 13. Le nombre 1 n’est pas premier.",
  ],
  [
    "Lesquels de ces monuments sont à Paris ?",
    ["L’Arc de triomphe", "Le Louvre", "Le Panthéon", "Le Sacré-Cœur"],
    ["Le pont du Gard", "Le château de Chambord", "Le palais des Papes", "Le Mont-Saint-Michel"],
    "Le palais des Papes est à Avignon.",
  ],
  [
    "Lesquels de ces cours d’eau se jettent dans la mer ?",
    ["Loire", "Seine", "Rhône", "Somme", "Adour"],
    ["Marne", "Allier", "Saône", "Moselle"],
    "Un fleuve va jusqu’à la mer. Une rivière rejoint un autre cours d’eau.",
  ],
  [
    "Lesquelles de ces lunes tournent autour de Jupiter ?",
    ["Io", "Europe", "Ganymède", "Callisto"],
    ["Titan", "Triton", "Phobos", "La Lune"],
    "Galilée les a vues en 1610 avec sa lunette.",
  ],
  [
    "Lesquelles de ces inventions viennent de Chine ?",
    ["Le papier", "La boussole", "La poudre à canon", "La porcelaine"],
    ["Le téléphone", "La montgolfière", "La pile électrique", "L’alphabet latin"],
    "En Chine, on fabriquait du papier il y a environ deux mille ans.",
  ],
  [
    "Lesquels de ces héros viennent des légendes grecques ?",
    ["Ulysse", "Achille", "Persée", "Thésée"],
    ["Thor", "Lancelot", "Siegfried", "Sindbad"],
    "Thor vient du Nord, et Lancelot des légendes du roi Arthur.",
  ],
  [
    "Lesquels de ces oiseaux partent passer l’hiver en Afrique ?",
    ["Hirondelle", "Coucou", "Martinet", "Cigogne blanche"],
    ["Moineau", "Pie", "Pigeon des villes", "Mésange"],
    "Certaines cigognes passent désormais l’hiver en Espagne ou en France.",
  ],
  [
    "Lesquels de ces objets flottent sur l’eau ?",
    ["Un bouchon de liège", "Un glaçon", "Une pomme", "Une bougie"],
    ["Une clé", "Un caillou", "Une pièce", "Une bille de verre"],
    "La pomme flotte car elle contient environ un quart d’air.",
  ],
  [
    "Lesquels de ces nombres sont des multiples de 7 ?",
    ["21", "42", "63", "84", "91"],
    ["27", "48", "54", "72", "96"],
    "91, c’est 7 × 13 : il trompe beaucoup de monde.",
  ],
  [
    "Lesquels de ces verbes sont du troisième groupe ?",
    ["Prendre", "Partir", "Voir", "Boire", "Mettre"],
    ["Finir", "Grandir", "Chanter", "Choisir"],
    "« Finir » donne « nous finissons » : il est du deuxième groupe.",
  ],
  [
    "Lesquels de ces mots sont bien écrits ?",
    ["Accueil", "Parmi", "Langage", "Cauchemar"],
    ["Accueuil", "Parmis", "Language", "Cauchemard"],
    "« Language », avec un U, est le mot anglais.",
  ],
];

/* ---- Plus ou moins : [question, unité, éléments à tirer, explication] ---- */
const plusRanks = [
  [
    "Combien pèse cet animal ?",
    "kg",
    [
      ["Chat", 4],
      ["Renard", 7],
      ["Loup", 40],
      ["Lion", 190],
      ["Cheval de selle", 500],
      ["Rhinocéros blanc", 2200],
      ["Éléphant d’Afrique", 6000],
      ["Baleine bleue", 150000],
    ],
    "Poids moyens d’un adulte, arrondis.",
  ],
  [
    "À quelle vitesse peut-il aller ?",
    "km/h",
    [
      ["Tortue terrestre", 0.5],
      ["Marcheur", 5],
      ["Cycliste du dimanche", 18],
      ["Lièvre", 70],
      ["Guépard", 110],
      ["Faucon pèlerin en piqué", 300],
    ],
    "Vitesses arrondies. En piqué, le faucon pèlerin bat tous les animaux.",
  ],
  [
    "Combien de temps dure la gestation ?",
    "jours",
    [
      ["Souris", 20],
      ["Lapin", 31],
      ["Chat", 65],
      ["Cochon", 115],
      ["Brebis", 150],
      ["Vache", 285],
      ["Cheval", 340],
      ["Éléphant", 660],
    ],
    "Durées moyennes. L’éléphanteau se fait attendre presque deux ans.",
  ],
  [
    "Quelle est la profondeur maximale ?",
    "m",
    [
      ["Manche", 170],
      ["Lac Léman", 310],
      ["Lac Baïkal", 1640],
      ["Mer Méditerranée", 5100],
      ["Fosse des Mariannes", 10900],
      ["Loch Ness", 230],
    ],
    "Nombres arrondis. La fosse des Mariannes est l’endroit le plus profond des océans.",
  ],
  [
    "À quelle distance de Paris, à vol d’oiseau ?",
    "km",
    [
      ["Bruxelles", 265],
      ["Marseille", 660],
      ["Madrid", 1050],
      ["Athènes", 2100],
      ["Le Caire", 3200],
      ["New York", 5840],
      ["Tokyo", 9700],
      ["Sydney", 17000],
    ],
    "Distances arrondies, en ligne droite.",
  ],
  [
    "Quelle est la surface de ce lac ?",
    "km²",
    [
      ["Lac Supérieur", 82000],
      ["Lac Ontario", 19000],
      ["Lac Baïkal", 31500],
      ["Lac Titicaca", 8400],
      ["Lac Léman", 580],
      ["Lac d’Annecy", 27],
    ],
    "Surfaces arrondies. Le lac Baïkal est le plus profond du monde.",
  ],
  [
    "Quelle est la surface de cette île ?",
    "km²",
    [
      ["Groenland", 2166000],
      ["Nouvelle-Guinée", 786000],
      ["Madagascar", 587000],
      ["Grande-Bretagne", 209000],
      ["Islande", 103000],
      ["Sicile", 25700],
      ["Corse", 8700],
      ["Belle-Île", 85],
    ],
    "Surfaces arrondies. Le Groenland est la plus grande île du monde.",
  ],
  [
    "Quelle est son année de naissance ? Plus tard, c’est plus.",
    "",
    [
      ["Léonard de Vinci", 1452],
      ["Galilée", 1564],
      ["Molière", 1622],
      ["Mozart", 1756],
      ["Victor Hugo", 1802],
      ["Marie Curie", 1867],
      ["Édith Piaf", 1915],
    ],
    "Mozart est mort onze ans avant la naissance de Victor Hugo.",
  ],
  [
    "De quand date cette invention ? Plus tard, c’est plus.",
    "",
    [
      ["Montgolfière", 1783],
      ["Saxophone", 1846],
      ["Téléphone", 1876],
      ["Cinématographe", 1895],
      ["Pénicilline", 1928],
      ["Transistor", 1947],
      ["Web", 1989],
    ],
    "Il y a moins d’un siècle entre le téléphone de Bell et le premier pas sur la Lune.",
  ],
  [
    "À quelle température ?",
    "°C",
    [
      ["Glace qui fond", 0],
      ["Corps humain", 37],
      ["Eau qui bout", 100],
      ["Four à pizza", 400],
      ["Or qui fond", 1064],
      ["Surface du Soleil", 5500],
      ["Azote liquide", -196],
    ],
    "Températures au niveau de la mer, certaines arrondies.",
  ],
  [
    "Combien de temps la lumière met-elle pour arriver ici ?",
    "secondes",
    [
      ["Depuis la Lune", 1.3],
      ["Depuis le Soleil", 500],
      ["Depuis Jupiter, au plus près", 1960],
      ["Depuis Neptune, au plus près", 14400],
    ],
    "Temps arrondis. La lumière fait 300 000 km par seconde.",
  ],
  [
    "Combien de calories dans 100 grammes ?",
    "kcal",
    [
      ["Concombre", 15],
      ["Pomme", 54],
      ["Pain", 260],
      ["Chocolat noir", 560],
      ["Huile d’olive", 900],
    ],
    "Valeurs moyennes. Le concombre est presque entièrement fait d’eau.",
  ],
  [
    "Quelle longueur, d’un bout à l’autre ?",
    "m",
    [
      ["Terrain de tennis", 23.8],
      ["Piscine olympique", 50],
      ["Terrain de football", 105],
      ["Tour de piste", 400],
      ["Pont du Golden Gate", 2737],
      ["Tunnel sous la Manche", 50500],
    ],
    "Le terrain de football des grands matchs mesure 105 mètres sur 68.",
  ],
  [
    "Quelle taille à l’âge adulte ?",
    "cm",
    [
      ["Coccinelle", 0.7],
      ["Souris, sans la queue", 9],
      ["Chat, sans la queue", 46],
      ["Manchot empereur", 115],
      ["Girafe", 500],
      ["Baleine bleue", 2600],
    ],
    "Tailles moyennes, arrondies.",
  ],
];
const plusTallies = [
  [
    "Combien y en a-t-il ?",
    "",
    [
      ["Lettres de l’alphabet", 26],
      ["Touches d’un piano", 88],
      ["Cases d’un échiquier", 64],
      ["Cartes d’un jeu complet, sans joker", 52],
      ["Étoiles du drapeau européen", 12],
      ["Pièces d’un jeu d’échecs", 32],
    ],
    "L’échiquier a 8 rangées de 8 cases.",
  ],
  [
    "Combien de côtés ou de faces ?",
    "",
    [
      ["Triangle", 3],
      ["Carré", 4],
      ["Pentagone", 5],
      ["Dé à jouer", 6],
      ["Octogone", 8],
      ["Dodécagone", 12],
    ],
    "« Dodéca » veut dire douze en grec.",
  ],
  [
    "Combien de minutes ?",
    "minutes",
    [
      ["Une heure", 60],
      ["Un quart d’heure", 15],
      ["Une mi-temps de football", 45],
      ["Une journée", 1440],
      ["Une semaine", 10080],
      ["300 secondes", 5],
      ["Deux heures et demie", 150],
    ],
    "Une journée, c’est 24 × 60 minutes.",
  ],
  [
    "Quel nombre romain vaut le plus ?",
    "",
    [
      ["IX", 9],
      ["XIV", 14],
      ["XL", 40],
      ["LX", 60],
      ["XC", 90],
      ["CD", 400],
      ["D", 500],
      ["M", 1000],
    ],
    "I vaut 1, V vaut 5, X vaut 10, L vaut 50, C vaut 100, D vaut 500 et M vaut 1 000.",
  ],
];
// Les mots comptés lettre par lettre : la réponse est calculée, elle ne peut pas se tromper.
const plusLengths = [
  "Roi",
  "Lune",
  "Hiver",
  "Maison",
  "Château",
  "Papillon",
  "Crocodile",
  "Parapluie",
  "Bibliothèque",
  "Hippopotame",
  "Extraordinaire",
  "Anticonstitutionnellement",
  "Chat",
  "Forêt",
  "Fenêtre",
  "Chocolat",
  "Grenouille",
  "Chrysanthème",
];

/* ---- Le tour du monde : [question, bonne réponse puis trois fausses, explication] ---- */
const plusAsks = {
  geo: [
    [
      "Quel est le plus grand océan du monde ?",
      ["Le Pacifique", "L’Atlantique", "L’océan Indien", "L’océan Arctique"],
      "Il couvre près d’un tiers de la planète.",
    ],
    [
      "Quelle est la capitale de l’Australie ?",
      ["Canberra", "Sydney", "Melbourne", "Perth"],
      "On l’a choisie pour ne pas trancher entre Sydney et Melbourne.",
    ],
    [
      "Quelles montagnes séparent la France de l’Espagne ?",
      ["Les Pyrénées", "Les Alpes", "Les Vosges", "Les Carpates"],
      "L’Andorre se cache au milieu.",
    ],
    [
      "Quel détroit sépare l’Espagne du Maroc ?",
      ["Gibraltar", "Le Bosphore", "Magellan", "Béring"],
      "Il mesure environ 14 km à l’endroit le plus étroit.",
    ],
    [
      "Dans quel pays se trouve le Machu Picchu ?",
      ["Le Pérou", "Le Mexique", "Le Chili", "La Colombie"],
      "Les Incas l’ont bâti au XVᵉ siècle.",
    ],
    [
      "Dans quel pays se trouvent les temples d’Angkor ?",
      ["Le Cambodge", "La Thaïlande", "L’Inde", "Le Népal"],
      "Ils figurent sur le drapeau du pays.",
    ],
    [
      "Quel lac est le plus profond du monde ?",
      ["Le Baïkal", "Le Léman", "Le Victoria", "Le Titicaca"],
      "Ce lac de Sibérie dépasse 1 600 mètres de fond.",
    ],
    [
      "Sur quel continent se trouve le désert de Gobi ?",
      ["L’Asie", "L’Afrique", "L’Océanie", "L’Amérique"],
      "Entre la Mongolie et la Chine. L’hiver, il y gèle très fort.",
    ],
    [
      "Quel volcan a enseveli Pompéi ?",
      ["Le Vésuve", "L’Etna", "Le Stromboli", "Le Santorin"],
      "C’était en l’an 79, près de Naples.",
    ],
    [
      "Quelle est la capitale de la Nouvelle-Zélande ?",
      ["Wellington", "Auckland", "Christchurch", "Hobart"],
      "Auckland est pourtant bien plus peuplée.",
    ],
    [
      "Quel pays occupe la même île que la République dominicaine ?",
      ["Haïti", "Cuba", "La Jamaïque", "Les Bahamas"],
      "L’île s’appelle Hispaniola.",
    ],
    [
      "Dans quel pays se trouve la ville de Tombouctou ?",
      ["Le Mali", "Le Maroc", "Le Sénégal", "L’Égypte"],
      "Elle gardait de précieux manuscrits, aux portes du Sahara.",
    ],
    [
      "Quelle est la capitale de l’Estonie ?",
      ["Tallinn", "Riga", "Vilnius", "Helsinki"],
      "Riga est en Lettonie, Vilnius en Lituanie.",
    ],
    [
      "À quel pays appartiennent les Açores ?",
      ["Au Portugal", "À l’Espagne", "À la France", "À l’Italie"],
      "Neuf îles volcaniques, au milieu de l’Atlantique.",
    ],
    [
      "Quel pays est entièrement entouré par l’Afrique du Sud ?",
      ["Le Lesotho", "Le Botswana", "La Namibie", "Le Zimbabwe"],
      "Ses terres sont toutes à plus de 1 000 mètres d’altitude.",
    ],
    ["Quel fleuve traverse Budapest ?", ["Le Danube", "Le Rhin", "L’Elbe", "La Volga"], "Il sépare Buda de Pest."],
    [
      "Quelle mer se trouve entre l’Italie et la Croatie ?",
      ["L’Adriatique", "La mer Noire", "La Baltique", "La mer Égée"],
      "Venise se trouve tout au nord.",
    ],
    [
      "Dans quelle ville se trouve le Kremlin de la place Rouge ?",
      ["Moscou", "Saint-Pétersbourg", "Prague", "Varsovie"],
      "« Kremlin » veut dire forteresse.",
    ],
    [
      "Quel pays a la forme d’une botte ?",
      ["L’Italie", "La Grèce", "La Norvège", "La Croatie"],
      "La Sicile est juste devant la pointe.",
    ],
    [
      "Quelle ligne imaginaire partage la Terre en deux moitiés, nord et sud ?",
      ["L’équateur", "Le tropique du Cancer", "Le méridien de Greenwich", "Le cercle polaire"],
      "Elle mesure environ 40 075 km.",
    ],
    [
      "Quelle est la capitale du Maroc ?",
      ["Rabat", "Casablanca", "Marrakech", "Fès"],
      "Casablanca est plus grande, mais Rabat est la capitale.",
    ],
    [
      "Quel pays compte des milliers de lacs et une ville nommée Tampere ?",
      ["La Finlande", "L’Irlande", "La Suisse", "L’Estonie"],
      "On la surnomme le pays des mille lacs. Il y en a bien plus !",
    ],
    [
      "Quel canal relie la Méditerranée à la mer Rouge ?",
      ["Le canal de Suez", "Le canal de Panama", "Le canal de Corinthe", "Le canal du Midi"],
      "Il a ouvert en 1869.",
    ],
    [
      "Dans quel pays peut-on visiter Petra, la cité rose taillée dans la roche ?",
      ["La Jordanie", "L’Égypte", "La Turquie", "Le Maroc"],
      "Les Nabatéens l’ont bâtie il y a plus de 2 000 ans.",
    ],
  ],
  nature: [
    [
      "Quel est l’animal le plus rapide à la course ?",
      ["Le guépard", "Le lion", "Le lièvre", "Le cheval"],
      "Il ne tient sa vitesse que quelques centaines de mètres.",
    ],
    [
      "Quel oiseau pond le plus gros œuf ?",
      ["L’autruche", "L’aigle", "Le cygne", "L’oie"],
      "Il pèse autour d’un kilo et demi.",
    ],
    [
      "Que mange surtout le panda géant ?",
      ["Du bambou", "Des fourmis", "Du poisson", "De l’écorce"],
      "Il y passe une douzaine d’heures par jour.",
    ],
    [
      "Quel animal brame en automne ?",
      ["Le cerf", "Le sanglier", "Le loup", "Le renard"],
      "On l’entend à des kilomètres dans la forêt.",
    ],
    [
      "Quel conifère perd ses aiguilles en hiver ?",
      ["Le mélèze", "Le sapin", "L’épicéa", "Le pin"],
      "Avant de tomber, elles deviennent dorées.",
    ],
    [
      "Quel mammifère est couvert d’écailles ?",
      ["Le pangolin", "Le tatou", "Le hérisson", "Le castor"],
      "Le tatou, lui, porte une carapace de plaques osseuses.",
    ],
    [
      "Quelle plante referme ses feuilles sur les insectes ?",
      ["La dionée", "L’ortie", "Le houx", "Le muguet"],
      "On l’appelle aussi attrape-mouche.",
    ],
    [
      "Combien de bras une pieuvre a-t-elle ?",
      ["Huit", "Six", "Dix", "Douze"],
      "Chacun sait presque se débrouiller tout seul.",
    ],
    [
      "Avec quelle plante fabrique-t-on le tofu ?",
      ["Le soja", "Le riz", "Le maïs", "Le blé"],
      "On fait cailler du lait de soja.",
    ],
    [
      "Quel gaz les plantes prennent-elles dans l’air pour grandir ?",
      ["Le gaz carbonique", "L’hélium", "L’azote", "Le méthane"],
      "Avec lui, l’eau et la lumière, elles fabriquent leur sucre.",
    ],
    [
      "Quel félin est le plus grand d’Amérique ?",
      ["Le jaguar", "Le puma", "Le lynx", "L’ocelot"],
      "Il nage très bien et chasse même des caïmans.",
    ],
    [
      "Quel animal laisse une trace brillante derrière lui ?",
      ["L’escargot", "La fourmi", "Le lézard", "La taupe"],
      "Son mucus l’aide à glisser sans se blesser.",
    ],
    [
      "Où grandit le petit du kangourou ?",
      ["Dans une poche", "Dans un œuf", "Dans un terrier", "Dans un nid"],
      "À la naissance, il est gros comme un haricot.",
    ],
    [
      "Quel oiseau construit son nid avec de la boue, sous les toits ?",
      ["L’hirondelle", "Le moineau", "Le corbeau", "La mésange"],
      "Il lui faut des centaines de petites boulettes.",
    ],
    [
      "Quel animal peut tourner chaque œil de son côté ?",
      ["Le caméléon", "Le hibou", "Le chat", "La grenouille"],
      "Il surveille ainsi devant et derrière à la fois.",
    ],
    [
      "À quoi servent les moustaches du chat ?",
      ["À sentir son chemin", "À entendre", "À nager", "À goûter"],
      "Elles l’aident à savoir s’il peut passer.",
    ],
    [
      "Quel arbre est le symbole du Liban ?",
      ["Le cèdre", "L’olivier", "Le palmier", "Le cyprès"],
      "Il est dessiné au milieu du drapeau.",
    ],
    [
      "Quel animal porte ses bois, puis les perd chaque année ?",
      ["Le cerf", "Le taureau", "Le bouc", "Le rhinocéros"],
      "Les cornes, elles, restent toute la vie.",
    ],
    [
      "Comment s’appelle un groupe de loups ?",
      ["Une meute", "Un essaim", "Un banc", "Une couvée"],
      "C’est souvent une famille : les parents et leurs petits.",
    ],
    [
      "Quel fruit sec vient du châtaignier ?",
      ["La châtaigne", "La noisette", "L’amande", "Le gland"],
      "Sa coque piquante s’appelle une bogue.",
    ],
    [
      "Quelle partie de la carotte mange-t-on ?",
      ["La racine", "La fleur", "Le fruit", "L’écorce"],
      "Elle y garde son sucre pour l’année suivante.",
    ],
    [
      "D’où vient la soie ?",
      ["Du cocon d’un papillon", "De la laine d’un mouton", "D’une fleur", "De l’écorce d’un arbre"],
      "Une chenille, le ver à soie, le file d’un seul long fil.",
    ],
  ],
  science: [
    [
      "Combien de planètes compte le système solaire ?",
      ["Huit", "Sept", "Neuf", "Dix"],
      "Pluton est une planète naine depuis 2006.",
    ],
    [
      "Quel gaz forme la plus grande partie de l’air ?",
      ["L’azote", "L’oxygène", "Le gaz carbonique", "L’hydrogène"],
      "Environ 78 %, contre 21 % d’oxygène.",
    ],
    [
      "Quel gaz fait voler les ballons de fête ?",
      ["L’hélium", "L’oxygène", "L’azote", "Le néon"],
      "Il est bien plus léger que l’air.",
    ],
    [
      "Quel est l’os le plus long du corps humain ?",
      ["Le fémur", "Le tibia", "L’humérus", "La clavicule"],
      "C’est l’os de la cuisse.",
    ],
    [
      "Quels organes filtrent le sang et fabriquent l’urine ?",
      ["Les reins", "Les poumons", "Les muscles", "Les yeux"],
      "Ils filtrent tout notre sang des dizaines de fois par jour.",
    ],
    [
      "Qu’a compris Archimède en prenant son bain, selon la légende ?",
      ["Pourquoi les corps flottent", "Que la Terre est ronde", "Ce qu’est l’électricité", "Le nombre de planètes"],
      "Il aurait crié « Eurêka ! » : « J’ai trouvé ! »",
    ],
    [
      "Quelle unité mesure l’intensité du courant électrique ?",
      ["L’ampère", "Le litre", "Le kelvin", "Le mètre"],
      "Elle porte le nom du savant français André-Marie Ampère.",
    ],
    ["Combien d’arêtes a un cube ?", ["Douze", "Six", "Huit", "Dix"], "Et aussi six faces et huit sommets."],
    [
      "Quelle étoile indique le nord ?",
      ["L’étoile Polaire", "Sirius", "Véga", "Le Soleil"],
      "Tout le ciel du nord semble tourner autour d’elle.",
    ],
    [
      "Quel savant a expliqué l’évolution des espèces en 1859 ?",
      ["Charles Darwin", "Isaac Newton", "Louis Pasteur", "Galilée"],
      "Il avait fait le tour du monde à bord du Beagle.",
    ],
    [
      "Dans quel organe se trouve la rétine ?",
      ["L’œil", "L’oreille", "Le cœur", "Le foie"],
      "C’est l’écran où se forme l’image.",
    ],
    [
      "Quelle couleur obtient-on en mélangeant toutes les couleurs de la lumière ?",
      ["Du blanc", "Du noir", "Du marron", "Du gris"],
      "Avec de la peinture, c’est l’inverse : tout s’assombrit.",
    ],
    [
      "À quoi sert le globule rouge ?",
      ["À porter l’oxygène", "À tuer les microbes", "À digérer", "À entendre"],
      "Les globules blancs, eux, combattent les microbes.",
    ],
    [
      "Quelle planète tourne couchée sur le côté ?",
      ["Uranus", "Mars", "Vénus", "Jupiter"],
      "Chacun de ses pôles connaît 42 ans de jour, puis 42 ans de nuit.",
    ],
    [
      "Qu’est-ce qu’une étoile filante ?",
      ["Une poussière qui brûle", "Une étoile qui tombe", "Un satellite", "Une comète"],
      "Elle brille en entrant à toute vitesse dans l’atmosphère.",
    ],
    [
      "Quel métal est le meilleur conducteur d’électricité ?",
      ["L’argent", "L’or", "Le fer", "Le plomb"],
      "Le cuivre le suit de près et coûte bien moins cher.",
    ],
    [
      "Combien de dents un adulte a-t-il, sagesse comprise ?",
      ["32", "20", "28", "40"],
      "Les dents de lait, elles, sont vingt.",
    ],
    ["Quelle est la formule chimique du sel de table ?", ["NaCl", "H₂O", "CO₂", "O₂"], "Du sodium et du chlore."],
    [
      "Que mesure l’échelle de Beaufort ?",
      ["La force du vent", "Les séismes", "La chaleur", "Le bruit"],
      "Elle va de 0, calme plat, à 12, ouragan.",
    ],
    [
      "Quel phénomène cache le Soleil en plein jour ?",
      ["Une éclipse", "Une aurore", "Une marée", "Un équinoxe"],
      "La Lune passe juste entre la Terre et lui.",
    ],
    [
      "Combien font les trois angles d’un triangle ?",
      ["180 degrés", "90 degrés", "270 degrés", "360 degrés"],
      "C’est vrai pour tous les triangles dessinés à plat.",
    ],
    [
      "Qui étudie les tremblements de terre ?",
      ["Le sismologue", "Le géomètre", "Le botaniste", "Le cardiologue"],
      "« Seismos » veut dire secousse, en grec.",
    ],
  ],
  history: [
    [
      "Quel roi appelle-t-on le Roi-Soleil ?",
      ["Louis XIV", "Louis XVI", "Henri IV", "François Ier"],
      "Il a fait bâtir le château de Versailles.",
    ],
    [
      "Quel peuple a construit Chichén Itzá, au Mexique ?",
      ["Les Mayas", "Les Incas", "Les Romains", "Les Vikings"],
      "Sa grande pyramide a 365 marches, autant que de jours dans l’année.",
    ],
    [
      "Qui a imprimé la première grande Bible d’Europe, vers 1455 ?",
      ["Gutenberg", "Léonard de Vinci", "Galilée", "Érasme"],
      "Il utilisait des lettres de métal que l’on pouvait déplacer.",
    ],
    [
      "Quel Viking a atteint l’Amérique vers l’an 1000 ?",
      ["Leif Erikson", "Rollon", "Ragnar", "Harald à la Dent bleue"],
      "Presque cinq siècles avant Christophe Colomb.",
    ],
    [
      "Quel chef viking reçoit en 911 les terres de la future Normandie ?",
      ["Rollon", "Leif Erikson", "Clovis", "Roland"],
      "« Normandie » veut dire le pays des hommes du Nord.",
    ],
    [
      "Quel chef gaulois César a-t-il vaincu à Alésia ?",
      ["Vercingétorix", "Clovis", "Charles Martel", "Spartacus"],
      "C’était en 52 avant notre ère.",
    ],
    [
      "Comment s’appelait Istanbul au Moyen Âge ?",
      ["Constantinople", "Alexandrie", "Carthage", "Babylone"],
      "Plus tôt encore, elle s’appelait Byzance.",
    ],
    [
      "Quel général a traversé les Alpes avec des éléphants ?",
      ["Hannibal", "Jules César", "Alexandre le Grand", "Napoléon"],
      "Il venait de Carthage et marchait contre Rome, en 218 avant notre ère.",
    ],
    [
      "Qui a été la première femme dans l’espace, en 1963 ?",
      ["Valentina Terechkova", "Sally Ride", "Marie Curie", "Amelia Earhart"],
      "Elle a fait 48 fois le tour de la Terre.",
    ],
    [
      "Qui a marché sur la Lune juste après Neil Armstrong ?",
      ["Buzz Aldrin", "Youri Gagarine", "Michael Collins", "John Glenn"],
      "Michael Collins, lui, tournait autour de la Lune en les attendant.",
    ],
    [
      "Qui a traversé la Manche en avion le premier, en 1909 ?",
      ["Louis Blériot", "Charles Lindbergh", "Clément Ader", "Antoine de Saint-Exupéry"],
      "Il a mis un peu plus d’une demi-heure.",
    ],
    [
      "Comment s’appelait l’un des trois bateaux de Colomb ?",
      ["La Santa María", "Le Titanic", "La Belle Poule", "Le Beagle"],
      "Les deux autres étaient la Pinta et la Niña.",
    ],
    [
      "Dans quel pays vivaient les pharaons ?",
      ["L’Égypte", "La Grèce", "La Perse", "La Chine"],
      "Toutânkhamon est devenu roi vers l’âge de neuf ans.",
    ],
    [
      "Quel explorateur français a remonté le Saint-Laurent en 1535 ?",
      ["Jacques Cartier", "Vasco de Gama", "Marco Polo", "James Cook"],
      "Il était de Saint-Malo.",
    ],
    [
      "Quel monument parisien devait être démonté après vingt ans ?",
      ["La tour Eiffel", "L’Arc de triomphe", "Le Panthéon", "Notre-Dame"],
      "Ses antennes de radio l’ont sauvée.",
    ],
    [
      "Avec quoi écrivait un élève romain ?",
      ["Un stylet sur de la cire", "Un crayon sur du papier", "Une craie sur un tableau", "Un pinceau sur de la soie"],
      "L’autre bout du stylet, tout plat, servait à effacer.",
    ],
    [
      "Quelle cité grecque était célèbre pour ses soldats ?",
      ["Sparte", "Olympie", "Delphes", "Corinthe"],
      "Les garçons y quittaient leur famille à sept ans pour s’entraîner.",
    ],
    [
      "Dans quelle ville ont eu lieu les premiers Jeux olympiques modernes, en 1896 ?",
      ["Athènes", "Paris", "Londres", "Rome"],
      "Les anciens Jeux se tenaient à Olympie.",
    ],
    [
      "Quel peuple se déplaçait sur des bateaux à tête de dragon ?",
      ["Les Vikings", "Les Romains", "Les Incas", "Les Mongols"],
      "Leurs bateaux pouvaient remonter les fleuves.",
    ],
    [
      "Qui a inventé un alphabet en points pour les aveugles ?",
      ["Louis Braille", "Samuel Morse", "Jules Ferry", "Victor Hugo"],
      "Il n’avait qu’une quinzaine d’années.",
    ],
    [
      "Quelle bataille Napoléon a-t-il perdue en juin 1815 ?",
      ["Waterloo", "Austerlitz", "Marignan", "Alésia"],
      "C’était en Belgique, près de Bruxelles.",
    ],
    [
      "Que trouve-t-on sur les murs de la grotte de Lascaux ?",
      ["Des animaux peints", "Des cartes", "Des mosaïques", "Des hiéroglyphes"],
      "Des chevaux et des taureaux vieux d’environ 20 000 ans.",
    ],
  ],
  arts: [
    [
      "Qui a sculpté « Le Penseur » ?",
      ["Auguste Rodin", "Michel-Ange", "Claude Monet", "Bartholdi"],
      "On le voit à Paris, dans le jardin du musée Rodin.",
    ],
    [
      "Qui a sculpté le grand David de marbre, à Florence ?",
      ["Michel-Ange", "Léonard de Vinci", "Rodin", "Raphaël"],
      "Il est taillé dans un seul bloc de marbre.",
    ],
    [
      "Qui a composé « Les Quatre Saisons » ?",
      ["Vivaldi", "Mozart", "Ravel", "Chopin"],
      "On y entend un orage, des oiseaux et même un chien.",
    ],
    [
      "Quel tableau a donné son nom à l’impressionnisme ?",
      ["Impression, soleil levant", "La Joconde", "Le Cri", "Guernica"],
      "Claude Monet y a peint le port du Havre.",
    ],
    [
      "Qui a écrit « La Petite Sirène » et « Le Vilain Petit Canard » ?",
      ["Hans Christian Andersen", "Charles Perrault", "Les frères Grimm", "La Fontaine"],
      "Il est né à Odense, au Danemark.",
    ],
    [
      "Quel capitaine commande le Nautilus ?",
      ["Nemo", "Crochet", "Achab", "Haddock"],
      "Dans « Vingt Mille Lieues sous les mers ». « Nemo » veut dire « personne », en latin.",
    ],
    [
      "Qui a écrit les aventures de Sherlock Holmes ?",
      ["Arthur Conan Doyle", "Agatha Christie", "Jules Verne", "Maurice Leblanc"],
      "Le détective habite au 221B, Baker Street.",
    ],
    [
      "Quel architecte a imaginé la Sagrada Família, à Barcelone ?",
      ["Antoni Gaudí", "Gustave Eiffel", "Le Corbusier", "Michel-Ange"],
      "Le chantier a commencé en 1882.",
    ],
    [
      "Dans quelle ville se trouve le musée du Prado ?",
      ["Madrid", "Lisbonne", "Rome", "Séville"],
      "On y voit « Les Ménines », de Vélasquez.",
    ],
    [
      "Quel art japonais consiste à plier du papier ?",
      ["L’origami", "L’ikebana", "Le kabuki", "Le haïku"],
      "L’ikebana est l’art des bouquets, le haïku un très court poème.",
    ],
    [
      "De quel pays vient le fado ?",
      ["Du Portugal", "D’Espagne", "D’Italie", "Du Brésil"],
      "Un chant doux et mélancolique, accompagné à la guitare.",
    ],
    [
      "Comment s’appelle le cheval de Don Quichotte ?",
      ["Rossinante", "Bucéphale", "Pégase", "Crin-Blanc"],
      "Bucéphale était celui d’Alexandre le Grand.",
    ],
    [
      "Comment s’appelle le cheval ailé des légendes grecques ?",
      ["Pégase", "Sleipnir", "Rossinante", "Bucéphale"],
      "Sleipnir, le cheval d’Odin, n’a pas d’ailes mais huit pattes.",
    ],
    [
      "Quel compositeur a écrit le ballet « Casse-Noisette » ?",
      ["Tchaïkovski", "Verdi", "Bach", "Debussy"],
      "On le danse souvent à Noël.",
    ],
    [
      "Quels frères ont organisé une célèbre séance de cinéma en 1895 ?",
      ["Les frères Lumière", "Les frères Grimm", "Les frères Wright", "Les frères Montgolfier"],
      "C’était à Paris, le 28 décembre.",
    ],
    [
      "Quel peintre s’est représenté avec l’oreille bandée ?",
      ["Vincent van Gogh", "Claude Monet", "Pablo Picasso", "Paul Cézanne"],
      "Il a aussi peint les célèbres « Tournesols ».",
    ],
    [
      "Quel conte finit grâce à une pantoufle de verre ?",
      ["Cendrillon", "Blanche-Neige", "Barbe-Bleue", "Le Petit Poucet"],
      "Dans la version de Charles Perrault, en 1697.",
    ],
    [
      "Combien de lignes compte une portée de musique ?",
      ["Cinq", "Quatre", "Six", "Sept"],
      "Les notes se posent sur les lignes et entre elles.",
    ],
    [
      "De quel instrument jouait surtout Frédéric Chopin ?",
      ["Du piano", "Du violon", "De la flûte", "De la harpe"],
      "Il est né près de Varsovie, et il a vécu à Paris.",
    ],
    [
      "Quel roman commence en 1872 par un pari de tour du monde ?",
      ["Le Tour du monde en 80 jours", "L’Île au trésor", "Robinson Crusoé", "Moby Dick"],
      "Phileas Fogg parie vingt mille livres, et il gagne grâce au décalage horaire.",
    ],
    [
      "Quelle est la couleur primaire des peintres, avec le bleu et le rouge ?",
      ["Le jaune", "Le vert", "L’orange", "Le violet"],
      "Jaune et bleu donnent du vert, jaune et rouge de l’orange.",
    ],
    [
      "Dans quel pays est né l’opéra, vers 1600 ?",
      ["L’Italie", "La France", "L’Autriche", "L’Allemagne"],
      "« Opera » veut dire « œuvre » en italien.",
    ],
    [
      "Comment appelle-t-on une image faite de petits morceaux de pierre ?",
      ["Une mosaïque", "Une fresque", "Une gravure", "Une aquarelle"],
      "Les Romains en couvraient leurs sols.",
    ],
  ],
};
/* ---- Réponses à écrire : [question, réponses acceptées, explication] ---- */
const plusWrites = [
  ["Quel est le plus long fleuve d’Europe ?", ["Volga", "La Volga"], "Elle se jette dans la mer Caspienne."],
  ["Quelle planète est la plus éloignée du Soleil ?", ["Neptune"], "Elle met 165 ans à en faire le tour."],
  [
    "Quelle est la plus haute montagne des Alpes ?",
    ["Mont Blanc", "Le mont Blanc", "Mont-Blanc", "Le Mont-Blanc"],
    "Il dépasse 4 800 mètres.",
  ],
  ["Quel métal rouge conduit très bien le courant ?", ["Cuivre", "Le cuivre"], "On en fait les fils électriques."],
  [
    "Quel pays a pour capitale Reykjavik ?",
    ["Islande", "L’Islande", "L'Islande"],
    "L’île est posée entre deux plaques de la croûte terrestre.",
  ],
  ["Dans quelle ville italienne se trouve la célèbre tour penchée ?", ["Pise"], "Elle penche d’environ quatre degrés."],
  ["Qui a écrit « Les Misérables » ?", ["Victor Hugo", "Hugo"], "Le roman a paru en 1862."],
  ["Quel oiseau blanc est le symbole de la paix ?", ["Colombe", "La colombe"], "Picasso en a dessiné plusieurs."],
  [
    "Quel pays a offert la statue de la Liberté aux États-Unis ?",
    ["France", "La France"],
    "Elle a été inaugurée à New York en 1886.",
  ],
  ["Quelle est la plus grande planète du système solaire ?", ["Jupiter"], "Toutes les autres tiendraient dedans."],
  ["Comment s’appelle la femelle du cheval ?", ["Jument", "La jument"], "Son petit est le poulain."],
  ["Quel est le plus grand pays du monde ?", ["Russie", "La Russie"], "Elle s’étend sur l’Europe et sur l’Asie."],
  [
    "De quel instrument de musique jouait Louis Armstrong ?",
    ["Trompette", "La trompette", "De la trompette", "Trompettiste", "Cornet"],
    "On le surnommait Satchmo.",
  ],
  [
    "Quelle langue parle-t-on surtout au Brésil ?",
    ["Portugais", "Le portugais"],
    "C’est le pays où l’on parle le plus portugais.",
  ],
  [
    "Dans quel pays se trouve le mont Fuji ?",
    ["Japon", "Le Japon", "Au Japon"],
    "C’est un volcan, et le plus haut sommet du pays.",
  ],
  [
    "Quel animal est Moby Dick ?",
    ["Baleine", "Une baleine", "La baleine", "Cachalot", "Un cachalot", "Baleine blanche"],
    "Un grand cachalot blanc, dans le roman de Melville.",
  ],
  ["Combien de continents le détroit du Bosphore sépare-t-il ?", ["2", "Deux"], "L’Europe et l’Asie."],
  [
    "Quel peintre a fait la Joconde ?",
    ["Léonard de Vinci", "De Vinci", "Vinci", "Léonard", "Leonardo da Vinci"],
    "Il a gardé le tableau avec lui jusqu’à sa mort.",
  ],
  [
    "Comment appelle-t-on un volcan qui ne se réveillera plus ?",
    ["Éteint", "Volcan éteint", "Un volcan éteint"],
    "Un volcan qui dort encore est dit « endormi ».",
  ],
];
/* ---- Dans l’ordre : [question, étapes dans le bon ordre, explication] ---- */
const plusRows = [
  [
    "Range ces planètes, de la plus proche à la plus éloignée du Soleil.",
    ["Mercure", "Vénus", "Terre", "Mars", "Jupiter"],
    "Viennent ensuite Saturne, Uranus et Neptune.",
  ],
  [
    "Range ces villes, du nord au sud.",
    ["Oslo", "Copenhague", "Paris", "Madrid", "Alger"],
    "Madrid est à peu près à la hauteur de New York.",
  ],
  [
    "Range ces inventions, de la plus ancienne à la plus récente.",
    ["La roue", "L’imprimerie", "La montgolfière", "Le téléphone", "Le Web"],
    "Entre la roue et le Web, il y a plus de cinq mille ans.",
  ],
  [
    "Range ces rois dans l’ordre.",
    ["Clovis", "Charlemagne", "Saint Louis", "François Ier", "Louis XIV"],
    "De Clovis, roi des Francs, au Roi-Soleil : douze siècles.",
  ],
  [
    "Range ces durées, de la plus courte à la plus longue.",
    ["Une heure", "Une semaine", "Un trimestre", "Un siècle", "Un millénaire"],
    "Un trimestre dure trois mois.",
  ],
  [
    "Remets la vie du papillon dans l’ordre.",
    ["L’œuf", "La chenille", "La chrysalide", "Le papillon"],
    "Dans la chrysalide, tout le corps se transforme.",
  ],
  [
    "Range ces époques dans l’ordre.",
    ["La préhistoire", "L’Antiquité", "Le Moyen Âge", "La Renaissance", "La Révolution française"],
    "La préhistoire finit avec l’invention de l’écriture.",
  ],
  [
    "Range les couleurs de l’arc-en-ciel, en partant du rouge.",
    ["Rouge", "Orange", "Jaune", "Vert", "Bleu", "Violet"],
    "Le rouge est toujours à l’extérieur de l’arc principal.",
  ],
  [
    "Range ces notes, de la plus longue à la plus courte.",
    ["La ronde", "La blanche", "La noire", "La croche", "La double croche"],
    "Chacune dure deux fois moins longtemps que la précédente.",
  ],
  [
    "Range ces océans, du plus grand au plus petit.",
    ["Pacifique", "Atlantique", "Indien", "Arctique"],
    "Le Pacifique est plus grand que toutes les terres réunies.",
  ],
  [
    "Range ces exploits dans l’ordre.",
    [
      "Blériot traverse la Manche",
      "Laïka va dans l’espace",
      "Gagarine va dans l’espace",
      "Armstrong marche sur la Lune",
    ],
    "Il ne s’est écoulé que soixante ans entre le premier et le dernier.",
  ],
  [
    "Range ces écrivains, du plus ancien au plus récent.",
    ["Homère", "Shakespeare", "Molière", "Victor Hugo", "Saint-Exupéry"],
    "Molière est né quelques années après la mort de Shakespeare.",
  ],
  [
    "Range ces animaux, du plus petit au plus grand.",
    ["La fourmi", "La souris", "Le renard", "Le cheval", "La baleine bleue"],
    "Une baleine bleue est longue comme deux autobus.",
  ],
  [
    "Range ces nombres romains, du plus petit au plus grand.",
    ["IV", "IX", "XL", "XC", "CD"],
    "4, 9, 40, 90 et 400 : le petit signe se retire toujours du grand.",
  ],
  [
    "Range ces distances, de la plus courte à la plus longue.",
    ["Un millimètre", "Un centimètre", "Un mètre", "Un kilomètre", "Une année-lumière"],
    "Une année-lumière fait près de dix mille milliards de kilomètres.",
  ],
  [
    "Remets dans l’ordre le trajet de la nourriture.",
    ["La bouche", "L’œsophage", "L’estomac", "L’intestin grêle", "Le gros intestin"],
    "L’intestin grêle mesure plusieurs mètres.",
  ],
  [
    "Range ces pièces d’échecs, de la moins forte à la plus forte.",
    ["Le pion", "Le cavalier", "La tour", "La reine"],
    "On compte 1 point pour un pion, 3 pour un cavalier, 5 pour une tour, 9 pour la reine.",
  ],
  [
    "Range ces villes, d’ouest en est.",
    ["New York", "Lisbonne", "Paris", "Moscou", "Tokyo"],
    "Quand il est midi à Paris, c’est déjà le soir à Tokyo.",
  ],
  [
    "Range ces matières, de la plus tendre à la plus dure.",
    ["Le talc", "L’ongle", "Le verre", "Le diamant"],
    "L’échelle de Mohs va de 1, le talc, à 10, le diamant.",
  ],
  [
    "Range ces monuments, du plus ancien au plus récent.",
    ["La pyramide de Khéops", "Le Parthénon", "Le Colisée", "Notre-Dame de Paris", "La tour Eiffel"],
    "Plus de quatre mille ans séparent la pyramide de la tour Eiffel.",
  ],
];

/* ---- Estimations : [question, [minimum, maximum, pas, réponse, marge, unité], explication] ---- */
const plusGuesses = [
  [
    "Combien de jours terrestres dure une année sur Mars ?",
    [200, 1500, 1, 687, 80, "jours"],
    "Presque deux de nos années.",
  ],
  [
    "En combien de jours la Lune fait-elle le tour de la Terre ?",
    [5, 80, 1, 27, 4, "jours"],
    "27 jours et un tiers. D’une pleine lune à l’autre, il en faut 29 et demi.",
  ],
  [
    "Combien de jours dure une année sur Mercure ?",
    [20, 400, 1, 88, 12, "jours"],
    "C’est la planète la plus rapide autour du Soleil.",
  ],
  [
    "Quelle distance fait-on en suivant l’équateur tout autour de la Terre ?",
    [10000, 100000, 25, 40075, 5000, "km"],
    "Le mètre a justement été inventé à partir de la taille de la Terre.",
  ],
  [
    "À quelle vitesse le son voyage-t-il dans l’air ?",
    [50, 1000, 5, 340, 50, "m/s"],
    "Un kilomètre en trois secondes : compte après l’éclair !",
  ],
  [
    "Quelle est la vitesse de la lumière ?",
    [50000, 1000000, 1000, 300000, 40000, "km/s"],
    "Elle ferait plus de sept fois le tour de la Terre en une seconde.",
  ],
  [
    "À quelle vitesse la Terre tourne-t-elle autour du Soleil ?",
    [1, 150, 1, 30, 8, "km/s"],
    "Et nous ne sentons rien, car nous avançons avec elle.",
  ],
  [
    "À quelle distance de la Terre se trouve le Soleil ?",
    [10, 800, 1, 150, 25, "millions de km"],
    "Sa lumière met un peu plus de huit minutes à arriver.",
  ],
  [
    "Quelle température fait-il à la surface du Soleil ?",
    [1000, 20000, 100, 5500, 800, "°C"],
    "Au centre, c’est encore bien pire : quinze millions de degrés.",
  ],
  [
    "Quel est l’âge de la Terre ?",
    [1, 15, 0.1, 4.5, 0.6, "milliards d’années"],
    "L’Univers, lui, a près de 13,8 milliards d’années.",
  ],
  [
    "Il y a combien de temps les grands dinosaures ont-ils disparu ?",
    [5, 300, 1, 66, 12, "millions d’années"],
    "Une énorme météorite est tombée au Mexique.",
  ],
  [
    "À quelle température l’eau bout-elle au sommet de l’Everest ?",
    [20, 150, 1, 70, 7, "°C"],
    "L’air y est si léger que l’eau bout bien plus tôt.",
  ],
  [
    "Quelle est la profondeur maximale du lac Léman ?",
    [20, 1500, 5, 310, 60, "m"],
    "La tour Eiffel y serait presque entièrement sous l’eau.",
  ],
  ["Quelle est l’altitude du Kilimandjaro ?", [1000, 10000, 5, 5895, 500, "m"], "C’est le plus haut sommet d’Afrique."],
  [
    "Quelle est la longueur du Danube ?",
    [500, 7000, 10, 2850, 350, "km"],
    "De la Forêt-Noire, en Allemagne, jusqu’à la mer Noire.",
  ],
  [
    "Quelle distance sépare Paris de New York, à vol d’oiseau ?",
    [1000, 15000, 10, 5840, 800, "km"],
    "Environ huit heures d’avion.",
  ],
  [
    "Quelle distance sépare Paris de Marseille, à vol d’oiseau ?",
    [100, 2000, 10, 660, 90, "km"],
    "Par la route, il faut compter plus de 750 km.",
  ],
  ["Quelle est la longueur du tunnel sous la Manche ?", [5, 150, 1, 50, 7, "km"], "Dont 38 kilomètres sous la mer."],
  [
    "Combien de marches mènent au sommet de l’Arc de triomphe ?",
    [50, 1000, 1, 284, 45, "marches"],
    "Tout en haut, douze avenues partent en étoile.",
  ],
  [
    "Quelle est la hauteur de la statue de la Liberté, socle compris ?",
    [20, 300, 1, 93, 14, "m"],
    "Sans le socle, elle mesure 46 mètres jusqu’au bout de la torche.",
  ],
  [
    "Quelle est la hauteur de la tour de Pise ?",
    [15, 200, 1, 56, 9, "m"],
    "Des travaux l’ont un peu redressée. Elle penche encore d’environ quatre degrés.",
  ],
  [
    "Quelle hauteur avait la grande pyramide de Khéops à l’origine ?",
    [30, 500, 1, 147, 22, "m"],
    "Elle a perdu quelques mètres depuis, avec ses pierres de surface.",
  ],
  [
    "En quelle année Léonard de Vinci est-il né ?",
    [1200, 1800, 1, 1452, 40, ""],
    "Dans le village de Vinci, près de Florence.",
  ],
  [
    "En quelle année Victor Hugo est-il né ?",
    [1600, 1950, 1, 1802, 22, ""],
    "« Ce siècle avait deux ans », a-t-il écrit de sa naissance.",
  ],
  [
    "En quelle année des hommes ont-ils volé en montgolfière pour la première fois ?",
    [1600, 1950, 1, 1783, 22, ""],
    "Quelques semaines plus tôt, un mouton, un coq et un canard avaient essayé.",
  ],
  [
    "En quelle année un homme est-il allé dans l’espace pour la première fois ?",
    [1900, 2000, 1, 1961, 5, ""],
    "Youri Gagarine, le 12 avril. Son vol a duré 108 minutes.",
  ],
  [
    "En quelle année ont eu lieu les premiers Jeux olympiques modernes ?",
    [1800, 1960, 1, 1896, 9, ""],
    "À Athènes, et sans femmes. Elles ont participé quatre ans plus tard, à Paris.",
  ],
  [
    "En quelle année s’est jouée la première Coupe du monde de football ?",
    [1880, 1990, 1, 1930, 7, ""],
    "En Uruguay, et c’est l’Uruguay qui l’a gagnée.",
  ],
  [
    "En quelle année le tunnel sous la Manche a-t-il ouvert ?",
    [1950, 2020, 1, 1994, 5, ""],
    "Il relie Calais à Folkestone.",
  ],
  ["Combien de temps Louis XIV a-t-il régné ?", [10, 120, 1, 72, 7, "ans"], "Il est devenu roi à quatre ans."],
  ["Combien de temps la guerre de Cent Ans a-t-elle duré ?", [20, 250, 1, 116, 9, "ans"], "De 1337 à 1453."],
  [
    "Combien de pièces y a-t-il sur un échiquier au début de la partie ?",
    [8, 80, 1, 32, 2, "pièces"],
    "Seize pour chaque camp, dont huit pions.",
  ],
  [
    "Combien de cases a un jeu de dames à la française ?",
    [30, 200, 1, 100, 8, "cases"],
    "Dix rangées de dix. Un échiquier n’en a que 64.",
  ],
  ["Combien de dominos contient un jeu classique ?", [8, 100, 1, 28, 4, "dominos"], "Du double blanc au double six."],
  [
    "Combien de lettres a le mot « anticonstitutionnellement » ?",
    [8, 50, 1, 25, 2, "lettres"],
    "Compte : anti, constitution, nelle et ment.",
  ],
  [
    "Combien de secondes y a-t-il dans une semaine ?",
    [0, 2000000, 100, 604800, 70000, "secondes"],
    "7 jours de 86 400 secondes.",
  ],
  ["Combien d’heures y a-t-il dans une année ?", [1000, 20000, 10, 8760, 900, "heures"], "365 jours de 24 heures."],
  [
    "Combien de litres de sang un adulte a-t-il ?",
    [1, 20, 0.5, 5, 1, "litres"],
    "Le cœur les fait circuler en une minute environ.",
  ],
  [
    "Combien de fois ton cœur bat-il en une journée ?",
    [5000, 500000, 1000, 100000, 25000, "battements"],
    "Environ 70 fois par minute.",
  ],
  [
    "Combien de vertèbres a le cou d’une girafe ?",
    [2, 40, 1, 7, 1, "vertèbres"],
    "Comme toi ! Mais chacune mesure environ trente centimètres.",
  ],
  [
    "Combien de mois une éléphante porte-t-elle son petit ?",
    [3, 40, 1, 22, 2, "mois"],
    "À la naissance, il pèse déjà une centaine de kilos.",
  ],
  [
    "Combien de bandes compte le drapeau des États-Unis ?",
    [4, 40, 1, 13, 1, "bandes"],
    "Une par colonie d’origine. Les étoiles comptent les États.",
  ],
  [
    "À quelle hauteur se trouve un panier de basket ?",
    [1, 6, 0.05, 3.05, 0.2, "m"],
    "Dix pieds, la mesure choisie par son inventeur en 1891.",
  ],
  [
    "À quelle distance du but tire-t-on un penalty au football ?",
    [4, 30, 0.5, 11, 1, "m"],
    "On dit d’ailleurs parfois « les onze mètres ».",
  ],
  ["Quelle est la largeur d’un but de football ?", [3, 15, 0.01, 7.32, 0.6, "m"], "Et 2,44 mètres de haut."],
  [
    "Quelle vitesse un TGV a-t-il atteinte en 2007, pendant un essai ?",
    [200, 1200, 1, 575, 50, "km/h"],
    "574,8 km/h, sur la ligne de l’Est encore toute neuve.",
  ],
  [
    "Combien de virages compte la montée de l’Alpe d’Huez ?",
    [4, 60, 1, 21, 3, "virages"],
    "Ils portent les noms des vainqueurs de l’étape.",
  ],
  ["Combien pèse une pièce d’un euro ?", [1, 30, 0.5, 7.5, 1, "g"], "Une pièce de deux euros pèse un gramme de plus."],
  ["Combien pèse un litre de mercure ?", [1, 40, 0.5, 13.5, 2, "kg"], "Une bille de fer y flotte !"],
  [
    "Combien pèse un mètre cube d’or ?",
    [1000, 50000, 100, 19300, 2500, "kg"],
    "Plus de dix-neuf tonnes ! Le même volume de plomb n’en pèse que onze.",
  ],
];
/* ---- Le coffre : [énigme, code, essais, explication] ---- */
const plusCodes = [
  ["Le code est l’année de naissance de Mozart.", "1756", 6, "Il est né à Salzbourg, le 27 janvier."],
  ["Le code est l’année où Louis XIV est mort.", "1715", 6, "Il régnait depuis 72 ans."],
  ["Le code est l’année du naufrage du Titanic.", "1912", 6, "Dans la nuit du 14 au 15 avril."],
  ["Le code est l’année où Gagarine est allé dans l’espace.", "1961", 6, "Le 12 avril, pendant 108 minutes."],
  ["Le code est l’année de naissance de Victor Hugo.", "1802", 6, "Il est né à Besançon."],
  ["Le code est l’année des premiers Jeux olympiques modernes.", "1896", 6, "Ils ont eu lieu à Athènes."],
  [
    "Le code est l’année où Magellan est parti pour le tour du monde.",
    "1519",
    6,
    "Un seul de ses cinq navires a bouclé le voyage.",
  ],
  ["Le code est l’année où Jeanne d’Arc a libéré Orléans.", "1429", 6, "Elle avait environ dix-sept ans."],
  ["Le code est le nombre d’heures dans une semaine.", "168", 5, "7 × 24 = 168."],
  ["Le code est le nombre de jours d’une année ordinaire.", "365", 4, "Une année bissextile en a un de plus."],
  [
    "Le code est le résultat de 25 × 25.",
    "625",
    5,
    "Un nombre qui finit par 5, multiplié par lui-même, finit toujours par 25.",
  ],
  ["Le code est le résultat de 7 × 11 × 13.", "1001", 5, "Comme les contes des Mille et Une Nuits !"],
  ["Pars de 1 et double dix fois. Quel est le code ?", "1024", 6, "2, 4, 8, 16, 32, 64, 128, 256, 512, 1 024."],
  ["Le code est la somme de tous les nombres de 1 à 100.", "5050", 6, "50 paires qui font 101 chacune : 50 × 101."],
  [
    "Le code est écrit en chiffres romains : MDCLXVI.",
    "1666",
    5,
    "Chaque signe y apparaît une fois, du plus grand au plus petit.",
  ],
  ["Le code est écrit en chiffres romains : CDXLIV.", "444", 5, "CD vaut 400, XL vaut 40 et IV vaut 4."],
  ["Le code est écrit en chiffres romains : MMXXV.", "2025", 5, "M vaut 1 000, X vaut 10 et V vaut 5."],
  [
    "Le code est le plus grand nombre de quatre chiffres tous différents.",
    "9876",
    5,
    "On prend les plus grands chiffres, dans l’ordre.",
  ],
  [
    "Le code est le plus petit nombre de trois chiffres tous différents.",
    "102",
    5,
    "Un nombre ne commence pas par zéro.",
  ],
  [
    "Le code est la seule année entre 1900 et 1999 qui se lit dans les deux sens.",
    "1991",
    6,
    "La suivante est arrivée vite : 2002.",
  ],
  ["Le code est le double de 999.", "1998", 4, "2 × 1 000 moins 2."],
  ["Le code est le nombre de minutes dans dix heures.", "600", 4, "10 × 60."],
  ["Le code est la moitié de 1 500.", "750", 4, "La moitié de 1 000, plus la moitié de 500."],
  [
    "Le code est le nombre de mètres dans un kilomètre et demi.",
    "1500",
    4,
    "C’est aussi une course célèbre en athlétisme.",
  ],
];
const plusSafes = [
  [
    ["Aucun indice : trouve le code du coffre royal !", 6],
    ["Trois molettes, six essais. Ouvre le coffre !", 6],
  ],
  [
    ["Quatre molettes, aucun indice. Ouvre le coffre !", 8],
    ["Le grand coffre a quatre chiffres. Perce son secret.", 8],
  ],
];
/* ---- L’horloge : [énigme, heures, minutes, explication] ---- */
const plusTimes = [
  [
    "Dans un miroir, l’horloge semble indiquer 3 heures. Quelle heure est-il ?",
    9,
    0,
    "Le miroir échange la droite et la gauche : 3 devient 9.",
  ],
  [
    "Dans un miroir, l’horloge semble indiquer 10 h 10. Quelle heure est-il ?",
    1,
    50,
    "L’heure vraie et son reflet font toujours 12 heures à eux deux.",
  ],
  [
    "Dans un miroir, l’horloge semble indiquer 7 h 30. Quelle heure est-il ?",
    4,
    30,
    "7 h 30 et 4 h 30 font 12 heures à eux deux.",
  ],
  ["Le film dure 2 h 10 et finit à 23 heures. Quand a-t-il commencé ?", 8, 50, "À 20 h 50."],
  ["Il est 15 h 40. Quelle heure sera-t-il dans 100 minutes ?", 5, 20, "100 minutes, c’est 1 h 40 : il sera 17 h 20."],
  [
    "Quatre sabliers de 20 minutes se suivent dès 14 heures. Quand finit le dernier ?",
    3,
    20,
    "4 × 20 = 80 minutes, donc 15 h 20.",
  ],
  ["Mets l’horloge sur midi moins vingt-cinq.", 11, 35, "12 h moins 25 minutes."],
  [
    "En janvier, il est 18 heures à Paris. Quelle heure est-il à New York ?",
    12,
    0,
    "Six heures de moins : là-bas, il est midi.",
  ],
  ["En janvier, il est 10 heures à Paris. Quelle heure est-il à Athènes ?", 11, 0, "Une heure de plus qu’à Paris."],
  ["En janvier, il est 21 heures à Paris. Quelle heure est-il à Lisbonne ?", 8, 0, "Une heure de moins : 20 heures."],
  [
    "La grande aiguille est sur le 6, la petite entre le 7 et le 8. Quelle heure est-il ?",
    7,
    30,
    "La petite est à mi-chemin : la moitié de l’heure est passée.",
  ],
  [
    "La grande aiguille est sur le 3, la petite juste après le 4. Quelle heure est-il ?",
    4,
    15,
    "Sur le 3, la grande aiguille indique un quart d’heure.",
  ],
  [
    "Une aiguille montre le haut, l’autre montre le bas. Quelle heure pile est-il ?",
    6,
    0,
    "La grande sur le 12, la petite sur le 6.",
  ],
  [
    "Ta montre avance de 10 minutes et indique 8 h 05. Quelle heure est-il vraiment ?",
    7,
    55,
    "Elle est en avance : il faut retirer 10 minutes.",
  ],
  [
    "Ta montre retarde d’un quart d’heure et indique 11 h 50. Quelle heure est-il vraiment ?",
    12,
    5,
    "Elle est en retard : il faut ajouter 15 minutes.",
  ],
  [
    "Tu t’endors à 21 h 30 et tu dors neuf heures. À quelle heure te réveilles-tu ?",
    6,
    30,
    "21 h 30 plus 9 heures, cela fait 6 h 30.",
  ],
  ["Quelle heure est-il un quart d’heure avant deux heures et demie ?", 2, 15, "2 h 30 moins 15 minutes."],
  [
    "Quelle heure est-il pile au milieu, entre 15 heures et 16 heures ?",
    3,
    30,
    "Une demi-heure après 15 heures, une demi-heure avant 16 heures.",
  ],
  ["Dans une heure, il sera midi vingt. Quelle heure est-il ?", 11, 20, "12 h 20 moins une heure."],
  [
    "Dîner à 19 h 45 : 25 minutes d’entrée, 40 de plat. Quand vient le dessert ?",
    8,
    50,
    "25 et 40 font 65 minutes : il est 20 h 50.",
  ],
  [
    "Quelle heure est-il juste au milieu de la nuit, entre 22 heures et 6 heures ?",
    2,
    0,
    "La nuit dure 8 heures. La moitié, c’est 4 heures après 22 heures.",
  ],
  ["Le train devait partir à 9 h 35. Il a 50 minutes de retard. Quand part-il ?", 10, 25, "9 h 35 plus 50 minutes."],
  [
    "Un train part à 8 heures, puis toutes les 25 minutes. Quand part le troisième ?",
    8,
    50,
    "Entre le premier et le troisième, il y a deux fois 25 minutes.",
  ],
  [
    "Le marathon part à 9 heures. Le vainqueur court 2 h 05. Quand arrive-t-il ?",
    11,
    5,
    "42,195 km en deux heures et cinq minutes : quelle allure !",
  ],
];

/* ---- Ce que montrent les photos : [photo, question, réponses (la bonne en premier), explication] ---- */
const plusDetails = [
  [
    "bal",
    "Quel grand instrument est à gauche du piano ?",
    ["Une harpe", "Un violon", "Un orgue", "Un tambour"],
    "Une harpe dorée, dans la salle de bal.",
  ],
  [
    "bal",
    "Quel dessin orne le parquet ?",
    ["Une rose des vents", "Un échiquier", "Une couronne", "Un dragon"],
    "La rose des vents montre les directions, comme sur les cartes marines.",
  ],
  [
    "bal",
    "De quelle couleur est le tapis de l’escalier ?",
    ["Bleu", "Rouge", "Vert", "Violet"],
    "Bleu, comme presque tout au château.",
  ],
  [
    "banquet",
    "Combien de chaises entourent la grande table ?",
    ["Dix", "Six", "Huit", "Quatorze"],
    "Cinq de chaque côté.",
  ],
  [
    "banquet",
    "Comment est le sol de la cuisine ?",
    ["En damier bleu et blanc", "En parquet de bois", "En pavés gris", "En herbe"],
    "Un beau carrelage, juste à côté de la salle des banquets.",
  ],
  [
    "banquet",
    "Quel animal cuisine devant les fourneaux ?",
    ["Un ours", "Un lapin", "Une poule", "Une grenouille"],
    "Avec sa toque blanche de chef.",
  ],
  [
    "bibliotheque",
    "Quel objet sert à regarder les étoiles, dans cette pièce ?",
    ["Une lunette", "Un miroir", "Un parapluie", "Une lanterne"],
    "Elle est posée sur son trépied, en haut à droite.",
  ],
  [
    "bibliotheque",
    "Quel jeu attend près d’un fauteuil ?",
    ["Un échiquier", "Un billard", "Un jeu de quilles", "Un flipper"],
    "Il est posé sur une petite table.",
  ],
  [
    "bibliotheque",
    "Quel objet tout rond est posé sur un pied ?",
    ["Un globe", "Un ballon", "Une horloge", "Un tambour"],
    "Un globe terrestre, pour voyager sans quitter le château.",
  ],
  [
    "serre",
    "Qu’y a-t-il au milieu de la pelouse ?",
    ["Un bassin", "Un feu de camp", "Un puits", "Un piano"],
    "Un petit bassin turquoise, dans la serre.",
  ],
  [
    "serre",
    "Quels arbres poussent ici ?",
    ["Des palmiers", "Des sapins", "Des bouleaux", "Des bambous"],
    "La serre les garde au chaud toute l’année.",
  ],
  [
    "trone",
    "Quels drapeaux pendent aux colonnes ?",
    ["Danemark et Suède", "Japon et Canada", "Grèce et Turquie", "Brésil et Mexique"],
    "Deux croix nordiques : blanche sur rouge, et jaune sur bleu.",
  ],
  [
    "trone",
    "De quelle couleur est le tapis qui mène au trône ?",
    ["Bleu", "Rouge", "Vert", "Noir"],
    "Il passe entre deux rangées de gardes.",
  ],
  [
    "trone",
    "Quel grand animal à bois est en statue, à droite ?",
    ["Un cerf", "Un bison", "Un cheval", "Un éléphant"],
    "Ses bois sont immenses.",
  ],
  [
    "place",
    "Qu’y a-t-il autour du tronc du grand arbre ?",
    ["Un banc rond", "Une cabane", "Une balançoire", "Une clôture"],
    "On peut s’y asseoir à l’ombre, sur la place d’Odse.",
  ],
  [
    "place",
    "De quoi le sol de la place est-il couvert ?",
    ["De pavés", "De sable", "D’herbe", "De planches"],
    "Ils dessinent de grands cercles autour du puits.",
  ],
  [
    "hotel",
    "Que trouve-t-on entre les deux ailes de l’hôtel ?",
    ["Une piscine", "Un court de tennis", "Un manège", "Un verger"],
    "La piscine de Vazur Garsbika, l’hôtel au bord de la mer.",
  ],
  [
    "hotel",
    "De quelle couleur sont les grandes coupoles ?",
    ["Bleues", "Dorées", "Vertes", "Rouges"],
    "Elles brillent au soleil, de chaque côté de la piscine.",
  ],
  [
    "boucherie",
    "Quel animal doré orne la façade ?",
    ["Un cochon", "Un coq", "Un taureau", "Un cheval"],
    "C’est la boucherie d’Odse.",
  ],
  [
    "boucherie",
    "De quelle couleur est la porte ?",
    ["Bleue", "Rouge", "Verte", "Jaune"],
    "Une double porte bleue, sous un grand toit rouge.",
  ],
  [
    "boucherie",
    "Combien de fenêtres y a-t-il juste sous le cochon doré ?",
    ["Quatre", "Deux", "Six", "Huit"],
    "Quatre fenêtres fleuries, bien alignées.",
  ],
  [
    "moulin",
    "De quelle couleur est le toit du moulin ?",
    ["Bleu", "Rouge", "Vert", "Noir"],
    "Un petit toit pointu, bleu comme ceux du château.",
  ],
  [
    "moulin",
    "Qu’est-ce qui passe à côté du moulin ?",
    ["Un chemin de terre", "Une rivière", "Une voie ferrée", "Un canal"],
    "On y voit encore la trace des roues.",
  ],
  [
    "osteka",
    "De quelle forme sont les coupoles de l’église ?",
    ["En forme de bulbe", "Toutes plates", "En pyramide", "En cube"],
    "Östéka est célèbre pour ses bulbes colorés.",
  ],
  [
    "osteka",
    "De quelle couleur est la coupole la plus haute ?",
    ["Dorée", "Noire", "Violette", "Rose"],
    "Elle domine toutes les autres.",
  ],
  [
    "odse",
    "Qu’est-ce qui borde ce village ?",
    ["L’eau", "Le désert", "La neige", "Une montagne"],
    "Odse est un vieux village au bord de l’eau.",
  ],
  [
    "odse",
    "Comment passe-t-on sur l’autre rive ?",
    ["Par un pont", "Par un tunnel", "En téléphérique", "À la nage seulement"],
    "On voit le pont en bas de l’image, à droite.",
  ],
  [
    "observatoire",
    "Qu’est-ce qui dépasse de la coupole ?",
    ["Une lunette", "Un drapeau", "Une cheminée", "Une échelle"],
    "Yekalyosta est l’observatoire de la ville.",
  ],
  [
    "ragnarok",
    "Quel dessin doré brille au-dessus de la porte ?",
    ["Un arbre", "Un soleil", "Un poisson", "Une étoile"],
    "Dans les légendes du Nord, un arbre géant relie les mondes.",
  ],
  [
    "ragnarok",
    "En quoi est bâti ce temple ?",
    ["En bois", "En brique", "En verre", "En métal"],
    "Ragnarok est un temple de bois du Nord.",
  ],
  [
    "phare",
    "De quelles couleurs est ce phare ?",
    ["Rouge et blanc", "Bleu et jaune", "Noir et vert", "Tout gris"],
    "Les bandes aident les marins à le reconnaître en plein jour.",
  ],
  [
    "phare",
    "De quelle couleur est la porte du phare ?",
    ["Rouge", "Verte", "Jaune", "Noire"],
    "Rouge, comme ses bandes.",
  ],
  [
    "chateau",
    "De quelle couleur sont les toits du château ?",
    ["Bleus", "Rouges", "Verts", "Noirs"],
    "Bleu royal : c’est Dasteorguaska, le château du roi Franck.",
  ],
  [
    "chateau",
    "Quel est ce grand rectangle vert, sur le toit ?",
    ["Une verrière", "Un étang", "Une pelouse", "Un tapis"],
    "Un toit de verre, qui laisse entrer la lumière.",
  ],
  [
    "pont",
    "Quel dessin orne le sol devant la porte ?",
    ["Une rose des vents", "Un dragon", "Un damier", "Une couronne"],
    "On la retrouve aussi dans la salle de bal.",
  ],
];

/* ---- Fabriquer les questions ---- */
const plusOne = (list, rand) => list[Math.floor(rand() * list.length)];
// Un nombre et son unité, ou les deux moitiés d’une heure, ne se séparent jamais en bout de ligne.
const plusTight = (text) =>
  text
    .replace(/(\d) (?=(?:\d{3}|h|km|m|cm|kg|g|°C|%|ans|mètres|degrés|minutes|heures)(?![\p{L}\d]))/gu, "$1\u00a0")
    .replace(/(\d\u00a0h) (?=\d)/g, "$1\u00a0");
// La dernière touche, commune à toutes les questions de ce fichier.
const plusNeat = (q) => ({ ...q, text: plusTight(q.text), info: plusTight(q.info) });
// Tire un élément que la partie n’a pas encore montré. « seen » retient les éléments, les mots et les photos.
function plusPick(list, rand, seen, mark = (v) => v) {
  const fresh = list.filter((v) => !seen.has(mark(v))),
    one = plusOne(fresh.length ? fresh : list, rand);
  seen.add(mark(one));
  return one;
}
const plusWordOf = (v) => normal(v[1]);
const plusPhotoOf = (v) => v[0];
// Les lieux à deviner, sans l’arène : elle reste une surprise du jeu.
const plusSights = imSights.filter((v) => v[0] !== "arene");
const plusViews = imViews.filter((v) => v[0] !== "arene");
// Les listes où piocher. Une collection peut en imposer une autre.
const plusBanks = {
  blanks: plusSayings.concat(plusGaps),
  pairs: plusTwins.concat(plusLinks),
  groups: plusNets.concat(plusSplits),
  odd: plusOuts.concat(plusOdds),
  versus: plusRanks.concat(plusTallies),
};
function plusOptions(rand, options, more = {}) {
  const order = drawLots([...options.keys()], rand);
  return { options: order.map((i) => options[i]), right: order.indexOf(0), ...more };
}
// Le nombre de lettres se compte tout seul.
function plusLetterRace(rand, level) {
  const sizes = new Map();
  for (const word of drawLots(plusLengths, rand)) if (!sizes.has(word.length)) sizes.set(word.length, word);
  return {
    text: "Combien de lettres dans ce mot ?",
    info: "Compte dans ta tête, par petits paquets de deux ou trois lettres.",
    data: {
      items: [...sizes.values()].slice(0, level > 1 ? 5 : 4).map((word) => [word, word.length]),
      unit: "lettres",
    },
  };
}
function plusSumRace(rand, level) {
  const items = new Map();
  while (items.size < (level > 1 ? 5 : 4)) {
    const a = 11 + Math.floor(rand() * 30 * level),
      b = 6 + Math.floor(rand() * 25 * level),
      [text, value] = plusOne(
        [
          [`${a} + ${b}`, a + b],
          [`${a + b} − ${b}`, a],
          [`${3 + (a % 9)} × ${3 + (b % 9)}`, (3 + (a % 9)) * (3 + (b % 9))],
          [`La moitié de ${2 * a}`, a],
          [`Le double de ${b}`, 2 * b],
        ],
        rand,
      );
    if (![...items.values()].some((v) => Math.abs(v - value) < 2)) items.set(text, value);
  }
  return {
    text: "Quel calcul donne le plus ?",
    info: "Pas besoin du résultat exact : un ordre de grandeur suffit souvent.",
    data: { items: [...items], unit: "" },
  };
}
// Un jeu d’adresse garde son texte et prend la difficulté demandée.
const plusGame = (kind, data) => (rand, level) => {
  const made = kinds[kind].demo(rand);
  return { ...made, data: { ...made.data, ...data(level, rand) } };
};
// Une question de chaque type : (rand, niveau de 1 à 3, ce qui a déjà servi, une liste imposée).
const plusDeal = {
  truth(rand, level, seen, bank = plusFacts) {
    const [text, right, info] = plusPick(bank, rand, seen);
    return { text, info, data: { right } };
  },
  multi(rand, level, seen, bank = plusTicks) {
    const [text, good, bad, info] = plusPick(bank, rand, seen),
      total = level > 1 ? 6 : 5,
      wins = Math.max(total - bad.length, 2 + Math.floor(rand() * (Math.min(4, good.length) - 1))),
      options = drawLots([...drawLots(good, rand, wins), ...drawLots(bad, rand, total - wins)], rand);
    return { text, info, data: { options, rights: [...options.keys()].filter((i) => good.includes(options[i])) } };
  },
  pairs(rand, level, seen, bank = plusBanks.pairs) {
    const [text, pool, info] = plusPick(bank, rand, seen);
    return { text, info, data: { pairs: drawLots(pool, rand, level > 1 ? 5 : 4) } };
  },
  groups(rand, level, seen, bank = plusBanks.groups) {
    const [text, boxes, pools, info] = plusPick(bank, rand, seen),
      each = boxes.length > 2 ? 2 : level > 1 ? 4 : 3,
      items = pools.flatMap((pool, b) =>
        drawLots(pool, rand, each + (boxes.length > 2 && rand() < 0.5 ? 1 : 0)).map((name) => [name, b]),
      );
    return { text, info, data: { boxes, items: drawLots(items, rand) } };
  },
  blanks(rand, level, seen, bank = plusBanks.blanks) {
    const [text, phrase, extras, info] = plusPick(bank, rand, seen);
    return { text, info, data: { phrase, extras } };
  },
  odd(rand, level, seen, bank = plusBanks.odd) {
    const [family, strangers, info] = plusPick(bank, rand, seen),
      [stranger, why] = plusOne(strangers, rand),
      options = drawLots([stranger, ...drawLots(family, rand, Math.min(family.length, level > 1 ? 5 : 4))], rand);
    return {
      text: plusOne(
        ["Trouve l’intrus.", "Lequel n’est pas comme les autres ?", "Un intrus s’est glissé ici. Lequel ?"],
        rand,
      ),
      info: `${why} ${info}`,
      data: { options, right: options.indexOf(stranger) },
    };
  },
  versus(rand, level, seen, bank = plusBanks.versus) {
    const theme = plusPick(bank, rand, seen);
    if (typeof theme === "function") return theme(rand, level);
    const [text, unit, pool, info] = theme;
    return { text, info, data: { items: drawLots(pool, rand, level > 1 ? 5 : 4), unit } };
  },
  letters(rand, level, seen) {
    const size = (v) => v[1].length,
      bank = plusAnagrams.filter((v) =>
        level < 2 ? size(v) < 7 : level < 3 ? size(v) > 5 && size(v) < 9 : size(v) > 7,
      ),
      [text, word, info] = plusPick(bank, rand, seen, plusWordOf);
    return { text, info, data: { word } };
  },
  grid(rand, level, seen) {
    const bank = plusSoups.filter((v) => (level < 2 ? v[1].length < 6 : v[1].length > 4)),
      [text, word, info] = plusPick(bank, rand, seen, plusWordOf);
    return { text, info, data: { word } };
  },
  dial(rand, level, seen) {
    if (rand() < 0.4) return kinds.dial.demo(rand);
    const [text, hours, minutes, info] = plusPick(plusTimes, rand, seen);
    return { text, info, data: { time: (hours % 12) * 60 + minutes } };
  },
  // Une énigme, puis un vrai coffre sans indice au dernier niveau.
  code(rand, level, seen) {
    if (level > 2) {
      const deep = rand() < 0.5 ? 1 : 0,
        [text, tries] = plusOne(plusSafes[deep], rand);
      return {
        text,
        info: "Les couleurs disent tout : commence par des chiffres tous différents.",
        data: { code: null, tries },
      };
    }
    const [text, code, tries, info] = plusPick(plusCodes, rand, seen);
    return { text, info, data: { code, tries } };
  },
  estimate(rand, level, seen) {
    const [text, [min, max, step, value, margin, unit], info] = plusPick(plusGuesses, rand, seen);
    return { text, info, data: { min, max, step, value, margin, unit } };
  },
  count: (rand) => kinds.count.demo(rand),
  mystery(rand, level, seen) {
    const [picture, text, options, info] = plusPick(plusSights, rand, seen, plusPhotoOf),
      veil = plusOne(["pixels", "zoom", "shadow", "strips"], rand);
    return { text, info, picture, data: plusOptions(rand, options, { veil }) };
  },
  // Le drapeau est peint au moment de jouer, comme dans la collection des drapeaux.
  banner(rand, level, seen) {
    const [name, flag, info] = plusPick(flagList, rand, seen),
      others = drawLots(
        flagList.filter((f) => f[0] !== name),
        rand,
        3,
      ).map((f) => f[0]);
    return {
      kind: "mystery",
      text: "Quel drapeau se dévoile ?",
      info: `${name}. ${info}`,
      data: plusOptions(rand, [name, ...others], { veil: plusOne(["pixels", "strips"], rand) }),
      flag,
    };
  },
  scratch(rand, level, seen) {
    const [picture, text, options, info] = plusPick(plusDetails, rand, seen, plusPhotoOf);
    return { text, info, picture, data: plusOptions(rand, options) };
  },
  puzzle(rand, level, seen) {
    const [picture, text, info] = plusPick(plusViews, rand, seen, plusPhotoOf);
    return { text: `Reconstitue ${text}.`, info, picture, data: { size: level + 1 } };
  },
  // Trop sombre ou trop pavé : les retouches s’y verraient mal.
  differ(rand, level, seen) {
    const bank = plusViews.filter((v) => v[0] !== "ragnarok" && v[0] !== "place"),
      [picture, text, info] = plusPick(bank, rand, seen, plusPhotoOf);
    return { text: `Cherche ${level + 2} différences : ${text}.`, info, picture, data: { count: level + 2 } };
  },
  crowd: plusGame("crowd", (level) => ({ level })),
  cards: plusGame("cards", (level) => ({ pairs: [4, 6, 8][level - 1] })),
  gallop: plusGame("gallop", (level) => ({ level })),
  melody: plusGame("melody", (level, rand) => ({ length: 2 + 2 * level - (level > 1 && rand() < 0.5 ? 1 : 0) })),
  rhythm: plusGame("rhythm", (level) => ({ level })),
  maze: plusGame("maze", (level) => ({ level })),
  archer: plusGame("archer", (level) => ({ level })),
};
function plusMake(rand, kind, level, seen, bank) {
  const { kind: real = kind, text, data, info, ...more } = plusDeal[kind](rand, level, seen, bank);
  return plusNeat(ofKind(rand, real, text, data, info, more));
}
const plusAsk = (rand, domain, seen) => {
  const [text, options, info] = plusPick(plusAsks[domain], rand, seen);
  return plusNeat(ask(rand, text, options, info));
};

/* ---- Composer une partie ---- */
// Les jeux longs demandent plus d’une demi-minute : deux à la suite fatigueraient.
const plusLong = new Set(["puzzle", "differ", "crowd", "cards", "melody", "rhythm", "maze", "code", "count"]);
// Range les manches : jamais deux fois de suite le même type, un début rapide, et chaque jeu long glissé entre deux
// manches courtes. Chaque manche est un type, ou une question déjà prête.
function plusWeave(rand, slots) {
  const kindOf = (s) => (s.kind === "banner" ? "mystery" : s.kind),
    long = slots.filter((s) => plusLong.has(s.kind)),
    brief = slots.filter((s) => !plusLong.has(s.kind));
  let best = slots,
    low = Infinity;
  for (let i = 0; i < 60 && low; i++) {
    const rows = drawLots(brief, rand).map((s) => [s]),
      spots = drawLots([...rows.keys()], rand);
    drawLots(long, rand).forEach((s, k) => rows[spots[k % spots.length]].push(s));
    const row = rows.flat(),
      twice = row.filter((s, k) => k && kindOf(row[k - 1]) === kindOf(s)).length;
    if (twice < low) [best, low] = [row, twice];
  }
  return best;
}
const plusSlots = (plan) => Object.entries(plan).flatMap(([kind, n]) => Array.from({ length: n }, () => ({ kind })));
// Du plan à la partie : le niveau monte de 1 à 3 à mesure que l’on avance. « banks » impose une liste à un type.
function plusCompose(rand, slots, banks = {}, top = 3, base = 1) {
  const seen = new Set();
  return plusWeave(rand, slots).map((s, i) =>
    s.ready
      ? s.ready
      : plusMake(rand, s.kind, Math.min(top, base + Math.floor((3 * i) / slots.length)), seen, banks[s.kind]),
  );
}

// Le grand jeu : trois types tirés dans chacune des quatre familles, et aucun ne revient dans la même partie.
// Au plus six jeux longs, pour que l’on souffle toujours entre deux.
const plusFamilies = [
  ["truth", "odd", "multi", "blanks", "pairs", "groups", "versus"],
  ["letters", "estimate", "dial", "grid", "code", "count"],
  ["mystery", "scratch", "puzzle", "crowd", "cards", "differ"],
  ["gallop", "archer", "rhythm", "maze", "melody"],
];
function plusGrand(rand) {
  let taken;
  do taken = plusFamilies.flatMap((family) => drawLots(family, rand, 3));
  while (taken.filter((kind) => plusLong.has(kind)).length > 6);
  return plusCompose(
    rand,
    taken.map((kind) => ({ kind })),
  );
}
// Entre huit et douze phrases vraies sur vingt : impossible de gagner en comptant.
function plusFastFacts(rand, n = 20) {
  const right = Math.round(n * 0.4) + Math.floor(rand() * (Math.round(n * 0.2) + 1)),
    pick = (value, many) =>
      drawLots(
        plusFacts.filter((f) => f[1] === value),
        rand,
        many,
      );
  return drawLots([...pick(1, right), ...pick(0, n - right)], rand).map(([text, value, info]) =>
    plusNeat(ofKind(rand, "truth", text, { right: value }, info, { seconds: 12 })),
  );
}
function plusLetters(rand) {
  const extra = drawLots(["odd", "groups", "versus"], rand, 2).map((kind) => ({ kind }));
  return plusCompose(rand, [...plusSlots({ letters: 4, grid: 3, blanks: 3, pairs: 2 }), ...extra], {
    blanks: plusSayings,
    pairs: plusTwins,
    odd: plusOuts,
    groups: plusNets,
    versus: [plusLetterRace],
  });
}
function plusFalcon(rand) {
  return plusCompose(rand, plusSlots({ mystery: 3, scratch: 3, puzzle: 2, differ: 2, crowd: 1, cards: 1 }));
}
function plusNumbers(rand) {
  return plusCompose(rand, plusSlots({ estimate: 4, versus: 3, count: 2, code: 1, dial: 2 }), {
    versus: [...plusRanks, ...plusTallies, plusSumRace, plusSumRace, plusSumRace],
  });
}
function plusWorld(rand) {
  const seen = new Set(),
    ready = (q) => ({ kind: q.kind, ready: plusNeat(q) }),
    slots = Object.keys(plusAsks).map((domain) => ready(plusAsk(rand, domain, seen)));
  slots.push(ready(write(...plusOne(plusWrites, rand))), ready(sort(...plusOne(plusRows, rand))));
  slots.push(
    ...plusSlots({ multi: 1, pairs: 1, groups: 1, odd: 1, versus: 1, blanks: 1, truth: 1, estimate: 1, banner: 1 }),
  );
  return plusCompose(rand, slots, {
    blanks: plusGaps,
    pairs: plusLinks,
    odd: plusOdds,
    groups: plusSplits,
    versus: plusRanks,
  });
}

packs.push(
  ...[
    {
      n: 12,
      title: "Le grand jeu de Pibo",
      cover: "pibo",
      count: 12,
      about: "Douze manches, douze jeux différents, de plus en plus corsés.",
      make: plusGrand,
    },
    {
      n: 13,
      title: "Vrai ou faux, vite\u00a0!",
      cover: "vraifaux",
      count: 20,
      about: "Vingt phrases étonnantes. Laquelle va te piéger ?",
      make: (r) => plusFastFacts(r),
    },
    {
      n: 14,
      title: "Mots et lettres",
      cover: "mots",
      count: 14,
      about: "Anagrammes, mots cachés, proverbes et paires.",
      make: plusLetters,
    },
    {
      n: 15,
      title: "Œil de faucon",
      cover: "faucon",
      count: 12,
      about: "Puzzles, différences et images mystère du royaume.",
      make: plusFalcon,
    },
    {
      n: 16,
      title: "Nombres fous",
      cover: "nombres",
      count: 12,
      about: "Estime, compte, lis l’heure et ouvre le coffre.",
      make: plusNumbers,
    },
    {
      n: 17,
      title: "Le tour du monde",
      cover: "monde",
      count: 16,
      about: "Pays, animaux, savants, rois et chefs-d’œuvre.",
      make: plusWorld,
    },
  ].map((p) => ({ ...p, id: packId(p.n), art: p.n % 6, builtin: true, published: true, locked: false })),
);

/* ---- Les anciennes collections jouent aussi aux nouveaux jeux ---- */
// La même question, jouée autrement : une image se dévoile, un mot se remet en ordre, une réponse se juge.
// « words » : seulement là où la réponse est un mot que l’on peut retrouver.
function plusTwist(rand, q, words = false) {
  if (q.kind !== "choice" || q.notes) return q;
  const { options, right, picture, flag, seconds } = q,
    good = options[right],
    word = good.replace(/^(Les? |La |L’|Une? |Du |Des )/, "").toLocaleUpperCase("fr"),
    more = { ...(seconds && { seconds }), ...(picture && { picture }), ...(flag && { flag }) };
  if (picture || flag) {
    const veil = plusOne(flag ? ["pixels", "strips"] : ["pixels", "zoom", "shadow", "strips"], rand);
    return ofKind(rand, "mystery", q.text, { options, right, veil }, q.info, more);
  }
  if (words && /^\p{Lu}{5,9}$/u.test(word)) return ofKind(rand, "letters", q.text, { word }, q.info, more);
  const yes = Number(rand() < 0.5),
    said = yes ? good : options[(right + 1 + Math.floor(rand() * (options.length - 1))) % options.length],
    text = q.text.endsWith("= ?")
      ? q.text.replace("?", said)
      : `${q.text} ${said[0].toLocaleUpperCase("fr") + said.slice(1)}.`;
  return ofKind(
    rand,
    "truth",
    text,
    { right: yes },
    yes || q.info.toLowerCase().includes(good.toLowerCase()) ? q.info : `${good}. ${q.info}`,
    more,
  );
}
const plusSpice = (rand, list, { odds = 0.55, words = false, games = [], banks = {} } = {}) => {
  const asks = list
    .map((q) => (rand() < odds ? plusTwist(rand, q, words) : q))
    .map((q) => ({ kind: q.kind, ready: q }));
  return plusCompose(rand, [...asks, ...plusSlots(Object.fromEntries(games))], banks);
};
const plusAgain = {
  2: (r, list) => plusSpice(r, list),
  3: (r, list) => plusSpice(r, list),
  4: (r) =>
    plusSpice(r, wordQuestions(r, 9), {
      odds: 0.4,
      games: [["pairs", 3]],
      banks: {
        pairs: [0, 1, 2].map((i) => [
          ["Relie chaque mot à son sens.", "Retrouve les sens.", "Qui veut dire quoi ?"][i],
          words,
          "Tous ces mots viennent de la langue de Franck.",
        ]),
      },
    }),
  5: (r) =>
    plusSpice(r, earQuestions(r, 8), {
      games: [
        ["melody", 2],
        ["rhythm", 2],
      ],
    }),
  6: (r) => [...plusSpice(r, flagQuestions(r)), drawFlag],
  7: (r, list) => plusSpice(r, list, { odds: 0.65, words: true }),
  8: (r) =>
    plusSpice(r, thanksQuestions(r, 11), {
      odds: 0.4,
      games: [["pairs", 3]],
      banks: {
        pairs: ["Relie chaque langue à son merci.", "Qui dit merci comment ?", "Retrouve les mercis."].map((text) => [
          text,
          thanks.filter((t) => t[0] !== "islandais"),
          "Un merci dans la langue du pays ouvre toutes les portes.",
        ]),
      },
    }),
  9: (r) =>
    plusSpice(r, sums(r, 11), {
      odds: 0.45,
      games: [
        ["versus", 3],
        ["count", 1],
      ],
      banks: { versus: [plusSumRace] },
    }),
  10: (r, list) => plusSpice(r, list, { odds: 0.65, words: true }),
};
for (const p of packs) {
  const again = plusAgain[p.n],
    plain = p.make;
  if (again) p.make = (r) => again(r, plain(r));
}

/* ---- Un peu de tout, anciennes et nouvelles questions ---- */
const plusQuick = ["truth", "odd", "mystery", "letters", "estimate", "multi", "banner", "world"];
const plusMedium = ["pairs", "groups", "blanks", "versus", "grid", "dial", "gallop", "scratch", "archer"];
const plusHeavy = ["puzzle", "crowd", "cards", "melody", "rhythm", "maze", "differ", "code", "count"];
// Environ 60 % de questions rapides (la moitié vient des anciennes collections), 25 % de jeux, 15 % de grands jeux.
// light : pour le mode Sans fin. Pas de coffre, de calculs ni de différences, et jamais le niveau le plus dur.
function mixPlus(rand, n, { light = false, lap = 0 } = {}) {
  const heavy = light ? plusHeavy.slice(0, 6) : plusHeavy,
    big = Math.round(n * 0.15),
    games = Math.round(n * 0.25),
    old = Math.ceil((n - big - games) / 2),
    asked = new Set(),
    fill = (list, many) => {
      const lots = [];
      while (lots.length < many) lots.push(...drawLots(list, rand));
      return lots.slice(0, many).map((kind) => ({ kind }));
    },
    slots = [
      ...mixture(rand, old)
        .map((q) => (rand() < 0.5 ? plusTwist(rand, q) : q))
        .map((q) => ({ kind: q.kind, ready: q })),
      ...fill(plusQuick, n - big - games - old).map((s) => {
        if (s.kind !== "world") return s;
        const q =
          rand() < 0.25
            ? plusNeat(write(...plusOne(plusWrites, rand)))
            : plusAsk(rand, plusOne(Object.keys(plusAsks), rand), asked);
        return { kind: q.kind, ready: q };
      }),
      ...fill(plusMedium, games),
      ...fill(heavy, big),
    ];
  return plusCompose(rand, slots, {}, light ? 2 : 3, lap ? 2 : 1);
}
