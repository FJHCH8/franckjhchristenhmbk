"use client";

/**
 * La page Boutique : Pulpys Shop. Pulpy, le poulpe rouge qui tient son panier, présente les services de Franck.
 *  - la boutique : le titre, puis seulement le disque des articles (comme celui des paramètres), dont le dos noir
 *    est une petite planète couverte d'une ville, qui tourne avec le ciel étoilé, et le panier flottant ;
 *  - la fiche d'un article : grande image, description, durée (audio, vidéo), Partager, Ajouter au panier, Commander ;
 *  - la commande : un ticket de caisse rétro qui sort de l'imprimante de Pulpy. Le visiteur y choisit le paiement
 *    (en 1 à 5 fois), écrit son nom et sa demande, accepte les conditions : l'adresse e-mail, masquée jusque-là,
 *    se révèle lettre par lettre. La commande part par e-mail (l'application e-mail du visiteur s'ouvre avec le ticket
 *    déjà écrit) ; la réponse arrive sous 12 h avec les coordonnées du virement.
 * Le panier reste dans le navigateur du visiteur (localStorage), le temps qu'il commande.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icone } from "@/components/Icone";
import { ParametresDisque } from "./ParametresDisque";
import { Planete } from "./Planete";
import { alerteEas } from "./AlerteEas";
import { bonDeCommande, type Bon } from "./BonCommande";
import { Vitrine, type Forme } from "./Vitrine";
import { useTraduire } from "@/components/Locale";
import { ajouterSuivi, demanderSuivis, DERNIERE, ecrireSuivis, ETAPES, ETAPES_AIDE, FORMAT_CODE, FORMAT_MDP, lireSuivis, normaliserCode, normaliserMdp, type SuiviPublic } from "@/lib/commandes";
import "./boutique.css";

export const EMAIL_BOUTIQUE = "franckjhchristen@gmail.com";

export type Anim = "saute" | "pulse" | "ecrit" | "flotte" | "coupe" | "tape";
export type Article = {
  id: string;
  nom: string;
  prix: string;
  detail: string;
  pay: string;
  ic: keyof typeof PX;
  /** la couleur de l'article, et celle des pixels qui clignotent */
  c: string;
  c2: string;
  anim: Anim;
  /** pour l'audio et la vidéo : le prix (en euros) selon la durée (en minutes) */
  duree?: (min: number) => number;
  /** plusieurs formules (la discussion : e-mail, téléphone, visio), chacune avec ses quantités et son prix */
  formules?: Formule[];
};
type Formule = { id: string; nom: string; unite: string; pas: number[]; prix: (n: number) => number };

export const ARTICLES: Article[] = [
  { id: "site", nom: "Création de site internet", prix: "Sur devis", detail: "Création sur mesure de votre site : nous faisons tout à votre place — hébergement, nom de domaine, certificat SSL, mise en page, liens…", pay: "En une ou plusieurs fois", ic: "site", c: "#5ab8ff", c2: "#4be3a1", anim: "tape" },
  {
    id: "discussion",
    nom: "Discussion",
    prix: "Dès 10 €",
    detail: "Une discussion sur la polymathie, un débat, vos pensées, tout ce dont vous voulez parler : pour vous soulager, vous aider ou autre chose. Par e-mail : 10 € les 10 réponses. Par téléphone : 10 € les 9 min. Par visio : 15 € les 10 min.",
    pay: "En une fois",
    ic: "discussion",
    c: "#8dffc0",
    c2: "#9dbcff",
    anim: "tape",
    formules: [
      { id: "mail", nom: "Par e-mail", unite: "réponses", pas: [10, 20, 30, 40, 50, 60], prix: (n) => n },
      { id: "tel", nom: "Par téléphone", unite: "min", pas: [9, 18, 27, 36, 45, 54], prix: (n) => (n / 9) * 10 },
      { id: "visio", nom: "Par visio", unite: "min", pas: [10, 20, 30, 40, 50, 60], prix: (n) => (n / 10) * 15 },
    ],
  },
  {
    id: "coaching",
    nom: "Coaching",
    prix: "60 € / h",
    detail: "Un coaching en visio, une heure pour avancer sur ce qui compte pour vous : apprendre, décider, vous organiser, mener un projet.",
    pay: "En une fois",
    ic: "etoile",
    c: "#ffd23f",
    c2: "#f4f5f9",
    anim: "pulse",
    formules: [{ id: "visio", nom: "Par visio", unite: "h", pas: [1, 2, 3, 4, 5, 6], prix: (n) => n * 60 }],
  },
  { id: "dlc", nom: "DLC étiquette discrète", prix: "30 € / mois", detail: "Notre nom n’apparaît plus partout sur votre site : seulement dans les mentions légales et le système.", pay: "Mensuel", ic: "etiquette", c: "#ffd23f", c2: "#ff5a4e", anim: "flotte" },
  { id: "conlang", nom: "Conlang complète", prix: "10 €", detail: "Une langue construite complète, sur mesure, selon ce que vous voulez.", pay: "En une fois", ic: "langue", c: "#b48cff", c2: "#7dffb0", anim: "tape" },
  { id: "document", nom: "Document explicatif", prix: "5 €", detail: "Un document explicatif sur mesure, sur le sujet de votre choix.", pay: "En une fois", ic: "doc", c: "#f4f5f9", c2: "#5ab8ff", anim: "flotte" },
  { id: "autographe", nom: "Autographe personnalisé", prix: "5 €", detail: "Un autographe à votre nom.", pay: "En une fois", ic: "plume", c: "#ff9a3d", c2: "#5ab8ff", anim: "ecrit" },
  { id: "lettre", nom: "Lettre personnalisée", prix: "5 €", detail: "Une lettre écrite pour vous.", pay: "En une fois", ic: "lettre", c: "#ff7eb0", c2: "#ff3b5c", anim: "saute" },
  { id: "audio", nom: "Audio personnalisé", prix: "5 € / 10 min", detail: "Un audio enregistré pour vous : message, histoire, voix pour un projet… Dites-nous ce que vous voulez entendre.", pay: "En une fois", ic: "audio", c: "#4be3a1", c2: "#ffd23f", anim: "saute", duree: (m) => (m / 10) * 5 },
  { id: "video", nom: "Vidéo personnalisée", prix: "15 € / 10 min", detail: "Une vidéo tournée pour vous. 10 min : 15 €, puis 10 € de plus par tranche de 10 min.", pay: "En une fois", ic: "video", c: "#ff5a4e", c2: "#f4f5f9", anim: "pulse", duree: (m) => 15 + (m / 10 - 1) * 10 },
  { id: "montage", nom: "Montage vidéo", prix: "Sur devis", detail: "Le montage de vos images, selon votre projet.", pay: "Selon le projet", ic: "montage", c: "#3df0ff", c2: "#ff7eb0", anim: "flotte" },
];

/** La promo de Noël : −10 % dès 100 € d'achat, devis compris (du 1er décembre à l'Épiphanie, heure de Paris). */
export const NOEL = { debut: Date.parse("2026-12-01T00:00:00+01:00"), fin: Date.parse("2027-01-07T00:00:00+01:00"), seuil: 100, remise: 0.1 };
export const noelEnCours = (t = Date.now()) => t >= NOEL.debut && t < NOEL.fin;

/** Paiement en plusieurs fois : le prix × 1,2, plus des frais selon le nombre de paiements. */
const MAJORATION = 1.2;
/** En plusieurs fois = une mensualité par mois, 24 au plus ; 10 € de frais par mensualité. */
const FOIS_MAX = 24;
const fraisDe = (fois: number) => (fois > 1 ? fois * 10 : 0);

export const LOIS: [string, string][] = [
  ["Remboursement", "Aucun remboursement complet : le travail commence dès réception de votre paiement. Annulation sous 30 min : remboursement à 50 %. Après 30 min : aucun remboursement."],
  ["Paiement en plusieurs fois", "De 2 à 24 mensualités, une par mois : le prix est multiplié par 1,2, plus 10 € de frais par mensualité. Si les paiements s’arrêtent, quelle qu’en soit la raison, votre site est rendu illisible."],
  ["Accès", "Vous avez pleinement accès au site et à tout dès que le paiement est reçu. Sans paiement, pas d’accès."],
  ["Paiement", "Par virement bancaire, avec les coordonnées envoyées par e-mail."],
  ["Après la commande", "Toutes les demandes se font par e-mail. Réponse sous 12 h ; sans réponse, renvoyez votre e-mail."],
];

/**
 * Le fond du cadran (l'écran de la page d'un article), au choix de Franck :
 *  grille  — un horizon néon et sa grille qui défile, à la couleur de l'article ;
 *  damier  — un damier de jeu vidéo qui glisse en diagonale ;
 *  rayons  — des rayons qui tournent par crans, comme un écran de victoire ;
 *  barres  — les barres de couleur d'un écran d'alerte (EAS), assombries, et une bande qui descend ;
 *  code    — un terminal : des colonnes de traits qui tombent, à la couleur de l'article ;
 *  aurore  — l'aurore d'avant ;
 *  ocean   — sous la mer de Pulpy : des vagues en escalier qui ondulent et des bulles qui montent ;
 *  tunnel  — des carrés qui s'enfoncent, comme un saut dans l'hyperespace ;
 *  ville   — une ville la nuit en pixels, ses fenêtres qui s'allument et s'éteignent ;
 *  radar   — l'écran d'un radar : les cercles, le balayage qui tourne par crans, les échos ;
 *  enseigne — une enseigne à LED où « PULPYS SHOP » défile ;
 *  poulpes — un papier peint de petits Pulpy qui glisse ;
 *  plasma  — un plasma de démo rétro qui change de couleur par paliers ;
 *  planete — une planète à anneau devant les étoiles.
 */
type Fond = "grille" | "damier" | "rayons" | "barres" | "code" | "aurore" | "ocean" | "tunnel" | "ville" | "radar" | "enseigne" | "poulpes" | "plasma" | "planete";
const FOND: Fond = "ocean";


const DUREES = [10, 20, 30, 40, 50, 60];
const euros = (n: number) => `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n)} €`;

/* ---------------- les dessins en 8 bits ---------------- */

