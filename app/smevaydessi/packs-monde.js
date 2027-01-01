/* ---- Collection 18 : le Test du monde ---- */
// Trente questions par partie : six extraits à écouter, puis des questions tirées à parts égales dans neuf thèmes.
// Une question s’écrit [type, énoncé, données, explication, options]. Dans « choice », la bonne réponse est la première.
// Options : « id » nomme une question ; « not » cite celles qui lui souffleraient la réponse, jamais tirées avec elle ;
// « late » la garde pour la fin, après l’extrait venu des montagnes.
const worldN = 18;
const worldThemes = {
  sons: "Les extraits",
  idees: "Les idées de Franck",
  neuro: "Neurodivergences",
  histoire: "Histoire du monde",
  nord: "Scandinavie et Nord",
  langues: "Langues",
  musiques: "Musiques du monde",
  societe: "Sociologie",
  psycho: "Psychologie",
  polymathes: "Polymathes",
};

/* ---- Les six extraits ---- */
// Le numéro est celui du fichier. Aucun titre ne se lit avant la réponse.
const worldClips = {
  1: [
    [
      "choice",
      "En hiver, son logement est « frette ». Que veut dire ce mot ?",
      ["Très froid", "Très sombre", "Très bruyant", "Très étroit"],
      "C’est un mot familier du Québec. Quand il fait « frette », il fait encore plus froid que froid.",
    ],
    [
      "choice",
      "Il habite un « trois et demi ». Qu’est-ce que c’est ?",
      ["Un petit appartement", "Un vieux bateau", "Une chambre d’hôtel", "Une maison à étages"],
      "Au Québec, on compte les pièces : trois pièces, et la « demie », c’est la salle de bain.",
    ],
    [
      "choice",
      "De quoi rêve-t-il, la nuit ?",
      ["D’un petit terrain à lui", "D’une grande ville éclairée", "D’un long voyage en mer", "D’un métier mieux payé"],
      "Il parle d’un « lopin de terre ». Un lopin, c’est un petit morceau de terrain.",
    ],
  ],
  2: [
    [
      "choice",
      "Ce couplet parle d’une jeune fille. Pourquoi pleure-t-elle parfois au réveil ?",
      [
        "Une grande famille lui manque",
        "Une amie l’a beaucoup déçue",
        "Son travail la fatigue trop",
        "Son pays natal est trop loin",
      ],
      "Elle a rêvé d’une grande table entourée d’enfants. Le rêve dit ce qui lui manque.",
    ],
    [
      "choice",
      "La chanson s’appelle « Dégénérations ». Quels mots se cachent dans ce titre ?",
      ["Dégénérer et générations", "Déménager et régions", "Dégeler et saisons", "Dégainer et munitions"],
      "D’une génération à l’autre, quelque chose se perd. Mes Aïeux, un groupe du Québec, l’a sortie en 2004.",
    ],
    [
      "choice",
      "Quelle est la morale cachée derrière cette chanson ?",
      [
        "On a gagné en liberté, mais perdu le lien entre générations",
        "On a gagné en sagesse, mais les anciens refusent de le voir",
        "On a perdu le goût de l’effort, et les jeunes sont coupables",
        "On a changé d’époque, mais chaque génération vit pareil",
      ],
      "Plus de liberté et de confort, mais moins de terre, de famille et de fête partagées : c’est le sens de la chanson. Chacun peut l’entendre autrement.",
    ],
  ],
  3: [
    [
      "choice",
      "De quel pays vient cette musique ?",
      ["De Géorgie", "De Finlande", "De Mongolie", "D’Irlande"],
      "La Géorgie est aussi célèbre pour ses chants à plusieurs voix, distingués par l’UNESCO en 2001.",
    ],
    [
      "choice",
      "Cette musique vient des montagnes. Lesquelles ?",
      ["Le Caucase", "Les Carpates", "L’Atlas", "L’Oural"],
      "Le nord de la Géorgie est en plein Caucase. Le titre, « Mtielta Tamashobani », veut dire à peu près : jeux des montagnards.",
    ],
  ],
  4: [
    [
      "choice",
      "Quel instrument entends-tu ?",
      ["La cornemuse", "L’accordéon", "La vielle à roue", "Le violon"],
      "Sa poche garde l’air en réserve. Le son continue donc même quand on reprend son souffle.",
    ],
    [
      "choice",
      "De quoi s’agit-il ?",
      ["D’une musique grantesbique", "D’une musique bretonne", "D’une musique écossaise", "D’une musique irlandaise"],
      "C’est « Глезсрашскассобару О абос », une musique grantesbique jouée à la cornemuse.",
    ],
  ],
  5: [
    [
      "choice",
      "De quel peuple vient cette chanson ?",
      ["Des Nogaïs", "Des Samis", "Des Basques", "Des Touaregs"],
      "Les Nogaïs sont un peuple turcique. Ils vivent surtout dans les steppes, au nord du Caucase.",
    ],
    [
      "choice",
      "De quoi parle surtout cette chanson ?",
      ["D’un instrument de musique", "D’une grande bataille", "D’un mariage au village", "D’une tempête en mer"],
      "Elle s’appelle « Домбыра » : la dombra. Ce luth, on le prend pour consoler son cœur.",
    ],
    [
      "choice",
      "Combien de cordes la dombra a-t-elle, d’habitude ?",
      ["Deux", "Quatre", "Cinq", "Six"],
      "Les Nogaïs et les Kazakhs jouent de ce luth au long manche. Deux cordes suffisent pour raconter toute une histoire.",
    ],
  ],
  6: [
    [
      "choice",
      "Une voix parle. Quelle est cette langue ?",
      ["Le grantesbi", "Le lituanien", "Le géorgien", "L’arménien"],
      "C’est le grantesbi, la langue du royaume, celle que l’on entend dans Obaytar. L’extrait s’appelle « Карзенгиөра ».",
    ],
  ],
};

