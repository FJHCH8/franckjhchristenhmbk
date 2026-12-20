import type { Etoile } from "@/lib/etoiles/types";

export const SIGNATURE = "Franck J.H. Christen";

export const CITATION =
  "Une seconde ne détruit pas la minute, une minute ne détruit pas l’heure, une heure ne détruit pas la journée. Le point noir au milieu d’une grande page blanche n’est qu’une toute petite partie de votre journée et de votre vie, concentrez-vous sur cette blancheur.";

export const CITATIONS_AJOUTEES: Etoile[] = [
  {
    id: "citation-2026-12-20",
    titre: "",
    texte: "Káyga dráni Eztayronna da,\nSába palayi da u tayredab palayi da,\nDespo vet palaymá anbol da,\nU tibelateztaytán z tipalaya vákazu da.\n\nEztay, daydótidess,\nEztay, di dayó edessi.\n\nErua Tayseruabad,\nA.D dastayum vöd dayeztay vöd,\nGansábada yoskosumá u palayumá,\nDassuatá vegansábamu u mudagyáldashközaná.\n\nDagostitar ötsaney u habammira,\nApossiy déstaytar u öbyokiy leda.\nHakira u edyezati hakazeyda,\nVedmaze loranigan da.",
    auteur: SIGNATURE,
    date: "2026-12-20",
    police: "georgia",
    style: "italic",
    ra: 337.6,
    dec: 17.8,
    seuil: 0,
    genre: "citation",
    medias: [],
  },
  {
    id: "citation-2026-11-05",
    titre: "Ex Nihilo Nihil",
    titreAffiche: "Ex Nihilo Nihil",
    texte: "J'ai de profonds doutes sur l'existence de Dieu. Laissez-moi vous exposer ma théorie.\n\nNous savons que l'univers a été formé. Notre Voie lactée et notre système planétaire sont nés d'une supernova, l'explosion d'une étoile qui en a engendré une multitude d'autres. Notre galaxie est à elle-même son propre centre de gravité, mais autour d'elle gravitent d'autres galaxies. Il y a des groupes de galaxies, des amas, des superamas, des réseaux cosmiques, un univers, un multivers, et peut-être bien davantage encore.\n\nIl faut concevoir ce Tout comme ayant toujours existé, car comment le néant pourrait-il devenir quelque chose? Il existe donc une infinité temporelle, mais aussi une infinité spatiale. Vous avez fait le tour du monde? En vérité, vous en avez parcouru 0 %. Pourquoi? Parce que le Monde est infini, et que face à l'infini toute distance s'annule.\n\nSi Dieu est l'auteur de tout cela, comment aurait-il pu exister dans le néant absolu? Il n'y avait ni air pour respirer, ni nourriture pour se nourrir, ni sol où se poser. On dira qu'il demeurait au paradis, alors même que rien n'existait. Mais si le paradis existe, si la demeure de Dieu existe, alors comment ce paradis a-t-il été créé? Car il a bien été créé. Et comment aurait-il pu l'être si rien n'existait avant lui, et si ce paradis possédait lui aussi une infinité spatiale et temporelle? Toute création suppose nécessairement un événement qui l'a rendue possible.\n\nCela signifie que Dieu n'est pas Dieu. Dieu, ce sont les événements qui ont engendré des événements, lesquels en ont engendré une multitude d'autres, jusqu'à créer le paradis, et ce paradis a, à son tour, donné naissance à notre multivers.\n\nComment, dès lors, pourrait-on soutenir que les extraterrestres n'existent pas, que la Terre seule abrite des espèces vivantes, alors qu'il existe littéralement une infinité de Terres, et d'autres réalités que nous serions incapables de percevoir, ni de nos yeux, ni de nos instruments? Peut-être même que d'autres êtres vivent parmi nous, sans que nous ayons, hélas, la faculté de les apercevoir. Peut-être existe-t-il des montagnes que notre corps ne peut ni sentir ni gravir. Peut-être, dans nos sols et dans nos océans encore inexplorés, se cachent des choses inconnues.\n\nPrenez conscience de ce que vous êtes et du lieu où vous vivez. Prenez la mesure de cette infinité de possibles : de mondes, d'espèces, de choses inconnues que nous ne pouvons même pas imaginer, de couleurs et de formes.\n\nEt Dieu ne peut pas s'être créé lui-même : quelqu'un, ou quelque chose, l'a nécessairement créé. Mais qui? Et comment aurait-il pu exister dans le néant? Le néant n'a ni air ni atmosphère. Et même si l'on admet qu'il serait passé du néant à la matière, le néant, lui, n'a tout simplement ni matière ni temps. Comment pourrait-il vivre dans le néant absolu? Le néant n'est rien, et lui est quelque chose.\n\nJ'ai toujours cherché à comprendre. Je suis perdu… ou peut-être pas, finalement.",
    auteur: SIGNATURE,
    date: "2026-11-05",
    police: "georgia",
    style: "italic",
    ra: 345.2,
    dec: 23.5,
    seuil: 0,
    genre: "citation",
    medias: [],
  },
  {
    id: "citation-2026-07-05",
    titre: "",
    texte: "Personne n'est normal! Chacun de nous est fou. Au plus profond de nous coexistent l'enfant que nous avons été, notre folie, nos cendres, le présent que nous habitons, nos métamorphoses successives, et ce que nous osons appeler notre « normalité ».",
    auteur: SIGNATURE,
    date: "2026-07-05",
    police: "georgia",
    style: "italic",
    ra: 345.2,
    dec: 23.5,
    seuil: 0,
    genre: "citation",
    medias: [],
  },
];

export function placerDansPegase(ra: number, dec: number) {
  const tour = ((ra % 360) + 360) % 360;
  if (tour >= 326 && tour <= 357 && dec >= 8 && dec <= 32) return { ra: tour, dec };
  return { ra: 345.2, dec: 23.5 };
}

export function semence(): Etoile[] {
  return [
    ...CITATIONS_AJOUTEES,
    {
      id: "citation-2026-05-26",
      titre: "",
      texte: CITATION,
      auteur: SIGNATURE,
      date: "2026-05-26",
      police: "fraunces",
      style: "italic",
      ra: 349,
      dec: 26,
      seuil: 0,
      genre: "citation",
      medias: [],
    },
    {
      id: "creation-langue-davissiv",
      titre: "Création de la langue Tavissiv",
      texte: "",
      auteur: SIGNATURE,
      date: "2026-11-16",
      police: "fraunces",
      style: "normal",
      ra: 336,
      dec: 22,
      seuil: 0,
      genre: "projet",
      medias: [],
    },
    {
      id: "endurreisen",
      titre: "Endurreisen",
      texte: "",
      auteur: SIGNATURE,
      date: "",
      police: "fraunces",
      style: "normal",
      ra: 341.6,
      dec: 18,
      seuil: 0,
      medias: [],
    },
  ];
}