// « # » : la couleur de l'article ; « o » : les pixels qui clignotent, dans la deuxième couleur
const PX = {
  site: ["############", "#.o.o.o....#", "############", "#..........#", "#.oooo.###.#", "#.oooo.....#", "#.oooo.###.#", "#..........#", "#.########.#", "#..........#", "############", "...######..."],
  etiquette: ["....######..", "...#......#.", "..#..oo...#.", "..#..oo...#.", ".#.........#", "#..........#", "#..#####...#", "#..........#", "#..####....#", "#..........#", "############", "............"],
  langue: ["############", "#..........#", "#.oo.o.ooo.#", "#..........#", "#.ooo.oo.o.#", "#..........#", "############", ".....##.....", "....#.......", "...#........", "............", "............"],
  doc: ["..#######...", "..#.....##..", "..#.ooo..#..", "..#......#..", "..#.oooo.#..", "..#......#..", "..#.oooo.#..", "..#......#..", "..#.ooo..#..", "..#......#..", "..########..", "............"],
  plume: [".........###", "........####", ".......####.", "......####..", ".....####...", "....####....", "...####.....", "..####......", "..oo........", ".o..........", "o...oooooo..", "............"],
  lettre: ["############", "##........##", "#.#......#.#", "#..#....#..#", "#...#..#...#", "#....##....#", "#...o.o....#", "#...ooo....#", "#....o.....#", "############", "............", "............"],
  audio: ["o..........#", "........####", ".....####..#", "....#......#", "..o.#......#", "....#......#", "....#....###", "....#...####", "..###....##.", ".####.....o.", "..##........", "............"],
  video: ["############", "#..........#", "#...o......#", "#...oo.....#", "#...ooo....#", "#...oooo...#", "#...ooo....#", "#...oo.....#", "#...o......#", "#..........#", "############", "............"],
  etoile: [".....##.....", ".....##.....", "....####....", "....####....", "############", ".####oo####.", "..###oo###..", "...######...", "...######...", "..###..###..", "..##....##..", ".##......##."],
  discussion: ["............", ".##########.", "#..........#", "#.oo.oo.oo.#", "#..........#", ".##.#######.", "..#.#.......", "..##........", "..#.........", "............", "............", "............"],
  colis: ["...######...", "..#..##..#..", ".#...##...#.", "############", "#....##....#", "#....##....#", "#..........#", "#..oooo....#", "#..........#", "#..........#", "############", "............"],
  montage: ["##........##", "##.#....#.##", "...#....#...", "....#..#....", ".....##.....", ".....##.....", "....#..#....", "..ooo..ooo..", ".o...oo...o.", ".o...oo...o.", "..ooo..ooo..", "............"],
};

/** L'ordinateur, sur 24 × 21 : l'écran, le pied, le clavier, la souris. Lettres : # cadre (couleur de l'article),
 *  o voyants qui clignotent, s/S écran (lignes alternées), K touches. */
const ORDI_CADRE = [
  ".######################.",
  ...Array.from({ length: 11 }, (_, i) => `.#${(i % 2 ? "S" : "s").repeat(20)}#.`),
  ".######################.",
  ".##########o###########.",
  "..........####..........",
  "..........####..........",
  "......############......",
  "........................",
  "####################.##.",
  "#KK.KK.KK.KK.KK.KK.##o.#",
  "########################",
];
/** Dans l'écran, une tête de lion (d'après le lionceau en pixels de Franck), à moitié présente : elle dépasse du bas
 *  de l'écran et monte et redescend d'une ligne. Dessinée à moitié puis retournée en miroir.
 *  k contour, M crinière, m h pelage, P oreilles, f face, c museau, e y yeux, p nez, w moustaches. */
const LION_GAUCHE = [
  "...kkk.M.M",
  ".MkPPPkkkk",
  "MMkPPmmmhm",
  ".Mkmmmhmmm",
  "MMkmmkkfff",
  ".Mkmfyefff",
  "MMkmffffff",
  ".Mkmffffpp",
  "MMkmwwcccp",
  ".Mkmmcccck",
  "MMkkmmcccc",
];
const LION = LION_GAUCHE.map((l) => l + [...l].reverse().join(""));
const PALETTE_ORDI: Record<string, string> = {
  s: "#0b1c3a", S: "#10264c", K: "#cfd8e6",
  W: "#f4f5f9", F: "#f0c6ad", B: "#8a4a3c",
  k: "#2a1608", M: "#6b3f1a", m: "#a8652a", h: "#d39a52", P: "#e9b0a0", f: "#e9c38a", c: "#f8ead0", e: "#1a0e05", y: "#e8a21a", p: "#e0707a", w: "#ffffff",
};
/** le lion seul, posé dans l'écran à partir de la ligne 2 + dy, coupé par le bas de l'écran (ligne 11) */
const lionImage = (dy: number) =>
  ORDI_CADRE.map((r, y) => {
    const l = LION[y - 2 - dy];
    if (!l || y > 11) return ".".repeat(24);
    return `..${l}..`;
  });
const ORDI_FOND = ORDI_CADRE;
const ORDI = ORDI_CADRE;
const ORDI_IMAGES = [lionImage(0), lionImage(1)];


/* Les icônes dessinées par Franck, en grand (une case = un pixel). Lettres : # couleur de l'article, o pixels qui
   clignotent (deuxième couleur), l trait de la constellation, W monogramme, B F contour et peau du pouce.
   Tous redessinés au propre d'après les croquis de Franck : traits droits, symétriques quand l'objet l'est. */
/** DLC : la carte microSD, « DLC », le logo de Franck (la constellation) au milieu, le monogramme FJHC dessous. */
const DLC_CARTE = [
  ".#####################......",
  "#.....................#.....",
  "#.....................#.....",
  "#..####..#......####..#.....",
  "#..#...#.#.....#......#.....",
  "#..#...#.#.....#......#.....",
  "#..#...#.#.....#......#.....",
  "#..#...#.#.....#......#.....",
  "#..#...#.#.....#......#.....",
  "#..####..#####..####..#.....",
  "#.....................#.....",
  "#......................#....",
  "#.......................#...",
  "#........................#..",
  "#................o........#.",
  "#...............l..........#",
  "#...............l..........#",
  "#........olll..l...........#",
  "#........o...lloo..........#",
  "#.........l................#",
  "#..........l...............#",
  "#...........o..............#",
  "#............l.............#",
  "#.............ll...........#",
  "#...............olo........#",
  "#...WWWWWWWWWW..W..WWWW....#",
  "#...W..W.WWW.W..W..W.W.....#",
  "#...W..WW.W.WW..W..WW......#",
  "#...W..W..W..W..W..W.......#",
  "#...W..WW.W.WWW.W.WW.......#",
  "#...W..W.WWW.W.WWW.W.......#",
  "#...WWWWWWWWWWWWW..W.......#",
  "#...W..WW.W..W..W...W......#",
  "#...W..WW.W..W.WW...W......#",
  "#...W..W.WW..W.WW....W.....#",
  "#...W..W.WW..WW.W....W.....#",
  "#...W..W..W..WW.W.....W....#",
  "#...WWWW..W..W..W.....W....#",
  "#..........................#",
  ".##########################.",
];
/** Conlang : le jeu de mot [N:N] du croquis de Franck — le crochet, un N, deux traits sous le toit, un N, le crochet G. */
const CONLANG = [
  "#####...######.....#######",
  "#.......#....#.....#......",
  "#.#.....#.oo.#.....#.####.",
  "#.#.....#....##....#....#.",
  "#.##....#....##....#....#.",
  "#.##....#....#.#...#....#.",
  "#.#.#...#....#.#...#....#.",
  "#.#.#...#....#.#...#....#.",
  "#.#..#..#....#..#..#....#.",
  "#.#..#..#....#..#..#....#.",
  "#.#...#.#....#...#.#....#.",
  "#.#...#.#....#...#.#....#.",
  "#.#....##....#...#.#....#.",
  "#.#....##.oo.#....##....#.",
  "#.#.....#....#....##....#.",
  "#####........#.....######.",
];
/** Autographe : le pouce levé, à la couleur de peau de Franck. */
const POUCE = [
  "......BBBB..........",
  ".....BFFFFB....o....",
  ".....BFFFFB...o.o...",
  ".....BFFFFB....o....",
  ".....BFFFFB.........",
  ".....BFFFFB.........",
  "....BFFFFFB.........",
  "...BFFFFFFBBBBBBBB..",
  "..BFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFFBBBBBBBB..",
  ".BFFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFFBBBBBBBB..",
  ".BFFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFBFFFFFFFFB.",
  ".BFFFFFFFFBBBBBBBB..",
  ".BFFFFFFFBFFFFFFFB..",
  ".BFFFFFFFBFFFFFFFB..",
  "..BBBBBBBBBBBBBBB...",
  "....................",
];
/** Lettre : l'enveloppe fermée par un cœur (symétrique). */
const ENVELOPPE = [
  "########################",
  "###..................###",
  "#..##..............##..#",
  "#....##..........##....#",
  "#......##......##......#",
  "#........oo..oo........#",
  "#.......oooooooo.......#",
  "#.......oooooooo.......#",
  "#........oooooo........#",
  "#.........oooo.........#",
  "#..........oo..........#",
  "#......................#",
  "#......................#",
  "#......................#",
  "#......................#",
  "########################",
];
/** Vidéo : l'appareil, son objectif rond et le voyant qui clignote. */
const CAMERA = [
  ".........######.........",
  "........#......#........",
  "..####..#......#........",
  "..#..#.#........#.......",
  "########################",
  "#.......########.......#",
  "#......#........#......#",
  "#######..........#######",
  "#....#....####....#....#",
  "#....#...#....#...#....#",
  "#....#..#......#..#....#",
  "#....#..#..oo..#..#....#",
  "#....#..#..oo..#..#....#",
  "#....#..#......#..#....#",
  "#....#...#....#...#....#",
  "#....#....####....#....#",
  "#.....#..........#.....#",
  "########........########",
  "#.......########.......#",
  "########################",
];
/** Montage : l'œil en amande, une étoile dans l'iris. */
const OEIL = [
  "........................",
  ".........######.........",
  "......###......###......",
  ".....#....####....#.....",
  "....#...##....##...#....",
  "..##....#..oo..#....##..",
  ".#.....#...oo...#.....#.",
  "#......#.oooooo.#......#",
  "#......#..oooo..#......#",
  ".#.....#..oooo..#.....#.",
  "..#.....#oo..oo#.....#..",
  "...#....##....##....#...",
  "....##....####....##....",
  "......###......###......",
  ".........######.........",
  "........................",
];
/** Audio : le micro, sa grille, son support et son pied. */
const MICRO = [
  "........########........",
  "......##........##......",
  ".....#............#.....",
  ".....#..oooooooo..#.....",
  ".....#............#.....",
  ".....#..oooooooo..#.....",
  ".....#............#.....",
  ".....#..oooooooo..#.....",
  "..#..#............#..#..",
  "..#..#............#..#..",
  "..#...#..........#...#..",
  "..#....##########....#..",
  "...#................#...",
  "....#..............#....",
  ".....##..........##.....",
  ".......##########.......",
  "...........##...........",
  "...........##...........",
  "...........##...........",
  "...........##...........",
  "......############......",
  "........................",
];
/** Coaching : une grande étoile au trait, une étincelle au cœur (symétrique). */
const ETOILE = [
  "...........##...........",
  "..........#..#..........",
  "..........#..#..........",
  ".........#....#.........",
  ".........#....#.........",
  "........#......#........",
  "........#......#........",
  "#########......#########",
  ".#....................#.",
  "..#..................#..",
  "...#.......oo.......#...",
  "....#.....oooo.....#....",
  ".....#...oooooo...#.....",
  "......#...oooo...#......",
  "......#....oo....#......",
  ".....#............#.....",
  ".....#.....##.....#.....",
  "....#.....#..#.....#....",
  "....#....#....#....#....",
  "...#...##......##...#...",
  "...#.##..........##.#...",
  "...##..............##...",
];
/** Document : la page cornée, ses lignes de texte et le petit tampon en bas. */
const DOCUMENT = [
  "...############.........",
  "...#..........##........",
  "...#..........#.#.......",
  "...#..oooooo..#..#......",
  "...#..........#...#.....",
  "...#..........#....#....",
  "...#..........#######...",
  "...#................#...",
  "...#................#...",
  "...#..oooooooooooo..#...",
  "...#................#...",
  "...#................#...",
  "...#..oooooooooooo..#...",
  "...#................#...",
  "...#................#...",
  "...#..oooooooo......#...",
  "...#................#...",
  "...#................#...",
  "...#................#...",
  "...#..........oooo..#...",
  "...#................#...",
  "...#................#...",
  "...##################...",
];
/** Discussion : la main levée (d'après le dessin de Franck), au trait, avec ses lignes et ses articulations. */
const MAIN = [
  "...............###.............",
  "..............#...#............",
  "..............#...#............",
  ".........###..#...#............",
  "........#...#.#...#..###.......",
  "........#...#.#...#.#...#......",
  "........#...#.#...#.#...#......",
  "........#...#.#...#.#...#......",
  "........#...#.#...#.#...#......",
  "...###..#...#.#oo.#.#...#......",
  "..#...#.#...#.#...#.#...#......",
  "..#...#.#oo.#.#...#.#oo.#......",
  "..#...#.#...#.#...#.#...#...#..",
  "..#...#.#...#.#...#.#...#.##.#.",
  "..#oo.#.#...#.#...#.#...#.#...#",
  "..#...#.#...#.#...#.#....#....#",
  "..#....#.....#.....#.........#.",
  "..#.........................#..",
  "..#.....oooo................#..",
  "..#..ooo...................#...",
  "..#.........ooo..o.........#...",
  "...#....oooo.....o........#....",
  "....#.oo.........o.......#.....",
  ".....#..........o........#.....",
  "......#.........o.....###......",
  ".......#.........o...#.........",
  "........#...........#..........",
  "........#..oooo.....#..........",
  "........#...........#..........",
  "........#....ooooo..#..........",
  "........#...........#..........",
];
const GRANDS: Partial<Record<keyof typeof PX, string[]>> = { etoile: ETOILE, doc: DOCUMENT, discussion: MAIN, etiquette: DLC_CARTE, langue: CONLANG, plume: POUCE, lettre: ENVELOPPE, video: CAMERA, montage: OEIL, audio: MICRO };