/* ---- Les neuf thèmes ---- */
const worldBank = {
  idees: [
    [
      "choice",
      "Pour Franck, qu’est-ce que l’autoromantisme ?",
      [
        "Être soi-même son grand amour",
        "Être fidèle à son premier amour",
        "Être aimé de tous ceux qu’on croise",
        "Être heureux seulement en solitaire",
      ],
      "Ses mots : « être soi-même son grand amour et en tirer toutes les conséquences ».",
    ],
    [
      "truth",
      "Pour Franck, seul un autoromantique peut définir l’autoromantisme.",
      1,
      "Il ajoute que ce n’est « certainement pas un mot cliché ».",
    ],
    [
      "truth",
      "Pour Franck, l’autoromantique s’admire, comme Narcisse devant son reflet.",
      0,
      "Ses mots : « L’autoromantique ne s’admire pas, il travaille sur lui-même. »",
    ],
    [
      "choice",
      "Pour Franck, qu’est-ce que l’autoromantique aime en lui ?",
      ["La personne qu’il devient", "L’image qu’il est déjà", "L’enfant qu’il a été", "Le souvenir qu’il laissera"],
      "Ses mots : « Il n’aime pas l’image qu’il est déjà, mais la personne qu’il devient. »",
    ],
    [
      "choice",
      "Pour Franck, « on a construit l’étage sans les fondations ». Qu’a-t-on oublié ?",
      [
        "D’apprendre à vivre avec soi-même",
        "D’apprendre à vivre avec les autres",
        "D’apprendre à gagner sa vie seul",
        "D’apprendre à respecter les anciens",
      ],
      "L’étage, c’est la vie ensemble. Les fondations, c’est la vie avec soi-même : pour lui, elle vient d’abord.",
    ],
    [
      "choice",
      "Pour Franck, pourquoi l’amour de soi ne connaît-il pas de divorce ?",
      [
        "On ne se quitte pas soi-même",
        "On se pardonne toujours tout",
        "On ne se marie pas avec soi",
        "On finit par s’oublier un peu",
      ],
      "Ses mots : « Pas de trahison, pas de déception, pas de divorce : on ne se quitte pas. »",
    ],
    [
      "choice",
      "Pour Franck, d’où vient la paresse de celui qui ne s’estime pas ?",
      [
        "Il ne voit pas pour qui faire des efforts",
        "Il croit déjà tout savoir sur tout",
        "Il préfère laisser les autres travailler",
        "Il a peur de ne pas réussir tout de suite",
      ],
      "Il se dit : « À quoi bon apprendre ? » Pour Franck, celui qui s’aime a envie d’apprendre.",
    ],
    [
      "pairs",
      "Pour Franck, que veut dire chaque image ?",
      [
        ["Une maison sur le terrain d’un autre", "L’amour tourné vers l’extérieur"],
        ["Le sol sous les autres philosophies", "L’autoromantisme"],
        ["Vouloir lire avant l’alphabet", "Aimer un autre avant de s’aimer soi-même"],
        ["Un livre qu’on n’a pas lu", "Ce qu’on ne peut pas juger"],
      ],
      "L’autoromantique, lui, « aime là où il habite » : il bâtit sa maison sur son propre terrain.",
    ],
    [
      "multi",
      "Selon Franck, l’amour de soi apporte tout. Quels exemples donne-t-il ?",
      [
        ["Le savoir", "L’envie", "Le courage", "La santé"],
        ["La gloire", "La richesse", "Le pouvoir"],
      ],
      "Il ne cite ni l’argent ni la gloire. « Apprendre maintient en vie, et l’amour de soi donne envie d’apprendre. »",
      { id: "idees-tout" },
    ],
    [
      "text",
      "Pour Franck, « la médiocrité n’est pas un manque d’esprit ». C’est un manque de quoi ?",
      [
        "D’amour",
        "D'amour",
        "Amour",
        "L’amour",
        "L'amour",
        "De l’amour",
        "De l'amour",
        "Amour de soi",
        "D’amour de soi",
        "D'amour de soi",
        "L’amour de soi",
        "L'amour de soi",
        "De l’amour de soi",
        "De l'amour de soi",
        "Un manque d’amour",
        "Un manque d'amour",
        "Manque d’amour",
        "Manque d'amour",
      ],
      "Pour lui, ce qui manquait à ceux qui se moquaient n’était pas l’intelligence, mais l’amour de soi.",
      { not: ["idees-tout"] },
    ],
    [
      "choice",
      "Pour Franck, que faut-il regarder quand il y a un point noir sur une grande page blanche ?",
      ["La blancheur tout autour", "Le point noir au milieu", "Le bord de la feuille", "La main qui l’a dessiné"],
      "Le point noir n’est qu’une petite partie de ta journée. Et « une minute ne détruit pas l’heure ».",
    ],
    [
      "choice",
      "Un texte de Franck s’appelle « Ex Nihilo Nihil ». Que dit ce latin ?",
      ["Rien ne vient de rien", "Rien ne dure toujours", "Rien n’est jamais perdu", "Rien n’arrive par hasard"],
      "L’idée remonte au philosophe grec Parménide. Le poète romain Lucrèce l’a reprise en latin.",
    ],
    [
      "groups",
      "Sur le site de Franck, que donne chaque côté de la double exceptionnalité ?",
      {
        "Haut potentiel": ["La profondeur", "La rapidité", "La vue d’ensemble"],
        TDAH: ["L’élan", "Le courage", "La curiosité"],
      },
      "« L’un comprend, l’autre ose », dit l’enregistrement. C’est un regard, pas une règle pour tous.",
      { not: ["neuro-sens", "neuro-double"] },
    ],
  ],
  neuro: [
    [
      "pairs",
      "Relie chaque mot à ce qu’il touche surtout.",
      [
        ["Dyslexie", "La lecture"],
        ["Dyscalculie", "Les nombres et le calcul"],
        ["Dyspraxie", "Les gestes et la coordination"],
        ["Dysphasie", "Le langage parlé"],
        ["Syndrome de Tourette", "Les tics"],
      ],
      "Aucun de ces mots ne mesure l’intelligence. Une même personne peut être concernée par plusieurs.",
      { id: "neuro-dys", not: ["neuro-intrus", "neuro-chinois", "neuro-tourette", "neuro-dates"] },
    ],
    [
      "text",
      "Quel mot, né dans les années 1990, dit que les cerveaux humains sont tous différents ?",
      ["Neurodiversité", "La neurodiversité", "Neuro-diversité", "La neuro-diversité", "Neuro diversité"],
      "En 1998, le journaliste Harvey Blume écrit que la neurodiversité est peut-être aussi précieuse que la biodiversité.",
      { id: "neuro-mot", not: ["neuro-origine", "neuro-dates", "neuro-divergent"] },
    ],
    [
      "choice",
      "Selon un article scientifique de 2024, d’où vient l’idée de neurodiversité ?",
      [
        "De personnes neurodivergentes, ensemble",
        "D’une sociologue, seule dans sa thèse",
        "D’un journaliste, seul dans son article",
        "De médecins de Vienne, dans un hôpital",
      ],
      "On citait surtout Judy Singer. En fait, l’idée a mûri dans des groupes de discussion en ligne.",
      { id: "neuro-origine" },
    ],
    [
      "choice",
      "Qui a créé le mot « neurodivergent », vers l’an 2000 ?",
      ["Kassiane Asasumasu", "Temple Grandin", "Judy Singer", "Lorna Wing"],
      "Cette militante voulait un mot large. Il ne désigne donc pas seulement l’autisme.",
      { id: "neuro-divergent" },
    ],
    [
      "truth",
      "Une personne avec un TDAH peut rester très concentrée sur ce qui la passionne.",
      1,
      "On appelle cela l’hyperfocalisation. Elle peut aussi exister sans TDAH.",
      { id: "neuro-focus" },
    ],
    [
      "truth",
      "Le TDAH s’arrête à l’âge adulte.",
      0,
      "Il peut durer toute la vie. Ses signes changent souvent avec l’âge.",
    ],
    [
      "truth",
      "La dyslexie existe aussi chez les lecteurs du chinois.",
      1,
      "Elle ne touche pas que les alphabets, et elle ne vient pas d’un manque d’intelligence.",
      { id: "neuro-chinois" },
    ],
    [
      "truth",
      "La plupart des personnes avec un syndrome de Tourette disent des gros mots malgré elles.",
      0,
      "Seule une minorité est concernée. Ce syndrome se reconnaît à des tics de gestes et de voix.",
      { id: "neuro-tourette" },
    ],
    [
      "groups",
      "Range chaque mot : trouble du neurodéveloppement reconnu, ou non ?",
      {
        "Trouble reconnu": ["Autisme", "TDAH", "Dyslexie"],
        "Pas un trouble": ["Haut potentiel", "Timidité", "Être gaucher"],
      },
      "Le haut potentiel est une particularité, pas un trouble. Mais on peut avoir les deux à la fois.",
    ],
    [
      "odd",
      "Trois de ces mots sont des troubles « dys ». Trouve l’intrus.",
      ["Dystopie", "Dyslexie", "Dyspraxie", "Dyscalculie"],
      "Une dystopie est un monde imaginaire où tout va mal. En grec, « dys- » dit la difficulté.",
      { id: "neuro-intrus" },
    ],
    [
      "multi",
      "Chez certaines personnes autistes, les sens réagissent plus ou moins fort. Que peut-il arriver ?",
      [
        ["Un bruit banal devient gênant", "Une douleur se remarque peu", "Une lumière fascine longtemps"],
        ["La vue baisse d’année en année", "Le goût disparaît à l’adolescence"],
      ],
      "On parle d’hypersensibilité ou d’hyposensibilité sensorielle. Cela varie beaucoup d’une personne à l’autre.",
    ],
    [
      "multi",
      "Quels sont les trois grands signes possibles du TDAH ?",
      [
        ["L’inattention", "L’hyperactivité", "L’impulsivité"],
        ["Le somnambulisme", "Le bégaiement", "L’amnésie"],
      ],
      "Ils ne sont pas toujours tous là. Et seul un professionnel formé peut poser un diagnostic.",
    ],
    [
      "order",
      "Range ces étapes, de la plus ancienne à la plus récente.",
      [
        "Gilles de la Tourette décrit neuf cas de tics",
        "Bleuler crée le mot « autisme »",
        "Soukhareva observe six garçons autistes",
        "Kanner décrit l’autisme de onze enfants",
        "« Neurodiversité » paraît dans la presse",
      ],
      "1885, vers 1910, 1925, 1943 et 1998. À Moscou, Grounia Soukhareva a devancé Kanner de dix-huit ans.",
      { id: "neuro-dates" },
    ],
    [
      "pairs",
      "Relie chaque mot à son sens.",
      [
        ["Masquage", "Cacher ses différences en société"],
        ["Hyperfocalisation", "Se plonger à fond dans un sujet"],
        ["Double exceptionnalité", "Un haut potentiel avec un trouble"],
        ["Stimming", "Répéter un geste qui apaise"],
        ["Neurotypique", "Qui fonctionne comme la majorité"],
      ],
      "Le mot « stimming » vient de l’anglais. Beaucoup de gens ont de petits gestes de ce genre, comme jouer avec leurs cheveux.",
      { id: "neuro-sens", not: ["neuro-focus", "neuro-masque", "neuro-double"] },
    ],
    [
      "choice",
      "En 2012, Damian Milton décrit le « problème de la double empathie ». Quelle est son idée ?",
      [
        "L’incompréhension va dans les deux sens",
        "L’empathie diminue toujours avec l’âge",
        "L’empathie s’apprend seulement à l’école",
        "L’empathie manque à une personne sur deux",
      ],
      "Ce chercheur est lui-même autiste. Pour lui, personnes autistes et non autistes peuvent mal se comprendre.",
    ],
    [
      "choice",
      "À partir de quel QI parle-t-on en général de haut potentiel ?",
      ["130", "110", "120", "150"],
      "Cela fait un peu plus de 2 % des gens. C’est une convention : un chiffre ne résume jamais une personne.",
    ],
    [
      "choice",
      "Pourquoi des personnes autistes cachent-elles parfois leurs différences ?",
      [
        "Pour s’intégrer et éviter le rejet",
        "Pour apprendre plus vite à l’école",
        "Pour garder un secret de famille",
        "Pour obtenir plus tôt un diagnostic",
      ],
      "On appelle cela le masquage. Cet effort peut épuiser, racontent des adultes autistes dans une étude de 2017.",
      { id: "neuro-masque" },
    ],
    [
      "choice",
      "Pourquoi la double exceptionnalité passe-t-elle parfois inaperçue ?",
      [
        "Le talent et le trouble se cachent l’un l’autre",
        "Le talent finit toujours par effacer le trouble",
        "Le trouble n’apparaît jamais avant l’âge adulte",
        "Le talent se remarque seulement dans les arts",
      ],
      "Le talent peut compenser le trouble, et le trouble freiner le talent. De loin, tout semble « dans la moyenne ».",
      { id: "neuro-double" },
    ],
  ],
  histoire: [
    [
      "pairs",
      "Relie chaque souverain à ce qu’il a gouverné.",
      [
        ["Mansa Moussa", "L’empire du Mali"],
        ["Shaka", "Le royaume zoulou"],
        ["Pachacutec", "L’empire inca"],
        ["Ashoka", "L’empire maurya, en Inde"],
        ["Kamehameha", "Le royaume d’Hawaï"],
      ],
      "Mansa Moussa régnait au XIVᵉ siècle. Kamehameha, lui, a réuni toutes les îles d’Hawaï en 1810.",
      { id: "histoire-rois", not: ["histoire-dates"] },
    ],
    [
      "text",
      "Quel pays a, le premier, donné aux femmes le droit de vote national, en 1893 ?",
      ["Nouvelle-Zélande", "La Nouvelle-Zélande", "Nouvelle Zélande", "La Nouvelle Zélande", "New Zealand"],
      "Kate Sheppard a mené le combat. Près de 32 000 femmes avaient signé les pétitions de 1893.",
    ],
    [
      "choice",
      "Quel pays est né en 1804 d’une révolte d’esclaves victorieuse ?",
      ["Haïti", "Cuba", "La Jamaïque", "Le Brésil"],
      "Jean-Jacques Dessalines a proclamé l’indépendance d’Haïti le 1ᵉʳ janvier 1804.",
    ],
    [
      "choice",
      "Avec quoi les Incas gardaient-ils leurs comptes ?",
      ["Des cordelettes à nœuds", "Des tablettes d’argile", "Des bâtons à encoches", "Des coquillages gravés"],
      "On les appelle des quipus. La forme des nœuds et la couleur des fils portaient l’information.",
    ],
    [
      "order",
      "Range ces moments, du plus ancien au plus récent.",
      [
        "La grande pyramide de Khéops",
        "Le règne d’Ashoka, en Inde",
        "Gengis Khan, chef de tous les Mongols",
        "La chute de la capitale aztèque",
        "L’élection de Nelson Mandela",
      ],
      "Vers −2560, vers −268, en 1206, en 1521 et en 1994. Entre Khéops et Mandela, il y a plus de 4 500 ans.",
      { id: "histoire-dates" },
    ],
    [
      "choice",
      "Quel pays d’Afrique doit son nom aux ruines d’une grande cité de pierre ?",
      ["Le Zimbabwe", "Le Ghana", "L’Éthiopie", "Le Botswana"],
      "Le nom vient du shona et évoque des maisons de pierre. On a bâti Grand Zimbabwe à partir du XIᵉ siècle.",
    ],
    [
      "truth",
      "Des gens vivaient déjà en Australie 30 000 ans avant les pyramides d’Égypte.",
      1,
      "Les Aborigènes y vivent depuis environ 50 000 ans, peut-être plus. Les pyramides ont environ 4 600 ans.",
    ],
    [
      "choice",
      "Que voit-on au centre du soleil, sur le drapeau du Kirghizistan ?",
      [
        "Le sommet rond d’une yourte",
        "La roue d’un chariot nomade",
        "Le bouclier rond d’un cavalier",
        "La cible d’un archer à cheval",
      ],
      "C’est le « tunduk », l’ouverture du toit par où entre la lumière. Il rappelle la maison et la famille.",
    ],
  ],
  nord: [
    [
      "groups",
      "Scandinavie au sens strict, ou pays nordique seulement ?",
      { Scandinavie: ["Danemark", "Norvège", "Suède"], "Nordique seulement": ["Finlande", "Islande"] },
      "Ces cinq pays sont nordiques. Mais au sens strict, la Scandinavie, c’est le Danemark, la Norvège et la Suède.",
      { id: "nord-scandinavie" },
    ],
    [
      "truth",
      "Les îles Féroé sont dans l’Union européenne, comme le Danemark.",
      0,
      "Elles font partie du royaume du Danemark, mais elles se gouvernent en grande partie elles-mêmes et restent hors de l’Union.",
    ],
    [
      "pairs",
      "Relie chaque parlement à son pays.",
      [
        ["Althing", "Islande"],
        ["Folketing", "Danemark"],
        ["Storting", "Norvège"],
        ["Riksdag", "Suède"],
        ["Eduskunta", "Finlande"],
      ],
      "L’Althing a été fondé vers 930, en plein air, à Thingvellir. C’est l’un des plus vieux parlements du monde.",
    ],
    [
      "pairs",
      "Relie chaque mot du Nord à son sens.",
      [
        ["Hygge (danois)", "Un moment doux, entre proches"],
        ["Lagom (suédois)", "Ni trop, ni trop peu"],
        ["Sisu (finnois)", "Le courage qui ne lâche pas"],
        ["Friluftsliv (norvégien)", "La vie au grand air"],
        ["Fika (suédois)", "La pause-café à plusieurs"],
      ],
      "Ces mots se traduisent mal en un seul mot français. Chacun dit une petite façon de vivre.",
    ],
    [
      "choice",
      "Que dit la « loi de Jante », célèbre dans les pays du Nord ?",
      [
        "Ne te crois pas meilleur que les autres",
        "Ne parle jamais avant le plus ancien",
        "Ne refuse jamais l’aide de tes voisins",
        "Ne travaille pas après le coucher du soleil",
      ],
      "Aksel Sandemose l’a écrite dans un roman de 1933. Jante est une petite ville imaginaire, où personne ne doit dépasser.",
    ],
    [
      "choice",
      "Que permet l’« allemansrätten », en Suède ?",
      [
        "Marcher et camper dans la nature, même privée",
        "Pêcher et chasser partout, même sans permis",
        "Bâtir une cabane sur un terrain abandonné",
        "Entrer dans les châteaux, même habités",
      ],
      "C’est le droit d’accès de tous à la nature. On reste loin des maisons et des cultures, et on n’abîme rien.",
    ],
    [
      "choice",
      "En Islande, Jón a une fille, Anna. Quel est son nom complet, selon la tradition ?",
      ["Anna Jónsdóttir", "Anna Jónsson", "Anna Jónsen", "Anna Jónova"],
      "« Dóttir » veut dire « fille ». Son frère s’appellerait Jónsson : la plupart des Islandais n’ont pas de nom de famille.",
    ],
    [
      "multi",
      "Sur quels pays s’étend Sápmi, la terre des Samis ?",
      [
        ["Norvège", "Suède", "Finlande", "Russie"],
        ["Danemark", "Islande", "Estonie"],
      ],
      "Sápmi va jusqu’à la presqu’île de Kola, en Russie. Les frontières l’ont coupée bien après l’arrivée des Samis.",
    ],
    [
      "order",
      "Range ces moments de l’histoire du Nord, du plus ancien au plus récent.",
      [
        "L’Union de Kalmar",
        "La fin de l’union Suède-Norvège",
        "L’indépendance de la Finlande",
        "L’Islande devient une république",
        "Le pont entre Copenhague et Malmö",
      ],
      "1397, 1905, 1917, 1944 et 2000. L’Union de Kalmar réunissait le Danemark, la Norvège et la Suède.",
      { not: ["nord-scandinavie"] },
    ],
  ],
  langues: [
    [
      "text",
      "Sequoyah ne savait pas lire, mais il a inventé une écriture. Pour quelle langue ?",
      ["Cherokee", "Le cherokee", "Cherokees", "Tcherokee", "Le tcherokee", "Tsalagi"],
      "Il l’a terminée en 1821. Chaque signe note une syllabe, et un journal cherokee l’utilisait dès 1828.",
      { not: ["langues-saluts"] },
    ],
    [
      "groups",
      "Langue ouralienne ou langue indo-européenne ?",
      {
        Ouralienne: ["Finnois", "Hongrois", "Same du Nord"],
        "Indo-européenne": ["Islandais", "Breton", "Persan"],
      },
      "Des voisins ne sont pas toujours cousins : l’islandais est parent du persan, mais pas du finnois.",
      { id: "langues-familles", not: ["langues-seules"] },
    ],
    [
      "multi",
      "Lesquelles de ces langues n’ont aucune parente connue ?",
      [
        ["Basque", "Bourouchaski", "Sumérien"],
        ["Albanais", "Géorgien", "Hongrois"],
      ],
      "On les appelle des isolats. L’albanais est seul sur sa branche, mais il appartient à la famille indo-européenne.",
      { id: "langues-seules", not: ["langues-slave"] },
    ],
    [
      "choice",
      "Que veut dire le mot « espéranto », dans cette langue ?",
      ["Celui qui espère", "Celui qui parle", "Celui qui voyage", "Celui qui rassemble"],
      "C’était le nom de plume de son inventeur, sur son livre de 1887. Le surnom est resté à la langue.",
      { id: "langues-espoir" },
    ],
    [
      "pairs",
      "Relie chaque langue à la personne qui l’a créée.",
      [
        ["Espéranto", "Zamenhof"],
        ["Volapük", "Schleyer"],
        ["Klingon", "Marc Okrand"],
        ["Na’vi", "Paul Frommer"],
        ["Toki pona", "Sonja Lang"],
      ],
      "Schleyer était prêtre et Zamenhof, oculiste. Le klingon est né pour « Star Trek » et le na’vi pour « Avatar ».",
      { not: ["langues-espoir"] },
    ],
    [
      "choice",
      "P, T, K : l’air est bloqué, puis relâché. Comment appelle-t-on ces consonnes ?",
      ["Des occlusives", "Des fricatives", "Des nasales", "Des latérales"],
      "B, D et G sont aussi des occlusives. La différence : les cordes vocales y vibrent.",
    ],
    [
      "truth",
      "En géorgien, un mot peut commencer par huit consonnes de suite.",
      1,
      "C’est le cas de « gvprtskvni » (გვფრცქვნი), qui veut dire « tu nous épluches ».",
    ],
    [
      "pairs",
      "Relie chaque salut à sa langue. Observe bien l’écriture.",
      [
        ["გამარჯობა", "Géorgien"],
        ["ᎣᏏᏲ", "Cherokee"],
        ["Բարև", "Arménien"],
        ["Γεια σου", "Grec"],
        ["Привет", "Russe"],
      ],
      "Le salut géorgien se lit « gamarjoba ». Il vient du mot qui veut dire « victoire ».",
      { id: "langues-saluts" },
    ],
    [
      "choice",
      "Où l’alphabet cyrillique est-il né, à la fin du IXᵉ siècle ?",
      ["En Bulgarie", "En Russie", "En Serbie", "En Ukraine"],
      "Il porte le nom de saint Cyrille, mais on l’attribue à ses élèves. Cyrille, lui, avait créé l’alphabet glagolitique.",
    ],
    [
      "choice",
      "Quelle langue est la plus proche parente du breton ?",
      ["Le cornique", "Le gallois", "L’irlandais", "Le mannois"],
      "Le cornique vient des Cornouailles, en Grande-Bretagne. Le gallois arrive juste après, l’irlandais est plus éloigné.",
    ],
    [
      "truth",
      "Le géorgien est une langue slave, comme le russe.",
      0,
      "Il appartient aux langues kartvéliennes, une famille du Caucase. Il a aussi sa propre écriture.",
      { id: "langues-slave", late: true },
    ],
    [
      "choice",
      "Quel vieux surnom donne-t-on au Caucase ?",
      ["La montagne des langues", "La montagne des vents", "La montagne des aigles", "La montagne des épées"],
      "On y parle des dizaines de langues, de plusieurs familles. Le surnom vient de géographes arabes du Moyen Âge.",
      { late: true },
    ],
  ],
  musiques: [
    [
      "choice",
      "« Tchakroulo » est un chant géorgien à plusieurs voix. Où est-il parti en 1977 ?",
      [
        "Dans l’espace, avec Voyager",
        "Au pôle Sud, en traîneau",
        "Au fond de l’océan, en sous-marin",
        "Au sommet de l’Everest, à pied",
      ],
      "Il est gravé sur le disque d’or des sondes Voyager, avec d’autres musiques de la Terre.",
      { late: true },
    ],
    [
      "choice",
      "Que fait un chanteur de khöömii, en Mongolie ?",
      [
        "Il chante deux sons en même temps",
        "Il chante tous ses mots à l’envers",
        "Il chante caché derrière un voile",
        "Il chante en claquant des doigts",
      ],
      "Sa gorge tient un son grave. Au-dessus, sa bouche dessine une mélodie qui ressemble à un sifflement.",
    ],
    [
      "truth",
      "Chez les Samis, une personne peut avoir son propre joik, comme un portrait chanté.",
      1,
      "Les Samis disent qu’on « joike » quelqu’un, pas qu’on chante à son sujet. Le chant le rend présent.",
    ],
    [
      "odd",
      "Trois de ces instruments ont des cordes. Trouve l’intrus.",
      ["Duduk", "Kora", "Kantele", "Nyckelharpa"],
      "Le duduk arménien est un instrument à vent, en bois d’abricotier. On souffle dedans, comme dans un hautbois.",
    ],
  ],
  societe: [
    [
      "truth",
      "Pour exister, une norme sociale doit être écrite.",
      0,
      "Beaucoup de normes ne sont écrites nulle part : dire bonjour, faire la queue. On les apprend en regardant les autres.",
    ],
    [
      "choice",
      "Chez Émile Durkheim, qu’est-ce que l’anomie ?",
      [
        "Un affaiblissement des règles communes",
        "Un renforcement des liens familiaux",
        "Un partage plus égal des richesses",
        "Un retour aux traditions anciennes",
      ],
      "Quand les règles communes se brouillent, chacun perd ses repères. Durkheim en parle dès 1893.",
    ],
    [
      "choice",
      "Pierre Bourdieu parle d’« habitus ». De quoi s’agit-il ?",
      [
        "Des façons d’agir et de penser acquises",
        "Des talents présents dès la naissance",
        "Des règles écrites dans un règlement",
        "Des vêtements propres à un métier",
      ],
      "Nous les prenons sans y penser, dans le milieu où nous grandissons. Elles guident ensuite nos goûts et nos gestes.",
    ],
    [
      "multi",
      "Selon Bourdieu, qu’est-ce qui fait partie du capital culturel ?",
      [
        ["Un diplôme", "Une bibliothèque familiale", "Un savoir appris en famille"],
        ["Un compte en banque", "Un réseau d’amis bien placés"],
      ],
      "L’argent est un capital économique. Les relations forment un capital social.",
    ],
    [
      "choice",
      "À quoi Erving Goffman compare-t-il la vie de tous les jours ?",
      ["À une pièce de théâtre", "À un voyage en mer", "À un grand chantier", "À une longue récolte"],
      "Devant les autres, nous jouons un rôle. En coulisses, nous le laissons tomber.",
    ],
    [
      "truth",
      "Une fausse rumeur de faillite peut vraiment faire tomber une banque solide.",
      1,
      "Tout le monde retire son argent, et la banque coule. Robert K. Merton appelle cela une prophétie autoréalisatrice.",
    ],
    [
      "text",
      "Né à Tunis en 1332, il a écrit la « Muqaddima », un grand livre sur les sociétés. Qui est-ce ?",
      [
        "Ibn Khaldoun",
        "Ibn Khaldun",
        "Ibn Khaldûn",
        "Khaldoun",
        "Khaldun",
        "Ibn Kaldoun",
        "Ibn Kaldun",
        "Ibn-Khaldoun",
        "Ibn-Khaldun",
      ],
      "Il y étudie l’« assabiyya », la force qui soude un groupe. Beaucoup voient en lui un ancêtre de la sociologie.",
    ],
    [
      "choice",
      "Qui a décrit la « double conscience » des Noirs américains dans un livre de 1903 ?",
      ["W.\u00a0E.\u00a0B.\u00a0Du\u00a0Bois", "Booker T. Washington", "Frederick Douglass", "Martin Luther King"],
      "C’est le sentiment de toujours se voir à travers le regard des autres. Le livre s’appelle « Les Âmes du peuple noir ».",
    ],
    [
      "choice",
      "Selon Arnold van Gennep, que vit-on au milieu d’un rite de passage ?",
      [
        "Un entre-deux, comme sur un seuil",
        "Une séparation d’avec le groupe",
        "Un retour fêté dans le groupe",
        "Un oubli complet de son passé",
      ],
      "On quitte d’abord son ancien état, on passe par un entre-deux, puis on revient dans le groupe avec un nouveau statut.",
    ],
    [
      "groups",
      "D’où vient leur autorité, selon Max Weber ? Range chaque personne.",
      {
        "La tradition": ["Un roi par héritage", "Un patriarche"],
        "Le charisme": ["Un prophète", "Un héros de guerre"],
        "Les règles": ["Un juge nommé", "Un fonctionnaire"],
      },
      "Weber distingue trois autorités : la coutume, la personnalité du chef et la loi. Dans la vraie vie, elles se mélangent.",
    ],
  ],
  psycho: [
    [
      "choice",
      "Tu ne retiens que les informations qui te donnent raison. Quel piège de la pensée est-ce ?",
      ["Le biais de confirmation", "Le biais du survivant", "Le biais d’optimisme", "Le biais de nouveauté"],
      "Il touche tout le monde. Le bon réflexe : chercher aussi ce qui pourrait te donner tort.",
    ],
    [
      "truth",
      "Plus il y a de témoins, moins chacun se sent obligé d’aider : c’est l’effet du témoin.",
      1,
      "Chacun pense que quelqu’un d’autre va agir. Mais l’effet est plus faible quand le danger est évident.",
    ],
    [
      "choice",
      "Nos idées et nos actes se contredisent, et cela nous met mal à l’aise. Comment dit-on ?",
      ["La dissonance cognitive", "La mémoire sélective", "La suggestion collective", "La fatigue décisionnelle"],
      "Leon Festinger en a fait une théorie en 1957. Pour se sentir mieux, on change parfois d’avis au lieu de changer d’actes.",
    ],
    [
      "order",
      "Remets dans l’ordre le conditionnement d’un chien, à la manière de Pavlov.",
      [
        "Le son seul ne fait pas saliver le chien",
        "Un jour, un repas vient juste après le son",
        "On recommence ainsi de nombreuses fois",
        "Le son seul suffit à faire saliver le chien",
      ],
      "Ivan Pavlov étudiait la digestion, et c’est pour elle qu’il a reçu le prix Nobel en 1904.",
    ],
    [
      "pairs",
      "Associe chaque mémoire à ce qu’elle garde.",
      [
        ["Mémoire épisodique", "Ton dernier anniversaire"],
        ["Mémoire sémantique", "Le nom d’une capitale"],
        ["Mémoire procédurale", "Les gestes du vélo"],
        ["Mémoire de travail", "Un code à taper tout de suite"],
      ],
      "Les trois premières durent longtemps. La mémoire de travail ne garde que peu de choses, pendant qu’on s’en sert.",
    ],
    [
      "choice",
      "Quel lien est au cœur de la théorie de l’attachement de John Bowlby ?",
      [
        "Le bébé et l’adulte qui prend soin de lui",
        "Le joueur et l’équipe qu’il soutient",
        "Le voyageur et son pays de naissance",
        "L’élève et la matière qu’il préfère",
      ],
      "Un adulte rassurant sert de base : l’enfant ose alors explorer. Mary Ainsworth a beaucoup enrichi cette théorie.",
    ],
    [
      "choice",
      "Un portrait très vague semble parler exactement de toi. Quel effet joue ici ?",
      ["L’effet Barnum", "L’effet papillon", "L’effet Pygmalion", "L’effet domino"],
      "Bertram Forer a donné le même portrait à tous ses étudiants. Ils l’ont trouvé très juste : plus de 4 sur 5 en moyenne.",
    ],
    [
      "truth",
      "Dans certaines études, un placebo a soulagé des patients qui savaient que c’en était un.",
      1,
      "On l’a vu, par exemple, avec l’intestin irritable. Mais un placebo ne remplace pas un vrai traitement.",
    ],
    [
      "truth",
      "Notre mémoire garde les souvenirs intacts, comme une caméra.",
      0,
      "Elle reconstruit les souvenirs. Une simple question mal posée peut même les modifier, comme l’a montré Elizabeth Loftus.",
    ],
    [
      "choice",
      "Tu veux retenir une leçon longtemps. Quelle méthode marche le mieux ?",
      [
        "La revoir un peu, sur plusieurs jours",
        "La relire dix fois la veille au soir",
        "La surligner en entier, une seule fois",
        "L’écouter toute la nuit en dormant",
      ],
      "C’est l’effet d’espacement. Tout revoir d’un coup aide parfois le lendemain, mais s’oublie vite.",
    ],
    [
      "odd",
      "Un seul de ces effets ne vient pas de la psychologie. Lequel ?",
      ["L’effet Doppler", "L’effet de halo", "L’effet d’ancrage", "L’effet de simple exposition"],
      "L’effet Doppler vient de la physique : une sirène semble plus grave quand elle s’éloigne.",
      { id: "psycho-doppler" },
    ],
    [
      "pairs",
      "Associe chaque phrase au piège de la pensée qui s’y cache.",
      [
        ["« Il est beau, donc honnête »", "Effet de halo"],
        ["« J’ai payé, donc je reste »", "Coût irrécupérable"],
        ["« 90 au lieu de 200 : j’achète »", "Ancrage"],
        ["« Je l’entends partout, je l’aime »", "Simple exposition"],
      ],
      "Ces pièges touchent tout le monde. Savoir leur nom aide à les repérer.",
      { not: ["psycho-doppler"] },
    ],
  ],
  polymathes: [
    [
      "choice",
      "Qu’est-ce qu’un polymathe ?",
      [
        "Une personne savante en plusieurs domaines",
        "Une personne qui parle plusieurs langues",
        "Une personne qui collectionne les livres",
        "Une personne qui calcule très vite de tête",
      ],
      "Le mot vient du grec et veut dire « qui apprend beaucoup ». Il ne parle pas seulement de mathématiques !",
      { id: "poly-mot", not: ["poly-grec", "poly-racine"] },
    ],
    [
      "choice",
      "Mot à mot, que veut dire « polymathe » en grec ancien ?",
      ["Qui apprend beaucoup", "Qui voyage beaucoup", "Qui parle beaucoup", "Qui calcule beaucoup"],
      "« Polys » veut dire beaucoup, et « math- » vient de « manthanein » : apprendre.",
      { id: "poly-grec" },
    ],
    [
      "odd",
      "Trois mots cachent la racine grecque qui veut dire « apprendre ». Trouve l’intrus.",
      ["Mathusalem", "Mathématiques", "Polymathe", "Chrestomathie"],
      "Mathusalem est un nom hébreu de la Bible. Une chrestomathie est un choix de textes utiles pour apprendre.",
      { id: "poly-racine", not: ["poly-grec"] },
    ],
    [
      "choice",
      "Quel philosophe grec disait que savoir beaucoup de choses n’enseigne pas l’intelligence ?",
      ["Héraclite", "Aristote", "Épicure", "Platon"],
      "Il visait Hésiode et Pythagore. Pour lui, la polymathie ne suffit pas pour comprendre.",
      { not: ["poly-grec", "poly-racine", "poly-mot"] },
    ],
    [
      "pairs",
      "Associe chaque savant à ce qu’il a laissé.",
      [
        ["Ibn Sina", "Un grand livre de médecine"],
        ["Shen Kuo", "L’aiguille qui dévie du nord"],
        ["Gottfried Leibniz", "Une machine à calculer"],
        ["Carl von Linné", "Le nom latin des espèces"],
        ["Alexander von Humboldt", "Les lignes de température"],
      ],
      "Le « Canon » d’Ibn Sina a servi aux étudiants d’Europe pendant des siècles. Shen Kuo écrivait en Chine, au XIᵉ siècle.",
      { id: "poly-savants" },
    ],
    [
      "truth",
      "Il y a mille ans, al-Biruni a calculé le rayon de la Terre grâce à une montagne.",
      1,
      "Il a mesuré sa hauteur, puis l’angle de l’horizon vu d’en haut. C’était près de Nandana, dans le Pakistan actuel.",
    ],
    [
      "multi",
      "Qu’a fait Hildegarde de Bingen, au XIIᵉ siècle ?",
      [
        ["Composer des chants", "Inventer des mots et un alphabet", "Écrire sur les plantes qui soignent"],
        ["Traduire le Coran en latin", "Fonder une université"],
      ],
      "Cette abbesse allemande a créé la « lingua ignota », la langue inconnue, avec un alphabet de 23 lettres.",
      { id: "poly-hildegarde" },
    ],
    [
      "text",
      "Fils de pêcheur, ce savant et poète russe a donné son nom à l’université de Moscou. Qui est-ce ?",
      [
        "Lomonossov",
        "Lomonosov",
        "Lomonossof",
        "Mikhaïl Lomonossov",
        "Mikhaïl Lomonosov",
        "Michel Lomonossov",
        "Mikhaïl Vassilievitch Lomonossov",
      ],
      "Chimie, grammaire, poésie, mosaïque : il a touché à tout. Il a aidé à fonder cette université en 1755.",
    ],
    [
      "truth",
      "Hypatie dirigeait la grande bibliothèque d’Alexandrie.",
      0,
      "La grande bibliothèque n’existait plus à son époque. Hypatie enseignait les mathématiques, l’astronomie et la philosophie.",
    ],
    [
      "truth",
      "En 1802, Alexander von Humboldt a atteint le sommet du Chimborazo, en Équateur.",
      0,
      "Un ravin l’a arrêté avant le sommet. Il a quand même noté les effets de l’altitude sur le corps.",
      { id: "poly-chimborazo" },
    ],
    [
      "choice",
      "Cette Écossaise a relié les sciences entre elles. Un collège d’Oxford porte son nom. Qui est-ce ?",
      ["Mary Somerville", "Ada Lovelace", "Caroline Herschel", "Mary Anning"],
      "Elle a surtout appris toute seule. Son livre de 1834 reliait l’astronomie, la physique et la géographie.",
    ],
    [
      "order",
      "Range ces esprits universels, du plus ancien au plus récent.",
      ["Hypatie", "Ibn Sina", "Hildegarde de Bingen", "Léonard de Vinci", "Alexander von Humboldt"],
      "Ils ont vécu vers l’an 400, vers l’an 1000, puis aux XIIᵉ, XVᵉ et XIXᵉ siècles.",
      { not: ["poly-savants", "poly-hildegarde", "poly-chimborazo"] },
    ],
    [
      "choice",
      "Épictète est né esclave, Marc Aurèle était empereur. Quelle philosophie partageaient-ils ?",
      ["Le stoïcisme", "Le cynisme", "L’épicurisme", "Le scepticisme"],
      "Son idée forte : occupe-toi de ce qui dépend de toi, accepte le reste. Elle parlait à l’esclave comme à l’empereur.",
    ],
    [
      "choice",
      "En Afrique australe, que dit la philosophie « ubuntu » ?",
      [
        "On devient humain grâce aux autres",
        "On ne peut compter que sur soi",
        "On doit obéir au plus riche",
        "On est libre loin des autres",
      ],
      "En zoulou : « umuntu ngumuntu ngabantu ». Une personne est une personne grâce aux autres personnes.",
    ],
  ],
};

