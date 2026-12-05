/**
 * L'Aube — le programme présenté sur /gouv.
 * Sélection des mesures du document « Programme Politique Intégral (V1) », réécrites et classées en sept piliers.
 */

export type Mesure = { t: string; d: string };
export type Chapitre = { id: string; titre: string; mesures: Mesure[] };
export type Pilier = { id: string; num: string; verbe: string; titre: string; accroche: string; chapitres: Chapitre[] };

export const IDENTITE = {
  nom: "L’Aube",
  devise: "En France, avec la France et pour la France",
  auteur: "Franck J.H. Christen H.M.B.K.",
  embleme: "Ar Steredeg Denel",
  sens: "L’évolution, la croissance et la prise de maturité du pays, à l’image d’une naissance qui grandit.",
  couleurs: "Bleu, blanc, rouge : les couleurs nationales, choisies par attachement à la France plutôt que par goût personnel.",
};

export const CHIFFRES = [
  { n: "15h00", l: "La fin des cours, chaque jour, pour tous les élèves" },
  { n: "20 ans", l: "L’âge de fin de la scolarité obligatoire" },
  { n: "60 ans", l: "L’âge de départ à la retraite" },
  { n: "35 h", l: "La durée légale du travail, conservée" },
];

export const PILIERS: Pilier[] = [
  {
    id: "eduquer",
    num: "I",
    verbe: "Éduquer",
    titre: "L’école, la jeunesse et le savoir",
    accroche: "Former tôt, former bien : des enfants qui apprennent par le concret, dans des écoles où l’on a envie d’être.",
    chapitres: [
      {
        id: "ecole",
        titre: "Éducation et jeunesse",
        mesures: [
          { t: "Une approche globale dès l’enfance", d: "Les enfants sont des éponges : discipline, respect, effort physique et sport, unis à un apprentissage pragmatique et concret dès le plus jeune âge." },
          { t: "Des écoles où l’on aime apprendre", d: "Architecture et décoration repensées pour des locaux colorés et stimulants, salles de jeux, sorties éducatives plus nombreuses et cours réguliers en plein air, dans les parcs et la nature." },
          { t: "Des journées plus légères", d: "Un horaire fixe de 8h00 à 15h00 au maximum pour l’ensemble des élèves." },
          { t: "Une scolarité jusqu’à 20 ans", d: "L’obligation scolaire est prolongée de deux ans, avec des niveaux supplémentaires pour répartir le programme sans surcharger les journées." },
          { t: "Apprendre à vivre avec soi-même", d: "L’autoromantisme enseigné à l’école : être soi-même son grand amour, distinct du narcissisme, comme socle pour bien vivre avec les autres. Le patriotisme y est également transmis." },
        ],
      },
      {
        id: "superieur",
        titre: "Études supérieures et université",
        mesures: [
          { t: "La liberté de choisir sa voie", d: "Philosophie, lettres, sciences humaines : chaque étudiant choisit librement sa filière, sans interdiction ni contrainte." },
          { t: "Un soutien aux métiers concrets", d: "Encouragements et aides financières en priorité pour les études menant à des métiers utiles au pays : médecine, informatique, mécanique, ingénierie." },
        ],
      },
      {
        id: "talents",
        titre: "Talents singuliers : TTHPI et TDAH",
        mesures: [
          { t: "Le métier sans le diplôme", d: "Les personnes reconnues très très haut potentiel intellectuel ou TDAH, attestées par des tests spécifiques, accèdent au métier de leur choix sans l’exigence du diplôme classique." },
          { t: "Une formation pratique accélérée", d: "À la place d’un long cursus, une formation courte adaptée à leur rapidité de compréhension, centrée sur les compétences du métier." },
        ],
      },
      {
        id: "langues",
        titre: "Langue française et langues régionales",
        mesures: [
          { t: "Le français, et la langue de sa région", d: "Le français reste la langue du pays ; chaque région enseigne obligatoirement sa langue à l’école (breton, alsacien…) pour préserver l’héritage et la diversité." },
          { t: "L’anglais, langue utile", d: "L’anglais est maintenu comme langue internationale de travail et d’échange." },
        ],
      },
    ],
  },
  {
    id: "proteger",
    num: "II",
    verbe: "Protéger",
    titre: "La défense et la souveraineté",
    accroche: "Une France capable de se défendre seule, sur terre, en mer, dans le ciel et dans le numérique.",
    chapitres: [
      {
        id: "service",
        titre: "Défense et service militaire",
        mesures: [{ t: "Un service militaire obligatoire", d: "Pour la jeunesse, complété par des sessions de rappel et d’actualisation pour l’ensemble des citoyens tous les cinq ou dix ans." }],
      },
      {
        id: "dissuasion",
        titre: "Dissuasion nucléaire et défense civile",
        mesures: [
          { t: "Une dissuasion souveraine", d: "Renforcement et modernisation de l’arsenal et de l’armée, sous un commandement exclusivement français." },
          { t: "Des abris pour la population", d: "Des abris antinucléaires souterrains sur plusieurs étages dans chaque ville de plus de 25 000 habitants, jusqu’à 50 000 places chacun." },
          { t: "Garder nos technologies", d: "Les armements de pointe conçus en France ne sont pas exportés ; seuls des équipements standards peuvent l’être, à titre exceptionnel." },
        ],
      },
      {
        id: "cyber",
        titre: "Cybersécurité et souveraineté numérique",
        mesures: [
          { t: "Une armée numérique", d: "Une force dédiée à la protection cybernétique de la France." },
          { t: "Des applications 100 % françaises", d: "La liberté d’utiliser des applications étrangères est maintenue, et des applications souveraines sont développées, dans toutes les langues régionales." },
          { t: "Des infrastructures critiques protégées", d: "Pas de technologies étrangères sensibles dans les infrastructures critiques : des logiciels français, aux sécurités de très haut niveau." },
        ],
      },
      {
        id: "mer",
        titre: "Marine nationale et espace aérien",
        mesures: [
          { t: "Une Marine renforcée", d: "Pour sécuriser l’espace maritime français, les fonds marins et les câbles sous-marins stratégiques." },
          { t: "Un ciel encadré", d: "Les vols commerciaux internationaux restent libres ; les intrusions délibérées sont sanctionnées." },
        ],
      },
      {
        id: "international",
        titre: "Organisations internationales",
        mesures: [
          { t: "Garder une place et une voix", d: "La France peut rester à l’ONU ou à l’OTAN, sous réserve de l’avis du peuple." },
          { t: "Décider seule", d: "Aucune obligation subie : la France décide librement de ses engagements." },
        ],
      },
      {
        id: "crises",
        titre: "Catastrophes naturelles et crises sanitaires",
        mesures: [
          { t: "Une mobilisation générale", d: "Armée, pompiers, SAMU, police et équipes médicales mobilisés immédiatement pour secourir les citoyens et empêcher les pillages." },
          { t: "Une réponse graduée", d: "Des mesures adaptées strictement à la gravité de l’épidémie." },
        ],
      },
    ],
  },
  {
    id: "prosperer",
    num: "III",
    verbe: "Prospérer",
    titre: "L’économie, le travail et la monnaie",
    accroche: "Récompenser l’effort, simplifier l’État, produire en France et rendre au pays la maîtrise de sa monnaie.",
    chapitres: [
      {
        id: "travail",
        titre: "Temps de travail et rémunération de l’effort",
        mesures: [
          { t: "Les 35 heures conservées", d: "Une durée légale jugée équilibrée et raisonnable." },
          { t: "Travailler plus, gagner plus", d: "Les volontaires peuvent travailler davantage, avec une rémunération proportionnellement plus élevée." },
          { t: "Le dimanche, au choix", d: "Commerces et employeurs organisent librement l’ouverture et le travail du dimanche." },
        ],
      },
      {
        id: "retraites",
        titre: "Retraites et fin de carrière",
        mesures: [
          { t: "La retraite à 60 ans", d: "Compte tenu de l’usure physique qui s’installe à cet âge." },
          { t: "Continuer, si on le souhaite", d: "La liberté de travailler plus longtemps, avec de petites récompenses : par exemple une séance de massage offerte chaque mois." },
        ],
      },
      {
        id: "fiscalite",
        titre: "Fiscalité, solidarité et entreprises",
        mesures: [
          { t: "Chacun contribue selon ses moyens", d: "Une participation universelle aux charges communes, modulée selon la conjoncture et les situations." },
          { t: "Les plus démunis exonérés", d: "Aucune taxe ni impôt pour les personnes en grande exclusion ou sans abri." },
          { t: "Une fiscalité égale pour les entreprises", d: "Pas de passe-droits ; des aides ciblées seulement lorsqu’une entreprise en a besoin pour se maintenir en France." },
          { t: "Préférer le fabriqué en France", d: "Une fiscalité légèrement supérieure sur les plateformes et produits étrangers, sans interdiction." },
        ],
      },
      {
        id: "heritage",
        titre: "Patrimoine et héritage",
        mesures: [
          { t: "Les volontés du défunt respectées", d: "Liberté de désigner les bénéficiaires, descendants ou tiers, sans contrainte successorale." },
          { t: "Fin des droits de succession", d: "Suppression des prélèvements de l’État sur les héritages, sauf crise nationale exceptionnelle (guerre, famine)." },
        ],
      },
      {
        id: "monnaie",
        titre: "Monnaie et souveraineté financière",
        mesures: [
          { t: "Une monnaie nationale", d: "Sortie envisagée de la zone euro, retour au franc ou à une monnaie souveraine." },
          { t: "La Banque de France rattachée à l’État", d: "Pour exercer un contrôle direct sur la monnaie et éviter fraudes et dérives." },
          { t: "L’Europe soumise au vote", d: "La question de l’Union européenne est posée directement au peuple." },
        ],
      },
      {
        id: "etat",
        titre: "Infrastructures et administration",
        mesures: [
          { t: "Des infrastructures en mains sûres", d: "Autoroutes, ports et aéroports gérés par des entreprises françaises ou alliées ; l’État peut les reprendre si l’intérêt national l’exige." },
          { t: "Moins de paperasse", d: "Suppression des tâches et commissions redondantes ; démarches dématérialisées sur des plateformes souveraines sécurisées." },
        ],
      },
    ],
  },
  {
    id: "preserver",
    num: "IV",
    verbe: "Préserver",
    titre: "La nature, l’énergie et la terre",
    accroche: "Concilier puissance et environnement : de l’énergie propre, de l’eau pour tous, une agriculture soutenue.",
    chapitres: [
      {
        id: "energie",
        titre: "Énergie et écologie",
        mesures: [
          { t: "Le peuple décide du modèle énergétique", d: "Une consultation populaire pour fixer la feuille de route de la France." },
          { t: "Priorité aux renouvelables", d: "Développement massif du solaire, de l’éolien et des solutions respectueuses de la nature." },
          { t: "Un nucléaire ciblé", d: "Pas de programme généralisé, mais des réacteurs ponctuels lorsque les besoins l’exigent." },
        ],
      },
      {
        id: "transports",
        titre: "Transports",
        mesures: [
          { t: "Moins de voitures, sans interdiction", d: "La liberté de choisir son mode de déplacement, en évitant les véhicules excessivement polluants." },
          { t: "Des modes alternatifs", d: "Promotion assumée des transports alternatifs, jusqu’aux calèches." },
          { t: "Agir là où l’air est le plus pollué", d: "Des interventions ciblées dans les zones urbaines aux seuils critiques." },
        ],
      },
      {
        id: "eau",
        titre: "Eau, forêts et ressources naturelles",
        mesures: [
          { t: "Un bien commun inaliénable", d: "Eau potable, nappes, forêts et sous-sol appartiennent à l’État : aucune privatisation." },
          { t: "Des réserves pour l’avenir", d: "Un grand plan de retenues d’eau, de barrages agricoles et d’usines de dessalement sur le littoral." },
          { t: "Nos sources protégées", d: "Interdiction pour des entreprises étrangères de pomper les sources françaises pour les revendre." },
        ],
      },
      {
        id: "agriculture",
        titre: "Agriculture et alimentation",
        mesures: [
          { t: "Soutenir ceux qui nous nourrissent", d: "Aides aux agriculteurs, fermes et élevages français, et mise en avant des produits français." },
          { t: "Des pesticides étudiés", d: "Des études scientifiques approfondies, et l’interdiction de toute substance dont la toxicité est avérée." },
          { t: "Un bio accessible et contrôlé", d: "Analyses sanitaires obligatoires avant la vente, et inspection annuelle des terres agricoles." },
        ],
      },
      {
        id: "animaux",
        titre: "Animaux, chasse et pêche",
        mesures: [
          { t: "Des êtres sensibles", d: "Sensibilité et droits des animaux reconnus dans le code ; les atteintes sont fermement sanctionnées." },
          { t: "Contre toute maltraitance", d: "Des contrôles stricts pour bannir la souffrance inutile dans l’élevage et le travail animal." },
          { t: "Les traditions rurales", d: "Chasse et pêche traditionnelles soutenues ; braconnage et destruction des milieux sévèrement réprimés." },
        ],
      },
    ],
  },
  {
    id: "soigner",
    num: "V",
    verbe: "Soigner",
    titre: "La santé et la vie",
    accroche: "Des soins vitaux garantis, des médicaments produits chez nous, une société libérée des drogues.",
    chapitres: [
      {
        id: "sante",
        titre: "Santé, assurance et soins",
        mesures: [
          { t: "L’essentiel pris en charge", d: "Les opérations et soins vitaux ou graves sont couverts par l’État ; le confort et l’esthétique ne le sont pas." },
          { t: "Des médicaments fabriqués en France", d: "Relocalisation de la production des médicaments vitaux, sous contrôle de l’État." },
        ],
      },
      {
        id: "natalite",
        titre: "Natalité",
        mesures: [{ t: "Un programme national pour la natalité", d: "Des incitations pour soutenir le renouvellement des générations." }],
      },
      {
        id: "addictions",
        titre: "Tabac, alcool et stupéfiants",
        mesures: [
          { t: "Vers une France sans tabac", d: "Des quotas nominatifs, contrôlés par carte d’identité, qui diminuent progressivement." },
          { t: "Zéro drogue", d: "Prohibition totale des stupéfiants, hors usage médical strictement encadré." },
          { t: "L’alcool encadré", d: "Une réglementation rigoureuse de la vente et de la consommation." },
        ],
      },
    ],
  },
  {
    id: "rayonner",
    num: "VI",
    verbe: "Rayonner",
    titre: "La culture, la science et l’espace",
    accroche: "Des monuments magnifiés, un cinéma au sommet, et une France qui regarde vers les étoiles et les abysses.",
    chapitres: [
      {
        id: "patrimoine",
        titre: "Culture, patrimoine et monuments",
        mesures: [
          { t: "Les monuments à la Nation", d: "Musées, châteaux et monuments restent propriété de l’État, entretenus et mis en valeur au mieux." },
          { t: "Un mécénat ouvert", d: "Chacun peut donner pour leur entretien, sans jamais en acquérir la propriété." },
        ],
      },
      {
        id: "architecture",
        titre: "Urbanisme et architecture",
        mesures: [
          { t: "Des centres anciens préservés", d: "Les constructions modernes séparées des quartiers historiques, pour l’harmonie des villes." },
          { t: "Le retour de la beauté", d: "Priorité à l’architecture néoclassique, Beaux-Arts et Nouvelle Architecture Classique : façades sculptées, fresques, colonnes." },
          { t: "Des villages restaurés", d: "Toute construction respecte les styles régionaux, avec un soutien actif à la rénovation des villages anciens." },
        ],
      },
      {
        id: "medias",
        titre: "Médias, information et cinéma",
        mesures: [
          { t: "Pas de censure de l’humour", d: "Ni contrôle des chaînes, ni censure de l’humour noir ou de la parodie." },
          { t: "Comparer pour juger", d: "Des éléments d’information mis à disposition pour que chacun puisse se faire son avis." },
          { t: "Un cinéma au sommet", d: "Investir dans les acteurs, la production et la qualité pour rivaliser avec les standards coréens et américains." },
        ],
      },
      {
        id: "sport",
        titre: "Sport et grands événements",
        mesures: [
          { t: "Le peuple consulté", d: "Le financement des équipes nationales et des grandes compétitions tient compte de l’avis des citoyens." },
          { t: "Des événements inoubliables", d: "Sécurité maximale et mise en valeur festive lorsque la France accueille une compétition." },
        ],
      },
      {
        id: "science",
        titre: "Sciences, recherche et intelligence artificielle",
        mesures: [
          { t: "Viser la première place", d: "Une accélération intensive en médecine de pointe et en intelligence artificielle, avec des technologies françaises." },
          { t: "L’IA là où elle compte", d: "Recherche scientifique, médecine appliquée et défense nationale." },
        ],
      },
      {
        id: "espace",
        titre: "Espace et grands fonds",
        mesures: [
          { t: "Une puissance spatiale autonome", d: "Satellites de défense, et un programme d’exploration vers la Lune, Mars et au-delà." },
          { t: "Chercher une planète habitable", d: "Priorité aux technologies de propulsion très rapide et de survie dans l’espace, avec des alliances ciblées." },
          { t: "Explorer les abysses", d: "Un financement dédié à la découverte des grands fonds marins encore inexplorés." },
          { t: "Sans oublier la Terre", d: "Une enveloppe suffisante reste consacrée aux besoins concrets du quotidien." },
        ],
      },
    ],
  },
  {
    id: "garantir",
    num: "VII",
    verbe: "Garantir",
    titre: "La justice et les institutions",
    accroche: "Un État qui protège, une justice qui prend le temps, des institutions refondées.",
    chapitres: [
      {
        id: "institutions",
        titre: "Institutions",
        mesures: [
          { t: "Une VIe République", d: "Refondation institutionnelle et refonte du cadre constitutionnel." },
          { t: "Le suffrage universel", d: "Le chef de l’État reste élu par le peuple ; nul ne peut être imposé contre sa volonté." },
          { t: "L’État et les territoires", d: "Une gestion par l’État central, et des régions et communes qui font remonter leurs besoins." },
        ],
      },
      {
        id: "ordre",
        titre: "Ordre public et liberté d’expression",
        mesures: [
          { t: "Le droit de manifester", d: "Reconnu et maintenu, dans le respect du caractère paisible et déclaré des rassemblements." },
          { t: "Tolérance zéro pour la violence", d: "Dégradations et violences sanctionnées immédiatement et fermement." },
        ],
      },
      {
        id: "justice",
        titre: "Justice du quotidien",
        mesures: [
          { t: "Prendre le temps d’enquêter", d: "Des enquêtes complètes et rigoureuses avant de trancher les affaires sérieuses." },
          { t: "La violence en priorité", d: "Tout conflit impliquant des violences physiques entraîne une intervention ferme et prioritaire." },
        ],
      },
      {
        id: "securite",
        titre: "Sécurité publique",
        mesures: [
          { t: "Des bornes d’urgence", d: "Caméras et bornes d’appel dans les lieux publics ; aucune caméra imposée dans les espaces privés." },
          { t: "La vie privée des citoyens sans casier", d: "Pas de reconnaissance faciale pour les personnes sans casier judiciaire." },
        ],
      },
      {
        id: "logement",
        titre: "Logement et propriété",
        mesures: [
          { t: "Fin des squats", d: "Expulsion sous 24 à 48 heures de tout occupant sans droit ni titre." },
          { t: "Des propriétaires protégés", d: "Garanties renforcées, et accompagnement des personnes sans ressources vers une activité et un logement." },
        ],
      },
      {
        id: "mariage",
        titre: "Mariage et unions",
        mesures: [
          { t: "Le mariage civil ouvert à tous", d: "En mairie, pour tous les couples." },
          { t: "Une aide au mariage", d: "Une aide financière jusqu’à 20 % du coût de l’union." },
        ],
      },
    ],
  },
];

export const TOTAL_CHAPITRES = PILIERS.reduce((s, p) => s + p.chapitres.length, 0);
export const TOTAL_MESURES = PILIERS.reduce((s, p) => s + p.chapitres.reduce((a, c) => a + c.mesures.length, 0), 0);