/** L'icône d'un article pour le disque : sa grille, d'une seule couleur, centrée sur 24 × 24 (les traits fins « l » restent dehors). */
function cheminsDisque(a: Article): string[] {
  const g = a.ic === "site" ? ORDI : (GRANDS[a.ic] ?? PX[a.ic]);
  // le cadre du dessin lui-même (les traits fins « l » et les marges vides ne comptent pas) : l'icône reste au milieu du carré
  const plein = (c?: string) => !!c && c !== "." && c !== "l" && c !== " ";
  let x0 = 99, x1 = -1, y0 = 99, y1 = -1;
  g.forEach((l, y) => [...l].forEach((c, x) => {
    if (!plein(c)) return;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }));
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  // un pixel = un nombre entier de points quand c'est possible : l'icône reste nette
  const kf = 24 / Math.max(w, h);
  const k = kf >= 1 ? Math.floor(kf) : kf;
  const ox = Math.round((24 - w * k) / 2) - x0 * k;
  const oy = Math.round((24 - h * k) / 2) - y0 * k;
  const n = (v: number) => +v.toFixed(3);
  let d = "";
  g.forEach((l, y) => {
    let x = 0;
    while (x < l.length) {
      if (l[x] === "." || l[x] === "l" || l[x] === " ") {
        x++;
        continue;
      }
      let f = x;
      while (f < l.length && l[f] !== "." && l[f] !== "l" && l[f] !== " ") f++;
      d += `M${n(ox + x * k)} ${n(oy + y * k)}h${n((f - x) * k)}v${n(k)}h${n(-(f - x) * k)}z`;
      x = f;
    }
  });
  return [d];
}

const chemin = (lignes: string[], c = "#") => lignes.flatMap((r, y) => [...r].map((ch, x) => (ch === c ? `M${x} ${y}h1v1h-1z` : ""))).join("");

function Couleurs({ lignes }: { lignes: string[] }) {
  return (
    <>
      {Object.entries(PALETTE_ORDI).map(([c, f]) => {
        const d = chemin(lignes, c);
        return d ? <path key={c} d={d} fill={f} /> : null;
      })}
    </>
  );
}

function Pixel({ a, className }: { a: Article; className?: string }) {
  const style = { "--c": a.c, "--c2": a.c2 } as CSSProperties;
  if (a.ic === "site")
    return (
      <svg className={["pu-px", "pu-px-grand", `pu-a-${a.anim}`, className].filter(Boolean).join(" ")} viewBox="0 0 24 21" shapeRendering="crispEdges" aria-hidden="true" style={style}>
        <Couleurs lignes={ORDI_FOND} />
        {ORDI_IMAGES.map((im, i) => (
          <g key={i} className={`pu-im pu-im-${i}`}>
            <Couleurs lignes={im} />
          </g>
        ))}
        <path d={chemin(ORDI)} fill="var(--c)" />
        <path className="pu-px-o" d={chemin(ORDI, "o")} fill="var(--c2)" />
      </svg>
    );
  const grand = GRANDS[a.ic];
  if (grand)
    return (
      <svg
        className={["pu-px", "pu-px-grand", `pu-px-${a.ic}`, `pu-a-${a.anim}`, className].filter(Boolean).join(" ")}
        viewBox={`0 0 ${grand[0]!.length} ${grand.length}`}
        shapeRendering="crispEdges"
        aria-hidden="true"
        style={style}
      >
        <Couleurs lignes={grand} />
        <path d={chemin(grand)} fill="var(--c)" />
        <path d={chemin(grand, "l")} fill="var(--c2)" opacity={0.55} />
        <path className="pu-px-o" d={chemin(grand, "o")} fill="var(--c2)" />
      </svg>
    );
  return (
    <svg className={["pu-px", `pu-a-${a.anim}`, className].filter(Boolean).join(" ")} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" style={style}>
      <path d={chemin(PX[a.ic])} fill="var(--c)" />
      <path className="pu-px-o" d={chemin(PX[a.ic], "o")} fill="var(--c2)" />
    </svg>
  );
}

/** Pulpy : le poulpe rouge qui tient le panier bleu. Deux images pour les tentacules, qui ondulent. */
const PULPY = [
  "........####............",
  "......##rrrr##..........",
  ".....#rllrrrrr#.........",
  "....#rllrrrrrrr#...kk...",
  "....#rlrrrrrrrr#..k..k..",
  "...#rrrrrrrrrrrr#kkkkkk.",
  "...#rrww#rrww#rr#kbcbck.",
  "...#rrw##rrw##rr#kcbcbk.",
  "...#rrrrryyrrrrrrkbcbck.",
  "...#drrrrrrrrrrd#.kkkk..",
  "....#ddrrrrrrdd#........",
];
const TENTACULES = [
  ["...#rr#rr#rr#rr#........", "..#rd##rd#rd##rd#.......", "..#d#.#d#.#d#.#rd#......", ".#d#..#d#..#d#..#d#.....", ".##....#....##...##....."],
  ["...#rr#rr#rr#rr#........", "...#rd#rd##rd#rd#.......", "..#d#.#d#..#d#.#d#......", "..#d#..#d#..#d#.#d#.....", "...##...##...##..##....."],
];
const COULEURS: Record<string, string> = { "#": "#1a0606", r: "#e2463b", l: "#ff9a86", d: "#a3271f", w: "#fff", y: "#f2c53d", k: "#0b1a3a", b: "#3d8bff", c: "#a9cdff" };
const traces = (lignes: string[], dy = 0) => Object.keys(COULEURS).map((c) => [COULEURS[c]!, lignes.flatMap((r, y) => [...r].map((ch, x) => (ch === c ? `M${x} ${y + dy}h1v1h-1z` : ""))).join("")] as const);
const TETE = traces(PULPY);
const BRAS = TENTACULES.map((t) => traces(t, PULPY.length));

export function Pulpy({ className }: { className?: string }) {
  return (
    <svg className={["pulpy", className].filter(Boolean).join(" ")} viewBox="0 0 24 16" shapeRendering="crispEdges" role="img" aria-label="Pulpy">
      <g className="pulpy-corps">
        {TETE.map(([f, d]) => (d ? <path key={f} d={d} fill={f} /> : null))}
      </g>
      {BRAS.map((b, i) => (
        <g key={i} className={`pulpy-bras b${i}`}>
          {b.map(([f, d]) => (d ? <path key={f} d={d} fill={f} /> : null))}
        </g>
      ))}
    </svg>
  );
}

/* ---------------- les icônes en voxels (le héros de la vitrine) ---------------- */

/** Une grille de pixels → des voxels : chaque pixel plein devient un cube, à la couleur de son dessin. */
function voxels(id: string, lignes: string[], couleur: (ch: string) => string | undefined, c: string): Forme {
  const vox: Forme["vox"] = [];
  lignes.forEach((l, y) => [...l].forEach((ch, x) => {
    const col = ch === "." || ch === " " ? undefined : couleur(ch);
    if (col) vox.push({ x, y, c: col, o: ch === "o" });
  }));
  return { id, w: Math.max(...lignes.map((l) => l.length)), h: lignes.length, c, vox };
}
/** Pulpy (la tête et une image des tentacules), son contour un peu éclairci pour qu'on le voie sur le noir */
const FORME_PULPY = voxels("pulpy", [...PULPY, ...TENTACULES[0]!], (ch) => (ch === "#" ? "#4a1712" : COULEURS[ch]), "#e2463b");
function formeDe(a: Article): Forme {
  const couleur = (ch: string) => (ch === "#" ? a.c : ch === "o" || ch === "l" ? a.c2 : PALETTE_ORDI[ch]);
  if (a.ic === "site") {
    const lion = ORDI_IMAGES[0]!;
    return voxels(a.id, ORDI_CADRE.map((l, y) => [...l].map((ch, x) => (lion[y]![x] !== "." ? lion[y]![x] : ch)).join("")), couleur, a.c);
  }
  return voxels(a.id, GRANDS[a.ic] ?? PX[a.ic], couleur, a.c);
}
/** les chapitres du héros : Pulpy, puis la lettre, l'audio, la vidéo et le site */
const CHAPITRES = [null, ...["lettre", "audio", "video", "site"].map((id) => ARTICLES.find((a) => a.id === id)!)];
const FORMES = CHAPITRES.map((a) => (a ? formeDe(a) : FORME_PULPY));