/* ---- Le tirage ---- */
const worldTell = (entry) => entry[4] || {};
// Deux questions qui se répondent ne sortent jamais dans la même partie.
const worldClash = (a, b) =>
  a === b || (worldTell(a).not || []).includes(worldTell(b).id) || (worldTell(b).not || []).includes(worldTell(a).id);
// De l’écriture compacte à la vraie question.
function worldReady(rand, theme, entry, more = {}) {
  const neat = (s) => unbroken(plusTight(s)),
    text = neat(entry[1]),
    info = neat(entry[3]),
    data = entry[2];
  more = { ...more, theme };
  switch (entry[0]) {
    case "choice":
      return ask(rand, text, data.map(neat), info, more);
    case "text":
      return write(text, data, info, more);
    case "order":
      return sort(text, data.map(neat), info, more);
    case "truth":
      return ofKind(rand, "truth", text, { right: data }, info, more);
    case "pairs":
      return ofKind(rand, "pairs", text, { pairs: drawLots(data, rand) }, info, more);
    case "multi": {
      const options = drawLots(data.flat(), rand);
      return ofKind(
        rand,
        "multi",
        text,
        { options, rights: [...options.keys()].filter((i) => data[0].includes(options[i])) },
        info,
        more,
      );
    }
    case "groups": {
      const boxes = Object.keys(data),
        items = boxes.flatMap((name, b) => data[name].map((item) => [item, b]));
      return ofKind(rand, "groups", text, { boxes, items: drawLots(items, rand) }, info, more);
    }
    case "odd": {
      const options = drawLots(data, rand);
      return ofKind(rand, "odd", text, { options, right: options.indexOf(data[0]) }, info, more);
    }
  }
}
// Seize questions : une de musique, une d’un thème tiré au sort, deux de chacun des sept autres.
function worldPicks(rand) {
  const brief = plusOne(
      Object.keys(worldBank).filter((t) => !["musiques", "idees", "neuro"].includes(t)),
      rand,
    ),
    picks = [];
  for (const theme of drawLots(Object.keys(worldBank), rand)) {
    let wanted = theme === "musiques" || theme === brief ? 1 : 2;
    for (const entry of drawLots(worldBank[theme], rand)) {
      if (!wanted) break;
      if (picks.some((p) => worldClash(p.entry, entry))) continue;
      picks.push({ theme, entry });
      wanted--;
    }
  }
  return picks;
}
// L’ordre de la partie : les extraits se répartissent, chacun suivi de ses questions ; les deux couplets se suivent.
// Parmi cent essais, on garde celui où deux voisines se ressemblent le moins.
function worldLine(rand, picks) {
  let best,
    low = Infinity;
  for (let i = 0; i < 100 && low; i++) {
    const clips = drawLots([1, 3, 4, 5, 6], rand).flatMap((n) => (n === 1 ? [1, 2] : [n])),
      rest = drawLots(picks, rand),
      gaps = drawLots([3, 3, 2, 2, 2, 2, 2], rand);
    const row = gaps.flatMap((size, k) => [...rest.splice(0, size), ...(clips[k] ? [{ clip: clips[k] }] : [])]);
    const hills = row.findIndex((s) => s.clip === 3);
    const cost = row.reduce((sum, s, k) => {
      const last = row[k - 1];
      if (!s.entry) return sum;
      if (worldTell(s.entry).late && k < hills) sum += 100;
      if (!last?.entry) return sum;
      return sum + 4 * (last.theme === s.theme) + (last.entry[0] === s.entry[0]);
    }, 0);
    if (cost < low) [best, low] = [row, cost];
  }
  return best;
}
function worldTour(rand) {
  return worldLine(rand, worldPicks(rand)).flatMap((s) =>
    s.entry
      ? [worldReady(rand, s.theme, s.entry)]
      : worldClips[s.clip].map((entry) => worldReady(rand, "sons", entry, { clip: s.clip })),
  );
}