const PANIER = ["....####....", "...#....#...", "..#......#..", "############", "#.##.##.##.#", "#.##.##.##.#", ".#.##.##.##.", ".#.##.##.##.", "..########.."];
/** Les trous de la corbeille (rangées 4 à 7), du fond vers le haut : chaque article ajouté remplit une rangée de sa couleur. */
const TROUS = [7, 6, 5, 4].map((y) => {
  const l = PANIER[y]!;
  const xs: number[] = [];
  for (let x = l.indexOf("#") + 1; x < l.lastIndexOf("#"); x++) if (l[x] === ".") xs.push(x);
  return { y, xs };
});
function Panier({ className, couleurs = [] }: { className?: string; couleurs?: string[] }) {
  const rangs = TROUS.slice(0, Math.min(couleurs.length, TROUS.length));
  const dernier = couleurs.length - 1;
  return (
    <svg className={className} viewBox="0 -1.5 12 12" shapeRendering="crispEdges" aria-hidden="true">
      {rangs.map((r, k) => {
        // la rangée du dernier article ajouté tombe dans la corbeille ; les autres sont déjà posées
        const neuf = k === rangs.length - 1 && dernier < TROUS.length;
        return (
          <path
            key={neuf ? `n${dernier}` : k}
            className={neuf ? "pu-tombe" : undefined}
            d={r.xs.map((x) => `M${x} ${r.y}h1v1h-1z`).join("")}
            fill={couleurs[k]}
          />
        );
      })}
      {/* au-delà de 4 articles, la corbeille déborde : un petit tas au-dessus */}
      {couleurs.length > TROUS.length ? <path key={`t${dernier}`} className="pu-tombe" d="M4 2h1v1H4zM6 1h1v2H6zM8 2h1v1H8z" fill={couleurs[dernier]} /> : null}
      <path d={chemin(PANIER)} fill="currentColor" />
    </svg>
  );
}
const PARTAGE = ["......##....", ".....####...", "....######..", "......##....", "......##....", "..#...##..#.", "..#...##..#.", "..#........#", "..#........#", "..##########", "............", "............"];

/** Les panneaux et le panier flottant passent au-dessus des bords flous du site : ils sont posés à la racine .c34. */
function Dessus({ children }: { children: ReactNode }) {
  const [ou, setOu] = useState<Element | null>(null);
  useEffect(() => setOu(document.querySelector(".c34")), []);
  return ou ? createPortal(children, ou) : null;
}

/* ---------------- la ville de la planète (le dos du disque) ---------------- */

/** Un hasard qui donne toujours la même ville (le rendu serveur et le navigateur doivent dessiner pareil). */
function hasard(graine: number) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** La ville, tout autour de la planète (rayon 480 dans une boîte de 1120) : des immeubles en pixels,
 *  leurs fenêtres allumées, et quelques antennes qui clignotent en rouge. */
const VILLE = (() => {
  const h = hasard(34);
  const R = 480;
  const p = (x: number, y: number, a: number) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return `${(x * c - y * s).toFixed(1)} ${(x * s + y * c).toFixed(1)}`;
  };
  // un rectangle posé sur la planète, tourné de l'angle a (x : écart le long du sol, y : hauteur)
  const bloc = (a: number, x: number, y: number, w: number, ht: number) =>
    `M${p(x, -(R + y), a)}L${p(x + w, -(R + y), a)}L${p(x + w, -(R + y + ht), a)}L${p(x, -(R + y + ht), a)}Z`;
  let murs = "";
  let toits = "";
  const fen: Record<string, string> = { j: "", b: "", v: "" };
  let antennes = "";
  const guir: Record<string, string> = { r: "", v: "", j: "" };
  let ang = 0;
  while (ang < Math.PI * 2 - 0.03) {
    const w = 8 + Math.floor(h() * 10) * 2;
    const ht = h() < 0.15 ? 30 + Math.floor(h() * 8) * 2 : 8 + Math.floor(h() * 10) * 2;
    const a = ang + w / 2 / R;
    murs += bloc(a, -w / 2, -6, w, ht + 6);
    toits += bloc(a, -w / 2, ht - 2, w, 2);
    for (let y = 4; y < ht - 4; y += 5)
      for (let x = -w / 2 + 3; x < w / 2 - 3; x += 4) {
        const r = h();
        if (r < 0.32) fen[r < 0.2 ? "j" : r < 0.28 ? "b" : "v"] += bloc(a, x, y, 2, 2);
      }
    // Noël : une guirlande de lampes sur le toit, trois couleurs en alternance
    for (let x = -w / 2 + 1, i = 0; x < w / 2 - 1; x += 4, i++) guir["rvj"[i % 3]!] += bloc(a, x, ht, 2, 2);
    if (ht > 26 && h() < 0.7) {
      murs += bloc(a, -1, ht, 2, 8);
      antennes += bloc(a, -1, ht + 8, 2, 2);
    }
    ang += (w + (h() < 0.3 ? 4 + Math.floor(h() * 4) * 2 : 2)) / R;
  }
  return { murs, toits, fen, antennes, guir };
})();

/* ---------------- le feu d'artifice (ajout au panier) ---------------- */

/** Trois gerbes de pixels, l'une après l'autre, aux couleurs de l'article : elles s'ouvrent, retombent et s'éteignent. */
function FeuArtifice({ couleurs }: { couleurs: string[] }) {
  const gerbes = [
    { x: 30, y: 34, d: 0 },
    { x: 70, y: 26, d: 0.22 },
    { x: 52, y: 52, d: 0.44 },
  ];
  return (
    <div className="pu-feux" aria-hidden="true">
      {gerbes.map((g, k) => (
        <span key={k} className="pu-gerbe" style={{ left: `${g.x}%`, top: `${g.y}%`, "--d": `${g.d}s` } as CSSProperties}>
          {Array.from({ length: 16 }, (_, i) => {
            const an = (i / 16) * Math.PI * 2;
            const r = i % 2 ? 78 : 56;
            return (
              <i
                key={i}
                style={{ "--dx": `${Math.round(Math.cos(an) * r)}px`, "--dy": `${Math.round(Math.sin(an) * r)}px`, background: couleurs[(i + k) % couleurs.length] } as CSSProperties}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}

/* ---------------- le panier ---------------- */

export type Ligne = { id: string; min?: number; f?: string; n?: number };
const CLE = "pulpys-panier";

function lirePanier(): Ligne[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? "[]") as Ligne[];
    return Array.isArray(v) ? v.filter((l) => ARTICLES.some((a) => a.id === l.id)) : [];
  } catch {
    return [];
  }
}

const article = (id: string) => ARTICLES.find((a) => a.id === id)!;
/** Ce qu'on a choisi pour une ligne du panier : « 20 min », ou « Par téléphone · 18 min » (traduit par t). */
const choixLigne = (l: Ligne, t: (s: string) => string = (s) => s) => {
  if (l.min) return ` · ${l.min} min`;
  const f = article(l.id).formules?.find((x) => x.id === l.f);
  return f && l.n ? ` · ${t(f.nom)} · ${l.n} ${t(f.unite)}` : "";
};
const prixLigne = (l: Ligne) => {
  const a = article(l.id);
  if (a.duree && l.min) return a.duree(l.min);
  const f = a.formules?.find((x) => x.id === l.f);
  if (f && l.n) return f.prix(l.n);
  const m = /^(\d+) €$/.exec(a.prix);
  return m ? Number(m[1]) : null;
};

/* ---------------- la page ---------------- */

export function Boutique() {
  const t = useTraduire();
  const [fiche, setFiche] = useState<string | null>(null);
  const [commande, setCommande] = useState(false);
  // fermer un panneau : son entrée jouée à l'envers (le contenu s'éteint, puis le noir s'efface), puis il part
  const [part, setPart] = useState<"fiche" | "commande" | "avis" | "suivi" | null>(null);
  const [avisOuvert, setAvisOuvert] = useState(false);
  const [suiviOuvert, setSuiviOuvert] = useState(false);
  const partir = (quoi: "fiche" | "commande" | "avis" | "suivi", fin: () => void) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return fin();
    setPart(quoi);
    window.setTimeout(() => {
      fin();
      setPart(null);
    }, 340);
  };
  const [panier, setPanierBrut] = useState<Ligne[]>([]);
  // le dernier article ouvert (la collection le rappelle : « Parce que vous avez regardé… »)
  const [vu, setVu] = useState<string | null>(null);
  useEffect(() => {
    setPanierBrut(lirePanier());
    try {
      const v = localStorage.getItem("pulpys-vu");
      if (v && ARTICLES.some((a) => a.id === v)) setVu(v);
    } catch {}
    // un lien partagé (/pulpys#audio) ouvre directement la fiche
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (ARTICLES.some((a) => a.id === id)) setFiche(id);
    // /pulpys#suivi et /pulpys#avis (le mode édition y mène) ouvrent ces panneaux
    else if (id === "suivi") setSuiviOuvert(true);
    else if (id === "avis") setAvisOuvert(true);
    // déjà sur /pulpys (le mode édition s'ouvre par-dessus) : seul le # change, sans recharger la page
    const auHash = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h === "suivi") setSuiviOuvert(true);
      else if (h === "avis") setAvisOuvert(true);
    };
    window.addEventListener("hashchange", auHash);
    return () => window.removeEventListener("hashchange", auHash);
  }, []);
  const setPanier = useCallback((f: (p: Ligne[]) => Ligne[]) => {
    setPanierBrut((p) => {
      const n = f(p);
      try {
        localStorage.setItem(CLE, JSON.stringify(n));
      } catch {}
      return n;
    });
  }, []);
  const ouvrirFiche = (id: string | null) => {
    setFiche(id);
    if (id) {
      setVu(id);
      try {
        localStorage.setItem("pulpys-vu", id);
      } catch {}
    }
    window.history.replaceState(null, "", id ? `#${id}` : window.location.pathname);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (suiviOuvert) partir("suivi", () => setSuiviOuvert(false));
      else if (avisOuvert) partir("avis", () => setAvisOuvert(false));
      else if (commande) partir("commande", () => setCommande(false));
      else if (fiche) partir("fiche", () => ouvrirFiche(null));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [commande, fiche, avisOuvert, suiviOuvert]);
  // pas de défilement de la page sous un panneau ouvert
  useEffect(() => {
    if (!fiche && !commande && !avisOuvert && !suiviOuvert) return;
    const h = document.documentElement;
    h.classList.add("pulpys-ouvert");
    return () => h.classList.remove("pulpys-ouvert");
  }, [fiche, commande, avisOuvert, suiviOuvert]);

  const nb = panier.length;
  const couleurs = panier.map((l) => article(l.id).c);
  // le disque des articles (comme celui des paramètres) : on le fait tourner, l'article du centre s'ouvre
  const [survol, setSurvolBrut] = useState<number>(0);
  // Noël (décidé dans le navigateur : la page est d'abord rendue sur le serveur)
  const [noel, setNoel] = useState(false);
  useEffect(() => setNoel(noelEnCours()), []);
  const setSurvol = setSurvolBrut;
  const rubriques = useMemo(() => ARTICLES.map((a) => ({ id: a.id, nom: t(a.nom), aide: `${t(a.prix)} · ${t(a.pay)}`, px: cheminsDisque(a), c: a.c })), [t]);
  // comme dans les paramètres : un article à plusieurs formules les montre sur le disque du haut (la lumière
  // monte de l'article vers elles) ; en choisir une ouvre la fiche sur cette formule
  const choixDisque = useMemo(() => Object.fromEntries(ARTICLES.filter((a) => (a.formules?.length ?? 0) > 1).map((a) => [a.id, a.formules!.map((f) => ({ id: f.id, nom: t(f.nom) }))])), [t]);
  const [formule, setFormule] = useState<Record<string, string>>({});

  return (
    <section className="c-page pulpys pu-vitrine">
      <Vitrine
        articles={ARTICLES}
        chapitres={CHAPITRES}
        formes={FORMES}
        icone={(a) => <Pixel a={a} />}
        panier={panier}
        prixLigne={prixLigne}
        choixLigne={(l) => choixLigne(l, t)}
        ouvrir={(id) => ouvrirFiche(id)}
        ajouter={(l) => {
          setPanier((p) => [...p, l]);
          alerteEas(t("Ajouté au panier"), t(article(l.id).nom), "PLP-PAN");
        }}
        voirPanier={() => setCommande(true)}
        voirSuivi={() => setSuiviOuvert(true)}
        voirAvis={() => setAvisOuvert(true)}
        pause={!!fiche || commande || avisOuvert || suiviOuvert}
        vu={vu}
        conditions={<Conditions />}
        disque={
            <div
              className="pu-disque"
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
                e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
              }}
            >
              <Planete ville={VILLE} noel={noel} epure pause={!!fiche || commande || avisOuvert || suiviOuvert} />
              <ParametresDisque
                rubriques={rubriques}
                survol={survol}
                setSurvol={setSurvol}
                ouvrir={(id) => ouvrirFiche(id)}
                choix={choixDisque}
                choixActif={formule}
                choisirOption={(id, o) => {
                  setFormule((f) => ({ ...f, [id]: o }));
                  ouvrirFiche(id);
                }}
                libelleOuvrir={t("voir")}
                libelleTourner={t("glisse pour tourner")}
                ouvert={false}
              />
            </div>
        }
      />
      <Dessus>
        <button type="button" className="pu-flottant pu-suivi-bt" aria-label={t("Suivi de commande")} onClick={() => setSuiviOuvert(true)}>
          <svg viewBox="0 0 12 12" width={24} height={24} shapeRendering="crispEdges" aria-hidden="true">
            <path d={chemin(PX.colis)} fill="currentColor" />
            <path d={chemin(PX.colis, "o")} fill="#9dbcff" />
          </svg>
        </button>
        <button type="button" className={`pu-flottant${nb ? " plein" : ""}`} aria-label={`${t("Panier")} (${nb})`} onClick={() => setCommande(true)}>
          <Panier couleurs={couleurs} />
          {nb ? <i key={nb}>{nb}</i> : null}
        </button>
        {fiche ? (
          <Fiche
            a={article(fiche)}
            nb={nb}
            couleurs={couleurs}
            part={part === "fiche"}
            formule={formule[fiche]}
            fermer={() => partir("fiche", () => ouvrirFiche(null))}
            voirPanier={() => setCommande(true)}
            ajouter={(l) => {
              setPanier((p) => [...p, l]);
              alerteEas(t("Ajouté au panier"), t(article(fiche).nom), "PLP-PAN");
            }}
            commander={(l) => {
              setPanier((p) => [...p, l]);
              setCommande(true);
            }}
          />
        ) : null}
        {avisOuvert ? <AvisClients part={part === "avis"} fermer={() => partir("avis", () => setAvisOuvert(false))} /> : null}
        {suiviOuvert ? <SuiviCommandes part={part === "suivi"} fermer={() => partir("suivi", () => setSuiviOuvert(false))} /> : null}
        {commande ? <Commande panier={panier} retirer={(k) => setPanier((p) => p.filter((_, j) => j !== k))} vider={() => setPanier(() => [])} part={part === "commande"} fermer={() => partir("commande", () => setCommande(false))} /> : null}
      </Dessus>
    </section>
  );
}

/* ---------------- les avis clients ---------------- */

type UnAvis = { id: string; nom: string; note: number; texte: string; date: string };

/** L'identifiant (au hasard) de cet appareil : un avis par semaine, et la sanction le retrouve. */
function appareil() {
  try {
    let id = localStorage.getItem("pulpys-appareil");
    if (!id || !/^[A-Za-z0-9_-]{16,80}$/.test(id)) {
      const b = crypto.getRandomValues(new Uint8Array(18));
      id = btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      localStorage.setItem("pulpys-appareil", id);
    }
    return id;
  } catch {
    return "";
  }
}

function Etoiles({ n, taille = 14 }: { n: number; taille?: number }) {
  return (
    <span className="pu-etoiles-note" aria-label={`${n}/5`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <svg key={k} viewBox="0 0 12 12" width={taille} height={taille} shapeRendering="crispEdges" aria-hidden="true" className={k <= n ? "on" : ""}>
          <path d={chemin(PX.etoile)} fill="currentColor" />
        </svg>
      ))}
    </span>
  );
}

/**
 * Les avis clients : la liste des avis publiés (validés par Franck), puis le formulaire. Tout abus est
 * sanctionné : un avis sanctionné en mode édition bannit son auteur 7 jours (cause « avis »).
 * En mode édition, les avis en attente apparaissent en haut, avec Publier, Supprimer, Sanctionner.
 */
function AvisClients({ fermer, part }: { fermer: () => void; part?: boolean }) {
  const t = useTraduire();
  const [liste, setListe] = useState<UnAvis[] | null>(null);
  const [attente, setAttente] = useState<UnAvis[]>([]);
  const [jeton, setJeton] = useState("");
  const [enAttente, setEnAttente] = useState(false);
  const [nom, setNom] = useState("");
  const [note, setNote] = useState(5);
  const [texte, setTexte] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const charger = useCallback(() => {
    fetch(`/api/avis?appareil=${encodeURIComponent(appareil())}`, { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d: { avis?: UnAvis[]; attente?: UnAvis[]; enAttente?: boolean; sanction?: boolean; edition?: boolean }) => {
        if (d.sanction) {
          // tout abus est sanctionné : bannissement de 7 jours
          fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause: "avis" }) })
            .then((r) => (r.ok ? r.json() : null))
            .then((b: { numero?: string; fin?: number } | null) => {
              try {
                if (b?.numero) localStorage.setItem("fjhc-ban", JSON.stringify({ n: b.numero, c: "avis", f: b.fin ?? 0 }));
              } catch {}
              location.replace("/banni");
            })
            .catch(() => location.replace("/banni"));
          return;
        }
        setListe(d.avis ?? []);
        setAttente(d.attente ?? []);
        setEnAttente(!!d.enAttente);
        if (d.edition)
          fetch("/api/edition/session")
            .then((r) => r.json())
            .then((s: { ok?: boolean; jeton?: string }) => s.ok && s.jeton && setJeton(s.jeton))
            .catch(() => undefined);
      })
      .catch(() => setListe([]));
  }, []);
  useEffect(() => charger(), [charger]);
  const moderer = async (id: string, action: "publier" | "supprimer" | "sanctionner") => {
    const r = await fetch("/api/edition/avis", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", "x-edition-jeton": jeton }, body: JSON.stringify({ id, action }) });
    const d = (await r.json().catch(() => ({}))) as { jeton?: string };
    if (d.jeton) setJeton(d.jeton);
    charger();
  };
  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (envoi) return;
    setEnvoi(true);
    try {
      const r = await fetch("/api/avis", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ nom, note, texte, appareil: appareil() }) });
      const d = (await r.json().catch(() => ({}))) as { erreur?: string };
      if (r.ok) {
        setMsg({ ok: true, texte: t("Merci ! Votre avis sera publié après validation.") });
        alerteEas(t("Avis envoyé"), t("En attente de validation"), "PLP-AVI");
        setEnAttente(true);
        setTexte("");
      } else setMsg({ ok: false, texte: t(d.erreur ?? "Requête refusée.") });
    } catch {
      setMsg({ ok: false, texte: t("Pas de connexion. Réessayez.") });
    } finally {
      setEnvoi(false);
    }
  };
  const moyenne = liste?.length ? liste.reduce((s, a) => s + a.note, 0) / liste.length : 0;
  const carte = (a: UnAvis, edition?: "attente" | "publie") => (
    <li key={a.id} className="pu-avis-carte">
      <div className="pu-avis-tete">
        <b>{a.nom}</b>
        <Etoiles n={a.note} />
      </div>
      <p>{a.texte}</p>
      <small>{new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(a.date))}</small>
      {edition && jeton ? (
        <div className="pu-avis-mod">
          {edition === "attente" ? (
            <button type="button" className="pu-bt plein" onClick={() => moderer(a.id, "publier")}>
              {t("Publier")}
            </button>
          ) : null}
          <button type="button" className="pu-bt" onClick={() => moderer(a.id, "supprimer")}>
            {t("Supprimer")}
          </button>
          <button type="button" className="pu-bt pu-bt-rouge" onClick={() => moderer(a.id, "sanctionner")}>
            {t("Sanctionner")}
          </button>
        </div>
      ) : null}
    </li>
  );
  return (
    <div className={`pu-panneau pu-avis${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t("Avis clients")}>
      <Barre fermer={fermer} nb={0} />
      <div className="pu-avis-titre">
        <h2>{t("Avis clients")}</h2>
        {liste?.length ? (
          <p>
            <Etoiles n={Math.round(moyenne)} taille={18} /> <b>{moyenne.toFixed(1).replace(".", ",")}</b> · {liste.length} {t("avis")}
          </p>
        ) : null}
      </div>
      {jeton && attente.length ? (
        <>
          <p className="pu-lab">{t("En attente de validation")}</p>
          <ul className="pu-avis-liste">{attente.map((a) => carte(a, "attente"))}</ul>
        </>
      ) : null}
      {liste === null ? (
        <p className="pu-aide">{t("Chargement…")}</p>
      ) : liste.length ? (
        <ul className="pu-avis-liste">{liste.map((a) => carte(a, "publie"))}</ul>
      ) : (
        <p className="pu-aide">{t("Pas encore d’avis. Soyez le premier !")}</p>
      )}
      <form className="pu-form pu-avis-form" onSubmit={envoyer}>
        <p className="pu-lab">{t("Laisser un avis")}</p>
        <p className="pu-avis-abus">{t("Tout abus sera sanctionné.")}</p>
        <label>
          {t("Nom")}
          <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} autoComplete="name" required />
        </label>
        <div className="pu-avis-note" role="radiogroup" aria-label={t("Note")}>
          {[1, 2, 3, 4, 5].map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === note} aria-label={`${k}/5`} className={k <= note ? "on" : ""} onClick={() => setNote(k)}>
              <svg viewBox="0 0 12 12" width={26} height={26} shapeRendering="crispEdges" aria-hidden="true">
                <path d={chemin(PX.etoile)} fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
        <label>
          {t("Votre avis")}
          <textarea value={texte} onChange={(e) => setTexte(e.target.value)} rows={4} maxLength={500} required />
        </label>
        {msg ? <p className={`pu-avis-msg${msg.ok ? " ok" : ""}`}>{msg.texte}</p> : null}
        <button type="submit" className="pu-bt plein" disabled={envoi || enAttente || !nom.trim() || texte.trim().length < 4}>
          {enAttente ? t("Votre avis attend sa validation") : t("Envoyer l’avis")}
        </button>
      </form>
    </div>
  );
}

/* ---------------- le suivi des commandes ---------------- */

const quand = (ms: number) => new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(ms));

/**
 * Le suivi : on tape le code de son ticket (ou on retrouve ses commandes, gardées dans ce navigateur) et l'on voit
 * où en est chacune, étape par étape, comme sur un boîtier d'alerte. En mode édition, Franck voit toutes les
 * commandes et les fait avancer.
 */
function SuiviCommandes({ fermer, part }: { fermer: () => void; part?: boolean }) {
  const t = useTraduire();
  const [liste, setListe] = useState<SuiviPublic[] | null>(null);
  const [toutes, setToutes] = useState<SuiviPublic[] | null>(null);
  const [jeton, setJeton] = useState("");
  const [saisie, setSaisie] = useState("");
  const [mdp, setMdp] = useState("");
  const [msg, setMsg] = useState("");
  const [ouverte, setOuverte] = useState<string | null>(null);
  const charger = useCallback(() => {
    const miens = lireSuivis();
    if (!miens.length) setListe([]);
    else
      demanderSuivis(miens)
        .then((d) => {
          const l = d.commandes;
          setListe(l);
          // ce qui est vu ici n'a plus besoin d'alerte ; les codes effacés par Franck quittent la liste
          ecrireSuivis(miens.filter((m) => !d.inconnus.includes(m.code)).map((m) => ({ ...m, vu: l.find((c) => c.code === m.code)?.etape ?? m.vu, annulee: l.find((c) => c.code === m.code)?.annulee })));
        })
        .catch(() => setListe([]));
    // le mode édition : toutes les commandes
    fetch("/api/edition/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((s: { ok?: boolean; jeton?: string }) => {
        if (!s.ok || !s.jeton) return;
        setJeton(s.jeton);
        return fetch("/api/commandes?tout=1", { credentials: "same-origin" })
          .then((r) => r.json())
          .then((d: { commandes?: SuiviPublic[] }) => setToutes(d.commandes ?? []));
      })
      .catch(() => undefined);
  }, []);
  useEffect(() => charger(), [charger]);
  const suivre = (e: React.FormEvent) => {
    e.preventDefault();
    const code = normaliserCode(saisie);
    const motDePasse = normaliserMdp(mdp);
    if (!FORMAT_CODE.test(code)) return setMsg(t("Ce code n’a pas la bonne forme : recopiez celui de votre ticket."));
    if (!FORMAT_MDP.test(motDePasse)) return setMsg(t("Le mot de passe n’a pas la bonne forme : recopiez celui de votre ticket."));
    demanderSuivis([{ code, mdp: motDePasse }])
      .then((d) => {
        if (d.erreur) return setMsg(t(d.erreur));
        const c = d.commandes[0];
        if (d.refuses.length) return setMsg(t("Code ou mot de passe incorrect."));
        if (!c) return setMsg(t("Aucune commande avec ce code."));
        setMsg("");
        setSaisie("");
        setMdp("");
        ajouterSuivi(c.code, c.etape, motDePasse);
        setOuverte(c.code);
        charger();
      })
      .catch(() => setMsg(t("Pas de connexion. Réessayez.")));
  };
  const agir = async (code: string, action: "avancer" | "reculer" | "annuler" | "retablir" | "supprimer") => {
    const r = await fetch("/api/edition/commandes", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", "x-edition-jeton": jeton }, body: JSON.stringify({ code, action }) });
    const d = (await r.json().catch(() => ({}))) as { jeton?: string };
    if (d.jeton) setJeton(d.jeton);
    if (r.ok) alerteEas(t("Commande mise à jour"), code, "PLP-SUI");
    charger();
  };
  const carte = (c: SuiviPublic, k: number, edition: boolean) => {
    const ouvert = ouverte === c.code || (!edition && k === 0 && ouverte === null);
    return (
      <li key={c.code} className={`pu-suivi-carte${c.annulee ? " annulee" : ""}${ouvert ? " ouverte" : ""}`} style={{ "--k": k } as CSSProperties}>
        <button type="button" className="pu-suivi-tete" aria-expanded={ouvert} onClick={() => setOuverte(ouvert ? "" : c.code)}>
          <b>N° {c.numero}</b>
          <small>{c.code}</small>
          <em>{c.annulee ? t("Annulée") : t(ETAPES[c.etape] ?? "")}</em>
        </button>
        <div className="pu-suivi-jauge" aria-hidden="true">
          {ETAPES.map((_, i) => (
            <i key={i} className={c.annulee ? "" : i < c.etape ? "fait" : i === c.etape ? "ici" : ""} />
          ))}
        </div>
        {ouvert ? (
          <div className="pu-suivi-corps">
            <p className="pu-suivi-zczc">ZCZC-PLP-SUI-{String(c.numero).padStart(6, "0")}+{String(c.etape).padStart(4, "0")}-{c.code.replace("-", "")}-PULPYS/FR-</p>
            <ol className="pu-suivi-etapes">
              {ETAPES.map((e, i) => (
                <li key={e} className={c.annulee ? "" : i < c.etape ? "fait" : i === c.etape ? "ici" : ""} style={{ "--i": i } as CSSProperties}>
                  <i />
                  <span>
                    <b>{t(e)}</b>
                    {i === c.etape && !c.annulee ? <small>{t(ETAPES_AIDE[i] ?? "")}</small> : null}
                  </span>
                  <time>{c.journal[i] && i <= c.etape ? quand(c.journal[i]!) : ""}</time>
                </li>
              ))}
            </ol>
            <p className="pu-suivi-articles">
              {c.articles.map((a) => t(a)).join(" · ")} — <b>{c.total}</b>
            </p>
            {edition && jeton ? (
              <div className="pu-avis-mod pu-suivi-mod">
                <button type="button" className="pu-bt" disabled={c.etape <= 0} onClick={() => agir(c.code, "reculer")}>
                  ◀ {t("Étape")}
                </button>
                <button type="button" className="pu-bt plein" disabled={c.etape >= DERNIERE || c.annulee} onClick={() => agir(c.code, "avancer")}>
                  {t("Étape")} ▶
                </button>
                <button type="button" className="pu-bt pu-bt-rouge" onClick={() => agir(c.code, c.annulee ? "retablir" : "annuler")}>
                  {c.annulee ? t("Rétablir") : t("Annuler")}
                </button>
                <button type="button" className="pu-bt pu-bt-rouge" onClick={() => agir(c.code, "supprimer")}>
                  ×
                </button>
              </div>
            ) : !edition ? (
              <button
                type="button"
                className="pu-suivi-oublier"
                onClick={() => {
                  ecrireSuivis(lireSuivis().filter((m) => m.code !== c.code));
                  charger();
                }}
              >
                {t("Retirer de cet appareil")}
              </button>
            ) : null}
          </div>
        ) : null}
      </li>
    );
  };
  return (
    <div className={`pu-panneau pu-suivi${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t("Suivi de commande")}>
      <Barre fermer={fermer} nb={0} />
      <div className="pu-avis-titre">
        <h2>{t("Suivi de commande")}</h2>
        <p>{t("Le code et le mot de passe sont sur votre ticket et sur le bon de commande.")}</p>
      </div>
      <form className="pu-form pu-suivi-form" onSubmit={suivre}>
        <label>
          {t("Code de suivi")}
          <input value={saisie} onChange={(e) => setSaisie(e.target.value.toUpperCase())} placeholder="4821-K7QX" maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} inputMode="text" />
        </label>
        <label>
          {t("Mot de passe")}
          <input value={mdp} onChange={(e) => setMdp(e.target.value.toUpperCase())} placeholder="R7M-4KQ" maxLength={9} autoCapitalize="characters" autoComplete="off" spellCheck={false} inputMode="text" type="text" />
        </label>
        <button type="submit" className="pu-bt plein" disabled={saisie.replace(/[^0-9A-Za-z]/g, "").length < 8 || mdp.replace(/[^0-9A-Za-z]/g, "").length < 6}>
          {t("Suivre")}
        </button>
        {msg ? <p className="pu-avis-msg">{msg}</p> : null}
      </form>
      {jeton && toutes ? (
        <>
          <p className="pu-lab">
            {t("Toutes les commandes")} · {toutes.filter((c) => !c.annulee && c.etape < DERNIERE).length} {t("en cours")}
          </p>
          {toutes.length ? <ul className="pu-suivi-liste">{toutes.map((c, k) => carte(c, k, true))}</ul> : <p className="pu-aide">{t("Aucune commande pour l’instant.")}</p>}
        </>
      ) : (
        <>
          <p className="pu-lab">{t("Mes commandes")}</p>
          {liste === null ? (
            <p className="pu-aide">{t("Chargement…")}</p>
          ) : liste.length ? (
            <ul className="pu-suivi-liste">{liste.map((c, k) => carte(c, k, false))}</ul>
          ) : (
            <p className="pu-aide">{t("Aucune commande sur cet appareil. Tapez le code de votre ticket.")}</p>
          )}
        </>
      )}
    </div>
  );
}