/* ---- Les sons ---- */
// Chaque extrait est téléchargé une seule fois, puis gardé en mémoire tant que la page est ouverte.
// Un extrait qui ne vient pas n’arrête pas la partie : la question le dit, et rien n’est perdu.
const clipStore = new Map(),
  clipAsked = new Set();
const clipFile = (n) => ({ id: "extrait-" + n, type: "audio/mpeg", parts: 1, clip: n });
function fetchClip(n) {
  if (!clipStore.has(n))
    clipStore.set(
      n,
      downloadClip(n).catch(() => {
        clipStore.delete(n);
        return null;
      }),
    );
  return clipStore.get(n);
}
// Un réseau lent continue tant que des octets arrivent. Neuf secondes de silence, et on n’attend plus.
async function downloadClip(n) {
  const stop = new AbortController(),
    parts = [];
  let limit;
  const wait = () => {
    clearTimeout(limit);
    limit = setTimeout(() => stop.abort(), 9000);
  };
  wait();
  try {
    // Au deuxième essai, le navigateur ne ressert pas un fichier abîmé qu’il aurait gardé.
    const cache = clipAsked.has(n) ? "reload" : "default";
    clipAsked.add(n);
    const r = await fetch(`/audio/monde-${n}.mp3`, { signal: stop.signal, cache });
    if (!r.ok || !/^audio\//.test(r.headers.get("content-type") || "")) throw new Error("Extrait absent");
    const reader = r.body.getReader();
    for (let step = await reader.read(); !step.done; step = await reader.read()) {
      parts.push(step.value);
      wait();
    }
    const file = new Blob(parts, { type: "audio/mpeg" });
    if (file.size < 9999) throw new Error("Extrait incomplet");
    return file;
  } finally {
    clearTimeout(limit);
  }
}
// Où l’on en est : les numéros comptent ce que la partie contient vraiment, même courte ou en révision.
function clipNote(q) {
  const asked = [...new Set(run.questions)].filter((other) => other.clip),
    clips = [...new Set(asked.map((other) => other.clip))],
    steps = asked.filter((other) => other.clip === q.clip),
    same = q.clip === 2 && run.review.some((r) => r.q.clip === 1),
    step = steps.length > 1 ? `${steps.indexOf(q) + 1} sur ${steps.length}` : "";
  const side = same ? "Même chanson" + (step && " · " + step) : step && "Question " + step;
  return `<strong>${clips.length > 1 ? `Extrait ${clips.indexOf(q.clip) + 1} sur ${clips.length}` : "Extrait à écouter"}</strong>${side ? `<span>${side}</span>` : ""}`;
}
// Le lecteur est posé : on dit où l’on en est, et on suit le réglage de son du quiz.
function clipReady(q) {
  const host = $("#attachment"),
    el = $("audio", host);
  host.classList.add("clip");
  host.insertAdjacentHTML("afterbegin", `<p class="clip-note">${clipNote(q)}</p>`);
  host.insertAdjacentHTML(
    "beforeend",
    `<p class="clip-quiet" role="status" hidden>${icon("muted", 16)}<span>Le son est coupé. Touche le haut-parleur pour écouter.</span></p>`,
  );
  const tell = () => {
    if (!run) return;
    run.quiet = el.muted;
    // Pendant la première écoute, la ligne au-dessus des réponses le dit déjà.
    $(".clip-quiet", host).hidden = !el.muted || run.listening;
  };
  el.muted = run.quiet ?? !sound;
  tell();
  el.addEventListener("volumechange", tell);
}
// Le bouton de son du quiz commande aussi l’extrait en cours.
function tuneClip() {
  if (!run) return;
  run.quiet = !sound;
  const el = $("#attachment.clip audio");
  if (el) el.muted = !sound;
}
// L’extrait n’est pas venu : le temps ne tourne pas, on réessaie ou on reçoit une autre question à la place.
function clipMissing(q, ready) {
  if (!q.clip || ready.media) return false;
  clipLost(q, "L’extrait n’est pas arrivé");
  return true;
}
function clipLost(q, title) {
  page(
    "loading",
    `<section class="loading-panel load-failed clip-lost">
  <div class="load-heading"><h1>${title}</h1></div>
  <p id="load-status" role="status">Vérifie ta connexion, puis réessaie.</p>
  <p class="clip-choice">Tu peux aussi passer : ${q.clip || run.builtin ? "une autre question prend sa place" : "la question sort de la partie"}, et tu ne perds aucun point.</p>
  <div id="load-actions"><button class="btn primary" data-do="reload-media">${icon("back", 19)}Réessayer</button><button class="btn secondary" data-do="skip-clip">Passer</button><button class="minor" data-do="quit">Quitter</button></div>
 </section>`,
    true,
  );
  $('[data-do="reload-media"]').focus();
}
// Toutes les questions de cet extrait laissent leur place à d’autres, tirées dans les thèmes.
function skipClip() {
  const ask = run?.questions[run.index],
    lost = ask?.clip;
  if (screen !== "loading" || !ask) return;
  // Un extrait encore attendu ne doit pas revenir au milieu de la question suivante.
  releaseMedia();
  const rand = seeded((run.seed ?? 1) + 7919 * (run.index + 1));
  // Dans une autre collection, un calcul prend la place de l’air. La liste reste la même : Sans fin l’allonge.
  if (!lost && run.builtin) {
    run.questions[run.index] = { ...sums(rand, 1)[0], media: null };
    return prepareQuestion();
  }
  // Dans un quiz de Franck, rien ne la remplace : la question sort de la partie.
  if (!lost) {
    run.questions = run.questions.filter((q, i) => i < run.index || q !== ask);
    run.count--;
    if (run.questions[run.index]) return prepareQuestion();
    return run.count ? finish() : home();
  }
  const entries = Object.entries(worldBank).flatMap(([theme, list]) => list.map((entry) => ({ theme, entry }))),
    asked = [...run.source.questions, ...run.questions].map((q) => q.text),
    used = entries.filter(({ theme, entry }) => asked.includes(worldReady(rand, theme, entry).text));
  run.questions = run.questions.map((q, i) => {
    if (i < run.index || q.clip !== lost) return q;
    const next = drawLots(entries, rand).find(
      ({ entry }) => !worldTell(entry).late && !used.some((u) => worldClash(u.entry, entry)),
    );
    if (!next) return q;
    used.push(next);
    return { ...worldReady(rand, next.theme, next.entry), media: null };
  });
  prepareQuestion();
}

/* ---- Le bilan, thème par thème ---- */
// Il compte des réponses, rien d’autre : aucune note d’intelligence, aucun diagnostic.
const worldWords = [
  [1, "Pas une faute : le monde te va bien !"],
  [0.8, "Quel voyage ! Tu es à l’aise presque partout."],
  [0.55, "Belle route. Tu savais beaucoup, et tu repars avec le reste."],
  [0.3, "Tu as ouvert des portes dans chaque pays. Les explications, plus bas, en ouvrent d’autres."],
  [0, "Ce test est vaste, et personne ne sait tout. Ce que tu viens de lire, tu le sais maintenant."],
];
function worldReport() {
  if (run.n !== worldN || run.practice || !run.review.length) return "";
  const rate = run.correct / run.review.length,
    rows = Object.entries(worldThemes)
      .map(([theme, name]) => [name, run.review.filter((r) => r.q.theme === theme)])
      .filter(([, list]) => list.length);
  return `<section class="world-report" aria-labelledby="world-title"><h2 id="world-title">Thème par thème</h2>
    <p>${esc(unbroken(worldWords.find(([from]) => rate >= from)[1]))}</p>
    <ul>${rows
      .map(
        ([name, list]) =>
          `<li><span>${esc(name)}</span><i aria-hidden="true">${list.map((r) => `<b${r.win ? ' class="won"' : ""}></b>`).join("")}</i><strong>${list.filter((r) => r.win).length}<small>\u00a0/\u00a0${list.length}</small></strong></li>`,
      )
      .join("")}</ul>
    <small>Un point par bonne réponse. Ce quiz compte des réponses, il ne juge personne.</small></section>`;
}

packs.unshift({
  n: worldN,
  title: "Test du monde",
  cover: "testmonde",
  count: 30,
  about: "Six extraits à écouter, puis l’histoire, le Nord, les langues, l’esprit et les idées de Franck.",
  make: worldTour,
  id: packId(worldN),
  art: worldN % 6,
  builtin: true,
  published: true,
  locked: false,
});