function Conditions({ className = "pu-lois" }: { className?: string }) {
  const t = useTraduire();
  return (
    <dl className={className}>
      {LOIS.map(([k, v]) => (
        <div key={k}>
          <dt>{t(k)}</dt>
          <dd>{t(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Barre({ fermer, nb, voirPanier, couleurs }: { fermer: () => void; nb: number; voirPanier?: () => void; couleurs?: string[] }) {
  const t = useTraduire();
  return (
    <div className="pu-barre">
      <button type="button" className="pu-carre" onClick={fermer} aria-label={t("Retour")}>
        <Icone nom="arrow_back" />
      </button>
      {voirPanier ? (
        <button type="button" className="pu-carre pu-mini-panier" onClick={voirPanier} aria-label={`${t("Panier")} (${nb})`}>
          <Panier couleurs={couleurs} />
          {nb ? <i key={nb}>{nb}</i> : null}
        </button>
      ) : null}
    </div>
  );
}

function Fiche({ a, nb, couleurs, part, formule, fermer, voirPanier, ajouter, commander }: { a: Article; nb: number; couleurs: string[]; part?: boolean; formule?: string; fermer: () => void; voirPanier: () => void; ajouter: (l: Ligne) => void; commander: (l: Ligne) => void }) {
  const t = useTraduire();
  const [min, setMin] = useState(10);
  const [fid, setFid] = useState((a.formules?.find((x) => x.id === formule) ?? a.formules?.[0])?.id ?? "");
  const F = a.formules?.find((x) => x.id === fid);
  const [n, setN] = useState(a.formules?.[0]?.pas[0] ?? 0);
  const [partage, setPartage] = useState(false);
  const [ajoute, setAjoute] = useState(0);
  const prix = a.duree ? euros(a.duree(min)) : F ? euros(F.prix(n)) : t(a.prix);
  const ligne = (): Ligne => (a.duree ? { id: a.id, min } : F ? { id: a.id, f: F.id, n } : { id: a.id });
  const partager = async () => {
    const url = `${window.location.origin}/pulpys#${a.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `${t(a.nom)} · Pulpys Shop`, text: t(a.detail), url });
      else {
        await navigator.clipboard.writeText(url);
        setPartage(true);
        window.setTimeout(() => setPartage(false), 1800);
      }
    } catch {}
  };
  useEffect(() => {
    if (!ajoute) return;
    const id = window.setTimeout(() => setAjoute(0), 1600);
    return () => window.clearTimeout(id);
  }, [ajoute]);
  return (
    <div className={`pu-panneau pu-fiche${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t(a.nom)} style={{ "--c": a.c, "--c2": a.c2 } as CSSProperties}>
      <Barre fermer={fermer} nb={nb} voirPanier={voirPanier} couleurs={couleurs} />
      <div className="pu-image" data-fond={FOND}>
        <i className="pu-aurore" aria-hidden="true" />
        <i className="pu-etoiles" aria-hidden="true" />
        <Pixel a={a} className="pu-grand-ic" />
        <Pulpy className="pu-image-pulpy" />
        {/* ajouté au panier : un feu d'artifice en pixels éclate dans l'écran */}
        {ajoute ? <FeuArtifice key={ajoute} couleurs={[a.c, a.c2, "#f4f5f9"]} /> : null}
      </div>
      <div className="pu-titre">
        <span className="pu-mini">
          <Pixel a={a} />
        </span>
        <h2>{t(a.nom)}</h2>
      </div>
      <p className="pu-desc">{t(a.detail)}</p>
      {a.duree ? (
        <>
          <p className="pu-lab">{t("Durée")}</p>
          <div className="pu-durees" role="radiogroup" aria-label={t("Durée")}>
            {DUREES.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={m === min} className={m === min ? "on" : ""} onClick={() => setMin(m)}>
                {m} min
              </button>
            ))}
          </div>
        </>
      ) : null}
      {a.formules && F ? (
        <>
          <p className="pu-lab">{t("Formule")}</p>
          <div className="pu-durees pu-formules" role="radiogroup" aria-label={t("Formule")}>
            {a.formules.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={f.id === fid}
                className={f.id === fid ? "on" : ""}
                onClick={() => (setFid(f.id), setN(f.pas[0]!))}
              >
                {t(f.nom)}
              </button>
            ))}
          </div>
          <p className="pu-lab">{t(F.unite === "réponses" ? "Réponses" : "Durée")}</p>
          <div className="pu-durees" role="radiogroup" aria-label={t(F.unite === "réponses" ? "Réponses" : "Durée")}>
            {F.pas.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={m === n} className={m === n ? "on" : ""} onClick={() => setN(m)}>
                {m} {F.unite === "réponses" ? t("rép.") : F.unite}
              </button>
            ))}
          </div>
        </>
      ) : null}
      <dl className="pu-infos">
        <div>
          <dt>{t("Prix")}</dt>
          <dd key={prix} className="pu-prix">
            {prix}
          </dd>
        </div>
        <div>
          <dt>{t("Paiement")}</dt>
          <dd>{t("Virement, en une fois ou jusqu’à 24 mois")}</dd>
        </div>
        <div>
          <dt>{t("Réponse")}</dt>
          <dd>{t("Sous 12 h, par e-mail")}</dd>
        </div>
        <div className="pu-dispo-info">
          <dt>{t("Disponibilité")}</dt>
          <dd>{t("Envoyez votre e-mail et vous saurez")}</dd>
        </div>
        {noelEnCours() ? (
          <div className="pu-noel-info">
            <dt>{t("Noël")}</dt>
            <dd>{t("−10 % dès 100 € d’achat, devis compris")}</dd>
          </div>
        ) : null}
      </dl>
      <div className="pu-actions">
        <button type="button" className="pu-bt pu-bt-carre" onClick={partager} aria-label={t("Partager")} title={t("Partager")}>
          {partage ? (
            <Icone nom="check" />
          ) : (
            <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
              <path d={chemin(PARTAGE)} fill="currentColor" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className={`pu-bt${ajoute ? " fait" : ""}`}
          onClick={() => {
            ajouter(ligne());
            setAjoute((k) => k + 1);
          }}
        >
          {ajoute ? `✓ ${t("Ajouté")}` : t("Ajouter au panier")}
        </button>
        <button type="button" className="pu-bt plein" onClick={() => commander(ligne())}>
          {t("Commander")} <em>{prix}</em>
        </button>
      </div>
    </div>
  );
}

/** L'adresse e-mail, masquée (des A) tant que les conditions ne sont pas acceptées ; ensuite chaque lettre défile
 *  dans l'alphabet (a, b, c… z, 0… 9) jusqu'à la bonne, l'une après l'autre. */
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
// la casse est gardée : une majuscule devient « A », tout le reste (minuscule, chiffre) « a »
const cacheCar = (c: string) => (c !== c.toLowerCase() ? "A" : "a");
const masque = (s: string) => s.replace(/[^@.]/g, cacheCar);
function EmailDefile({ revele }: { revele: boolean }) {
  const [texte, setTexte] = useState(masque(EMAIL_BOUTIQUE));
  const [fini, setFini] = useState(false);
  useEffect(() => {
    setFini(false);
    if (!revele) {
      setTexte(masque(EMAIL_BOUTIQUE));
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTexte(EMAIL_BOUTIQUE);
      setFini(true);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const pas = (t: number) => {
      const e = (t - t0) / 26;
      let reste = false;
      const s = [...EMAIL_BOUTIQUE]
        .map((c, i) => {
          if (c === "@" || c === ".") return c;
          const k = Math.floor(e - i * 1.6);
          const maj = c !== c.toLowerCase();
          const cible = ALPHABET.indexOf(c.toLowerCase());
          if (k < 0) {
            reste = true;
            return cacheCar(c);
          }
          if (k >= cible) return c;
          reste = true;
          return maj ? ALPHABET[k]!.toUpperCase() : ALPHABET[k]!;
        })
        .join("");
      setTexte(s);
      if (reste) raf = requestAnimationFrame(pas);
      else setFini(true);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [revele]);
  return fini ? (
    <a className="pu-email" href={`mailto:${EMAIL_BOUTIQUE}`}>
      {texte}
    </a>
  ) : (
    <span className={`pu-email${revele ? " defile" : " cache"}`} aria-label={revele ? EMAIL_BOUTIQUE : undefined}>
      {texte}
    </span>
  );
}

/** Des barres de code-barres, toujours les mêmes pour un même numéro de ticket. */
function CodeBarres({ graine }: { graine: number }) {
  let x = graine || 7;
  const barres: [number, number][] = [];
  let pos = 0;
  while (pos < 96) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const l = 1 + (x % 3);
    barres.push([pos, l]);
    pos += l + 1 + ((x >> 4) % 2);
  }
  return (
    <svg className="pu-barres" viewBox="0 0 96 18" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      {barres.map(([p, l]) => (
        <rect key={p} x={p} y={0} width={l} height={18} />
      ))}
    </svg>
  );
}

/** Un texte tapé caractère par caractère, comme sur un terminal. */
function TapeTexte({ texte, debut = 0, pas = 0.022 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <span className="pu-tape" aria-label={texte}>
      {[...texte].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ "--t": `${(debut + i * pas).toFixed(3)}s` } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}

/** La signature du ticket : celle de Franck, telle qu'il l'a dessinée (à l'encre noire). Elle s'écrit de gauche à droite. */
function Signature() {
  return <img className="pu-signature" src="/media/signature.png" alt="Signature" width={781} height={284} draggable={false} />;
}

function Commande({ panier, retirer, vider, fermer, part }: { panier: Ligne[]; retirer: (k: number) => void; vider: () => void; fermer: () => void; part?: boolean }) {
  const t = useTraduire();
  const [nom, setNom] = useState("");
  const [demande, setDemande] = useState("");
  const [fois, setFois] = useState(1);
  const [accord, setAccord] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  // la fin de la commande : « form » (on remplit), « detache » (le reste s'évapore, le ticket se détache de la
  // Sharko Bank), « pret » (l'écran qui dit d'envoyer l'e-mail)
  const [etape, setEtape] = useState<"form" | "detache" | "pret">("form");
  const panneau = useRef<HTMLDivElement>(null);
  const [ticket] = useState(() => ({ n: 1000 + Math.floor(Math.random() * 9000), date: new Date() }));
  // le code de suivi, donné par le serveur quand le ticket se détache (sans réseau : pas de suivi, la commande part quand même)
  const [suivi, setSuivi] = useState("");
  const [motSuivi, setMotSuivi] = useState("");
  const prixConnus = panier.map(prixLigne);
  const base = prixConnus.reduce<number>((s, p) => s + (p ?? 0), 0);
  const devis = prixConnus.some((p) => p === null);
  const frais = fraisDe(fois);
  // Noël : −10 % dès 100 € (les devis aussi profitent de la remise)
  const [noel] = useState(() => noelEnCours());
  const remise = noel && base >= NOEL.seuil ? base * NOEL.remise : 0;
  const net = base - remise;
  const total = fois > 1 ? net * MAJORATION + frais : net;
  const echeance = total / fois;
  const pret = panier.length > 0 && nom.trim() && demande.trim() && accord;
  const date = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(ticket.date);
  const lienMail = () => {
    // la commande s'écrit en français : c'est la langue dans laquelle Franck la lit
    // l'e-mail lui-même dit juste « Commande » : c'est le bon de commande joint (PDF) qui précise tout
    const court = [
      "Bonjour,",
      "",
      `Voici ma commande : le bon de commande n° ${ticket.n} est joint à cet e-mail (PDF).`,
      ...(suivi ? [`Suivi de commande : ${suivi}`] : []),
      "",
      `Nom : ${nom.trim()}`,
      `Total : ${euros(total)}${devis ? " + sur devis" : ""}${fois > 1 ? `, en ${fois} mensualités` : ""}`,
    ].join("\n");
    return `mailto:${EMAIL_BOUTIQUE}?subject=${encodeURIComponent("Commande")}&body=${encodeURIComponent(court)}`;
  };
  /** Le bon de commande : le style du site sur fond blanc, en PDF, à joindre à l'e-mail. */
  const [bonEtat, setBonEtat] = useState<"" | "fait" | "erreur">("");
  const fabriquerBon = async () => {
    const b: Bon = {
      numero: ticket.n,
      date,
      suivi: suivi || undefined,
      mdp: motSuivi || undefined,
      nom: nom.trim(),
      demande: demande.trim(),
      lignes: panier.map((l) => {
        const a = article(l.id);
        const p = prixLigne(l);
        return { nom: a.nom, detail: choixLigne(l).replace(/^ · /, "") || a.pay, prix: p === null ? a.prix : euros(p), grille: GRANDS[a.ic] ?? PX[a.ic], c: a.c, c2: a.c2 };
      }),
      sousTotal: `${euros(base)}${devis ? " + devis" : ""}`,
      remise: remise ? `−${euros(remise)}` : undefined,
      noteNoel: !remise && noel && devis ? "Noël : −10 % si le total, devis compris, atteint 100 €" : undefined,
      majoration: fois > 1 ? `${euros(net * (MAJORATION - 1))} + ${euros(frais)}` : undefined,
      total: `${euros(total)}${devis ? " + devis" : ""}`,
      mensualites: fois > 1 ? `${fois} mensualités de ${euros(echeance)}, une par mois` : undefined,
      paiement: fois > 1 ? `Virement, ${fois} mensualités` : "Virement, en une fois",
      conditions: LOIS,
      email: EMAIL_BOUTIQUE,
    };
    try {
      const f = await bonDeCommande(b);
      // sur téléphone : la feuille de partage (Mail joint le fichier) ; sinon, le fichier se télécharge
      if (navigator.canShare?.({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: "Commande" });
          setBonEtat("fait");
          alerteEas(t("Bon de commande enregistré"), `N° ${b.numero}`, "PLP-CMD");
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(f);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = f.name;
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setBonEtat("fait");
      alerteEas(t("Bon de commande enregistré"), `N° ${b.numero}`, "PLP-CMD");
    } catch {
      setBonEtat("erreur");
    }
  };
  /** « Commander » : tout ce qui n'est pas le ticket s'évapore, le ticket se détache, puis l'écran d'envoi. */
  const commander = () => {
    if (!pret || etape !== "form") return;
    panneau.current?.scrollTo({ top: 0 });
    setEtape("detache");
    // la commande reçoit son code de suivi (les noms des articles en français : c'est ce que Franck lit)
    fetch("/api/commandes", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ numero: ticket.n, appareil: appareil(), total: `${euros(total)}${devis ? " + devis" : ""}${fois > 1 ? ` · ${fois} mois` : ""}`, articles: panier.map((l) => article(l.id).nom) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { code?: string; mdp?: string } | null) => {
        if (!d?.code || !FORMAT_CODE.test(d.code)) return;
        setSuivi(d.code);
        if (d.mdp && FORMAT_MDP.test(d.mdp)) setMotSuivi(d.mdp);
        ajouterSuivi(d.code, 0, d.mdp);
      })
      .catch(() => undefined);
    window.setTimeout(() => setEtape("pret"), 1500);
  };
  return (
    <div ref={panneau} className={`pu-panneau pu-commande pu-etape-${etape}${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t("Commande")}>
      <Barre fermer={fermer} nb={panier.length} />
      {etape === "pret" ? null : (
        <div className="pu-imprimante" aria-hidden="true">
          <span>SHARKO BANK</span>
          <i />
        </div>
      )}
      <div className="pu-tk-sortie">
      <div className={`pu-ticket${envoye ? " envoye" : ""}`}>
        <div className="pu-tk-tete">
          <Pulpy />
          <b>PULPYS SHOP</b>
          <small>★ {t("Ticket de caisse")} ★</small>
          <small>
            N° {ticket.n} · {date}
          </small>
          {suivi ? <small className="pu-tk-suivi">{t("Suivi")} · {suivi}</small> : null}
          {motSuivi ? <small className="pu-tk-suivi">{t("Mot de passe")} · {motSuivi}</small> : null}
        </div>
        <hr />
        {panier.length === 0 ? <p className="pu-tk-vide">{t("Votre panier est vide.")}</p> : null}
        <ul className="pu-tk-lignes">
          {panier.map((l, k) => {
            const a = article(l.id);
            const p = prixLigne(l);
            return (
              <li key={k} style={{ "--k": k } as CSSProperties}>
                <Pixel a={a} />
                <span>
                  {t(a.nom)}
                  {choixLigne(l, t)}
                </span>
                <b>{p === null ? t(a.prix) : euros(p)}</b>
                {etape !== "form" ? null : (
                  <button type="button" aria-label={t("Retirer")} onClick={() => retirer(k)}>
                    ×
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <hr />
        <div className="pu-tk-ligne">
          <span>{t("Sous-total")}</span>
          <b>
            {euros(base)}
            {devis ? ` + ${t("devis")}` : ""}
          </b>
        </div>
        {remise ? (
          <div className="pu-tk-ligne pu-tk-noel">
            <span>{t("Noël −10 %")}</span>
            <b key={remise}>−{euros(remise)}</b>
          </div>
        ) : null}
        {noel && devis ? <p className="pu-tk-note">{t("Les devis profitent aussi de −10 % si le total atteint 100 €.")}</p> : null}
        {noel && !remise && !devis && base > 0 ? (
          <p className="pu-tk-note">
            {t("Plus que")} {euros(NOEL.seuil - base)} {t("pour −10 % (Noël)")}
          </p>
        ) : null}
        {fois > 1 ? (
          <div className="pu-tk-ligne pu-tk-petit">
            <span>
              {t("Majoration")} ×1,2 + {t("frais")}
            </span>
            <b>
              {euros(net * (MAJORATION - 1))} + {euros(frais)}
            </b>
          </div>
        ) : null}
        <div className="pu-tk-ligne pu-tk-total">
          <span>{t("Total")}</span>
          <b key={`${total}-${fois}`}>
            {euros(total)}
            {devis ? ` + ${t("devis")}` : ""}
          </b>
        </div>
        {fois > 1 ? (
          <div className="pu-tk-ligne pu-tk-petit">
            <span>
              {fois} {t("mensualités de")}
            </span>
            <b>{euros(echeance)}</b>
          </div>
        ) : null}
        <hr />
        <CodeBarres graine={ticket.n} />
        <p className="pu-tk-merci">*** {t("Merci de votre visite")} ***</p>
        <Signature />
        {accord ? <span className={`pu-tampon${envoye ? " envoye" : ""}`}>{envoye ? t("Envoyé") : t("Approuvé")}</span> : null}
      </div>
      </div>
      {etape === "pret" ? null : (
        <div className="pu-form pu-evapore">
          <p className="pu-lab">{t("Paiement")}</p>
          <div className="pu-durees pu-fois" role="radiogroup" aria-label={t("Paiement")}>
            {[1, 3, 6, 12, 24].map((f) => (
              <button key={f} type="button" role="radio" aria-checked={f === fois} className={f === fois ? "on" : ""} onClick={() => setFois(f)}>
                {f === 1 ? "×1" : `${f} ${t("mois")}`}
              </button>
            ))}
          </div>
          {/* au mois près, de 1 à 24 */}
          <div className="pu-mois">
            <button type="button" className="pu-carre" aria-label={t("Un mois de moins")} disabled={fois <= 1} onClick={() => setFois((f) => Math.max(1, f - 1))}>
              −
            </button>
            <output aria-live="polite">{fois === 1 ? t("En une fois") : `${fois} ${t("mensualités")}`}</output>
            <button type="button" className="pu-carre" aria-label={t("Un mois de plus")} disabled={fois >= FOIS_MAX} onClick={() => setFois((f) => Math.min(FOIS_MAX, f + 1))}>
              +
            </button>
          </div>
          <p className="pu-aide">{fois > 1 ? `${fois} ${t("mensualités, une par mois")} : ${t("prix")} ×1,2 + ${frais} € ${t("de frais")}, ${t("soit")} ${euros(echeance)} ${t("par mois")}.` : t("En une fois, sans frais.")}</p>
          <label>
            {t("Nom")}
            <input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" />
          </label>
          <label>
            {t("Votre demande")}
            <textarea value={demande} onChange={(e) => setDemande(e.target.value)} rows={5} placeholder={t("Ce que vous voulez, le ton, la date…")} />
          </label>
          <p className="pu-lab">{t("Conditions")}</p>
          <Conditions />
          <label className="pu-coche">
            <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
            <span>{t("J’ai lu et j’accepte les conditions. Je demande que le travail commence dès réception de mon paiement et je renonce à mon droit de rétractation.")}</span>
          </label>
          <div className="pu-note">
            <span>{t("Contact")}</span>
            <EmailDefile revele={accord} />
            <p>{t("Votre application e-mail s’ouvre avec la commande déjà écrite. Réponse sous 12 h avec les coordonnées du virement. Pas de réponse ? Renvoyez votre e-mail.")}</p>
          </div>
        </div>
      )}
      {etape === "pret" ? (
        <div className="pu-actions pu-final" role="status">
          <p className="pu-final-txt">
            <span className="pu-final-tete">{envoye ? "> MAIL.EXE · OK" : "> SHARKO BANK · COMMANDE"}</span>
            <TapeTexte key={envoye ? "e" : "p"} texte={envoye ? t("E-mail ouvert. Joignez le bon de commande et envoyez : réponse sous 12 h avec les coordonnées du virement.") : t("1. Enregistrez le bon de commande (PDF). 2. Envoyez l’e-mail « Commande » avec le bon en pièce jointe.")} />
          </p>
          {suivi ? (
            <p className="pu-final-suivi">
              <span>{t("Code de suivi")}</span>
              <b>{suivi}</b>
              <small>{t("Pulpys Shop › Suivi : chaque étape de votre commande s’affiche ici.")}</small>
            </p>
          ) : null}
          <div className="pu-final-bts">
            <button type="button" className={`pu-bt${bonEtat === "fait" ? "" : " plein"}`} onClick={fabriquerBon}>
              {bonEtat === "fait" ? t("Bon enregistré ✓") : bonEtat === "erreur" ? t("Réessayer le bon") : t("1. Bon de commande")}
            </button>
            <a className={`pu-bt${bonEtat === "fait" ? " plein" : ""}`} href={lienMail()} onClick={() => setEnvoye(true)}>
              {envoye ? t("Rouvrir l’e-mail") : t("2. Envoyer l’e-mail")}
            </a>
            {envoye ? (
              <button
                type="button"
                className="pu-bt"
                onClick={() => {
                  vider();
                  fermer();
                }}
              >
                {t("Vider le panier")}
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="pu-actions pu-evapore">
          <button type="button" className="pu-bt plein" disabled={!pret} onClick={commander}>
            {t("Commander")}
          </button>
        </div>
      )}
    </div>
  );
}
