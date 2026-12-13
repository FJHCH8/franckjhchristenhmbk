"use client";

/**
 * La page Boutique : le Pulpys Store, comme une application de commande (l'accueil est dans Livraison.tsx).
 *  - la fiche d'un article : une feuille qui monte du bas, avec le prix qui suit les choix (durée, formule),
 *    la quantité et « Ajouter » ;
 *  - la commande : un ticket de caisse rétro. Le visiteur y choisit le paiement (en 1 à 24 fois), écrit son nom et
 *    sa demande, accepte les conditions : l'adresse e-mail, masquée jusque-là, se révèle lettre par lettre. La commande
 *    part par e-mail ; la réponse arrive sous 12 h avec les coordonnées du virement.
 * Le panier reste dans le navigateur du visiteur (localStorage), le temps qu'il commande.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { alerteEas } from "./AlerteEas";
import { bonDeCommande, type Bon } from "./BonCommande";
import { Livraison, numeroArticle } from "./Livraison";
import { policeBoutique, Vignette } from "./Vignette";
import { useTraduire } from "@/components/Locale";
import { ajouterSuivi, demanderSuivis, DERNIERE, ecrireSuivis, ETAPES, ETAPES_AIDE, FORMAT_CODE, FORMAT_MDP, lireSuivis, normaliserCode, normaliserMdp, saisieEnPaquets, type SuiviPublic } from "@/lib/commandes";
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
/** Dans l'écran, une tête de lion (d'après le lionceau en pixels de Franck), à moitié présente : elle dépasse du bas
 *  de l'écran et monte et redescend d'une ligne. Dessinée à moitié puis retournée en miroir.
 *  k contour, M crinière, m h pelage, P oreilles, f face, c museau, e y yeux, p nez, w moustaches. */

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

/** Les panneaux et le panier flottant passent au-dessus des bords flous du site : ils sont posés à la racine .c34. */
function Dessus({ children }: { children: ReactNode }) {
  const [ou, setOu] = useState<Element | null>(null);
  useEffect(() => setOu(document.querySelector(".c34")), []);
  return ou ? createPortal(children, ou) : null;
}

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
  useEffect(() => {
    setPanierBrut(lirePanier());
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
      // un lien vers un article (/pulpys#audio) suivi depuis la boutique même : sa fiche monte
      else if (ARTICLES.some((a) => a.id === h)) setFiche(h);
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
  // ce que la barre verte affiche : le total chiffré, et s'il y a aussi des articles sur devis
  const prix = panier.map(prixLigne);
  const somme = prix.reduce<number>((s, p) => s + (p ?? 0), 0);
  const devis = prix.some((p) => p === null);
  const noel = noelEnCours() && somme > 0 && somme < NOEL.seuil ? euros(NOEL.seuil - somme) : null;
  const quantites: Record<string, number> = {};
  for (const l of panier) quantites[l.id] = (quantites[l.id] ?? 0) + 1;
  const ajouter = (lignes: Ligne[]) => {
    if (!lignes.length) return;
    setPanier((p) => [...p, ...lignes]);
    alerteEas(t("Ajouté au panier"), lignes.length > 1 ? `${lignes.length} × ${t(article(lignes[0]!.id).nom)}` : t(article(lignes[0]!.id).nom), "PLP-PAN");
  };
  return (
    <section className="c-page pulpys pu-livraison">
      <Livraison
        articles={ARTICLES}
        quantites={quantites}
        nb={nb}
        total={somme || !devis ? euros(somme) : t("Sur devis")}
        devis={devis && somme > 0}
        noel={noel}
        ouvrir={(id) => ouvrirFiche(id)}
        ajouter={(id) => ajouter([{ id }])}
        voirSuivi={() => setSuiviOuvert(true)}
        voirAvis={() => setAvisOuvert(true)}
        voirPanier={() => setCommande(true)}
        ouvert={!!(fiche || commande || avisOuvert || suiviOuvert)}
        conditions={<Conditions />}
      />
      <Dessus>
        {fiche ? (
          <Fiche
            key={fiche}
            a={article(fiche)}
            part={part === "fiche"}
            fermer={() => partir("fiche", () => ouvrirFiche(null))}
            fermerSec={() => ouvrirFiche(null)}
            ajouter={(l) => {
              ajouter(l);
              partir("fiche", () => ouvrirFiche(null));
            }}
          />
        ) : null}
        {avisOuvert ? <AvisClients part={part === "avis"} fermer={() => partir("avis", () => setAvisOuvert(false))} /> : null}
        {suiviOuvert ? <SuiviCommandes part={part === "suivi"} fermer={() => partir("suivi", () => setSuiviOuvert(false))} /> : null}
        {commande ? <Commande panier={panier} retirer={(k) => setPanier((p) => p.filter((_, j) => j !== k))} ajouterUn={(l) => setPanier((p) => [...p, { ...l }])} vider={() => setPanier(() => [])} part={part === "commande"} fermer={() => partir("commande", () => setCommande(false))} /> : null}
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

/** l'étoile des notes : arrondie, pleine (le CSS l'arrondit encore d'un trait de la même couleur) */
const ETOILE_LISSE = "M12 2.8l2.78 5.64 6.22.9-4.5 4.39 1.06 6.2L12 17.0l-5.56 2.93 1.06-6.2L3 9.34l6.22-.9z";

function Etoiles({ n, taille = 14 }: { n: number; taille?: number }) {
  return (
    <span className="pu-etoiles-note" aria-label={`${n}/5`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <svg key={k} viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true" className={k <= n ? "on" : ""}>
          <path d={ETOILE_LISSE} />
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
  /** le pot de miel (champ invisible) et l'heure d'ouverture du formulaire : un robot remplit tout, tout de suite */
  const [miel, setMiel] = useState("");
  const debut = useRef(0);
  useEffect(() => {
    debut.current = Date.now();
  }, []);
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
      const r = await fetch("/api/avis", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ nom, note, texte, appareil: appareil(), site: miel, duree: Date.now() - debut.current }) });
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
    <div data-sans-lueur="" className={`pu-panneau ${policeBoutique.variable} pu-avis${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t("Avis clients")}>
      <Barre fermer={fermer} />
      <div className="pu-avis-titre">
        <p className="ps-sur" style={{ "--n": 12 } as CSSProperties}>
          <b>07</b>
          <span>Pulpys Store</span>
        </p>
        <h2 className="ps-tape" style={{ "--n": [...t("Avis clients")].length } as CSSProperties}>
          {t("Avis clients")}
        </h2>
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
              <svg viewBox="0 0 24 24" width={28} height={28} aria-hidden="true">
                <path d={ETOILE_LISSE} />
              </svg>
            </button>
          ))}
        </div>
        <label className="pu-miel" aria-hidden="true">
          Site web
          <input value={miel} onChange={(e) => setMiel(e.target.value)} name="pu-champ-7" tabIndex={-1} autoComplete="off" data-1p-ignore="" data-lpignore="true" />
        </label>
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
                    {i === c.etape && !c.annulee ? <small>{t(ETAPES_AIDE[i] ?? "").replace(/ ([!?:;»])/g, "\u00a0$1")}</small> : null}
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
    <div data-sans-lueur="" className={`pu-panneau ${policeBoutique.variable} pu-suivi${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t("Suivi de commande")}>
      <Barre fermer={fermer} />
      <div className="pu-avis-titre">
        <p className="ps-sur" style={{ "--n": 12 } as CSSProperties}>
          <b>08</b>
          <span>Pulpys Store</span>
        </p>
        <h2 className="ps-tape" style={{ "--n": [...t("Suivi de commande")].length } as CSSProperties}>
          {t("Suivi de commande")}
        </h2>
        <p>{t("Le code et le mot de passe sont sur votre ticket et sur le bon de commande.")}</p>
      </div>
      <form className="pu-form pu-suivi-form" onSubmit={suivre}>
        <label>
          {t("Code de suivi")}
          <input value={saisie} onChange={(e) => setSaisie(saisieEnPaquets(e.target.value, [4, 4, 4]))} placeholder="4821-5739-2046" maxLength={16} autoCapitalize="characters" autoComplete="off" spellCheck={false} inputMode="numeric" />
        </label>
        <label>
          {t("Mot de passe")}
          <input value={mdp} onChange={(e) => setMdp(saisieEnPaquets(e.target.value, [4, 4, 5]))} placeholder="7305-1948-26371" maxLength={17} autoCapitalize="characters" autoComplete="off" spellCheck={false} inputMode="numeric" type="text" />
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

function Barre({ fermer }: { fermer: () => void }) {
  const t = useTraduire();
  return (
    <div className="pu-barre">
      <button type="button" className="pu-carre" onClick={fermer} aria-label={t("Retour")}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5.5 8.5 12l6.5 6.5" />
        </svg>
      </button>
    </div>
  );
}

/** La fiche d'un article : une feuille qui monte du bas de l'écran, par-dessus la boutique assombrie.
 *  La vignette, le nom, le prix qui suit les choix, la description, les choix (durée, formule), les infos utiles ;
 *  en bas, la quantité et « Ajouter ». On la ferme par la croix, le fond, Échap, ou en la tirant vers le bas :
 *  elle redescend par le chemin qu'elle a pris pour monter. */
// la fiche : la hauteur de sa marge du haut, l'icône rangée dedans, et l'écart entre les deux
const FICHE_MARGE = 56;
const FICHE_ICONE = 30;
const FICHE_HAUT = (FICHE_MARGE - FICHE_ICONE) / 2;

function Fiche({ a, part, formule, fermer, fermerSec, ajouter }: { a: Article; part?: boolean; formule?: string; fermer: () => void; fermerSec: () => void; ajouter: (l: Ligne[]) => void }) {
  const t = useTraduire();
  const [min, setMin] = useState(10);
  const [fid, setFid] = useState((a.formules?.find((x) => x.id === formule) ?? a.formules?.[0])?.id ?? "");
  const F = a.formules?.find((x) => x.id === fid);
  const [n, setN] = useState(F?.pas[0] ?? 0);
  const [q, setQ] = useState(1);
  const [fait, setFait] = useState(false);
  const [partage, setPartage] = useState(false);
  const [rejoue, setRejoue] = useState(0);
  const ligne = (): Ligne => (a.duree ? { id: a.id, min } : F ? { id: a.id, f: F.id, n } : { id: a.id });
  const unite = prixLigne(ligne());
  const prix = unite === null ? t(a.prix) : euros(unite);
  const prixTotal = unite === null ? t(a.prix) : euros(unite * q);
  const partager = async () => {
    const url = `${window.location.origin}/pulpys#${a.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `${t(a.nom)} · Pulpys Store`, text: t(a.detail), url });
      else {
        await navigator.clipboard.writeText(url);
        setPartage(true);
        window.setTimeout(() => setPartage(false), 1800);
      }
    } catch {}
  };
  // tirer la feuille vers le bas pour la fermer (depuis la vignette)
  const feuille = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState(false);
  const tire = useRef<{ y: number; dy: number; t: number } | null>(null);
  const appui = (e: ReactPointerEvent) => {
    if (!pose || e.button) return;
    tire.current = { y: e.clientY, dy: 0, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const glisse = (e: ReactPointerEvent) => {
    const d = tire.current, f = feuille.current;
    if (!d || !f) return;
    d.dy = Math.max(0, e.clientY - d.y);
    f.style.transform = `translate3d(0,${d.dy}px,0)`;
  };
  const lache = () => {
    const d = tire.current, f = feuille.current;
    tire.current = null;
    if (!d || !f) return;
    const vite = d.dy / Math.max(1, performance.now() - d.t) > 0.6;
    if (d.dy > f.offsetHeight * 0.28 || (vite && d.dy > 40)) {
      // elle finit de descendre depuis là où le doigt l'a laissée, le fond s'éteint en même temps
      f.parentElement?.classList.add("part");
      const anim = f.animate([{ transform: `translate3d(0,${d.dy}px,0)` }, { transform: "translate3d(0,100%,0)" }], { duration: 260, easing: "cubic-bezier(.4, 0, 1, 1)", fill: "forwards" });
      anim.onfinish = fermerSec;
    } else {
      f.animate([{ transform: `translate3d(0,${d.dy}px,0)` }, { transform: "translate3d(0,0,0)" }], { duration: 280, easing: "cubic-bezier(.22, 1, .36, 1)" });
      f.style.transform = "";
    }
  };
  // l'icône qui se range : collée en haut du défilement, elle rapetisse au rythme du texte qui monte
  // (son bas suit le contenu), jusqu'à tenir dans la marge entre les deux boutons
  const defile = useRef<HTMLDivElement>(null);
  const colle = useRef<HTMLDivElement>(null);
  const image = useRef(0);
  const range = useCallback(() => {
    image.current = 0;
    const d = defile.current, c = colle.current, f = feuille.current;
    if (!d || !c || !f) return;
    const h0 = c.offsetHeight;
    if (!h0) return;
    const debut = Math.max(0, parseFloat(getComputedStyle(c).marginTop) - FICHE_HAUT);
    const course = Math.max(1, h0 - FICHE_ICONE);
    const p = Math.min(1, Math.max(0, (d.scrollTop - debut) / course));
    c.style.transform = p ? `scale(${1 - (p * course) / h0})` : "";
    f.style.setProperty("--p", p.toFixed(3));
    f.toggleAttribute("data-range", p >= 1);
  }, []);
  const suit = () => {
    if (!image.current) image.current = requestAnimationFrame(range);
  };
  useEffect(() => {
    range();
    window.addEventListener("resize", range);
    return () => {
      window.removeEventListener("resize", range);
      cancelAnimationFrame(image.current);
    };
  }, [range]);
  const radio = (cle: string, on: boolean, nom: string, val: string, choisir: () => void) => (
    <button key={cle} type="button" role="radio" aria-checked={on} className={`ps-choix${on ? " on" : ""}`} onClick={choisir}>
      <i aria-hidden="true" />
      <span>{nom}</span>
      <em>{val}</em>
    </button>
  );
  const groupe = (titre: string, oblig: boolean, enfants: ReactNode) => (
    <div className="ps-groupe" role="radiogroup" aria-label={titre}>
      <h3 className="ps-sur ps-sur-petit">
        <i aria-hidden="true" />
        <span>{titre}</span>
        {oblig ? <em className="ps-oblig">{t("Obligatoire")}</em> : null}
      </h3>
      {enfants}
    </div>
  );
  const unit = (f: Formule) => (f.unite === "réponses" ? t("rép.") : f.unite);
  return (
    <div data-sans-lueur="" className={`ps-fiche ${policeBoutique.variable}${part ? " part" : ""}`}>
      <div className="ps-f-fond" onClick={fermer} aria-hidden="true" />
      <div ref={feuille} className={`ps-feuille${pose ? " pose" : ""}`} role="dialog" aria-modal="true" aria-label={t(a.nom)} onAnimationEnd={(e) => e.target === e.currentTarget && !part && setPose(true)}>
        <span className="ps-poignee" aria-hidden="true" />
        <div ref={defile} className="ps-f-defile" onScroll={suit}>
          {/* la marge du haut : du verre noir qui se pose quand on descend, sous les deux boutons */}
          <div className="ps-f-marge" aria-hidden="true" />
          {/* l'icône, sans cadre, au centre ; en descendant elle rapetisse et se range dans la marge */}
          {/* toucher l'icône la rallume : elle rejoue son générique, et une onde de lumière part d'elle */}
          <div ref={colle} className="ps-f-colle" onPointerDown={appui} onPointerMove={glisse} onPointerUp={lache} onPointerCancel={lache} onClick={() => setRejoue((v) => v + 1)}>
            <Vignette key={rejoue} id={a.id} className="ps-f-img" grand />
            {rejoue ? <i key={`o${rejoue}`} className="ps-onde" aria-hidden="true" /> : null}
          </div>
          {/* la vignette est légendée comme les figures du site */}
          <span className="ps-fig" aria-hidden="true">
            FIG. {numeroArticle(a.id)} — {t(a.nom)}
          </span>
          <div className="ps-f-corps">
            <h2 className="ps-tape" style={{ "--n": [...t(a.nom)].length } as CSSProperties}>
              {t(a.nom)}
            </h2>
            <p className="ps-f-prix" key={prix}>{prix}</p>
            <p className="ps-f-desc">{t(a.detail)}</p>
            {a.duree
              ? groupe(t("Durée"), true, DUREES.map((m) => radio(String(m), m === min, `${m} min`, euros(a.duree!(m)), () => setMin(m))))
              : null}
            {a.formules && F && a.formules.length > 1
              ? groupe(t("Formule"), true, a.formules.map((f) => radio(f.id, f.id === fid, t(f.nom), `${euros(f.prix(f.pas[0]!))} / ${f.pas[0]} ${unit(f)}`, () => (setFid(f.id), setN(f.pas[0]!)))))
              : null}
            {F
              ? groupe(t(F.unite === "réponses" ? "Réponses" : "Durée"), true, F.pas.map((m) => radio(`${F.id}-${m}`, m === n, `${m} ${unit(F)}`, euros(F.prix(m)), () => setN(m))))
              : null}
            <dl className="ps-infos">
              <div>
                <dt>{t("Paiement")}</dt>
                <dd>{t("Virement, en une fois ou jusqu’à 24 mois")}</dd>
              </div>
              <div>
                <dt>{t("Réponse")}</dt>
                <dd>{t("Sous 12 h, par e-mail")}</dd>
              </div>
              <div>
                <dt>{t("Disponibilité")}</dt>
                <dd>{t("Envoyez votre e-mail et vous saurez")}</dd>
              </div>
              {noelEnCours() ? (
                <div className="ps-infos-noel">
                  <dt>{t("Noël")}</dt>
                  <dd>{t("−10 % dès 100 € d’achat, devis compris")}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
        <button type="button" className="ps-f-bt ps-f-partage" onClick={partager} aria-label={t("Partager")} title={t("Partager")}>
          {partage ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v7.5h14V12" /></svg>
          )}
        </button>
        <button type="button" className="ps-f-bt ps-f-ferme" onClick={fermer} aria-label={t("Fermer")} title={t("Fermer")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
        </button>
        <div className="ps-f-pied">
          <div className="ps-pas" role="group" aria-label={t("Quantité")}>
            <button type="button" onClick={() => setQ((v) => Math.max(1, v - 1))} disabled={q <= 1} aria-label="−1">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
            </button>
            <b key={q} aria-live="polite">{q}</b>
            <button type="button" onClick={() => setQ((v) => Math.min(9, v + 1))} disabled={q >= 9} aria-label="+1">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg>
            </button>
          </div>
          <button
            type="button"
            className={`ps-ajoute${fait ? " fait" : ""}`}
            disabled={fait}
            onClick={() => {
              // le bouton confirme d'abord (✓ Ajouté), puis la feuille redescend et le panier reçoit l'article
              const l = Array.from({ length: q }, ligne);
              if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return ajouter(l);
              setFait(true);
              window.setTimeout(() => ajouter(l), 420);
            }}
          >
            {fait ? (
              <>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} />
                </svg>
                <span>{t("Ajouté")}</span>
              </>
            ) : (
              <>
                <span>{t("Ajouter")}</span>
                <em key={prixTotal}>{prixTotal}</em>
              </>
            )}
          </button>
        </div>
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
    <span className={`pu-email pas-surligne${revele ? " defile" : " cache"}`} aria-label={revele ? EMAIL_BOUTIQUE : undefined}>
      {texte}
    </span>
  );
}

function Commande({ panier: vivant, retirer, ajouterUn, vider, fermer, part }: { panier: Ligne[]; retirer: (k: number) => void; ajouterUn: (l: Ligne) => void; vider: () => void; fermer: () => void; part?: boolean }) {
  const t = useTraduire();
  // La commande passée, le panier se vide tout de suite (la barre redescend, les « + » reviennent) : ce qui a été
  // commandé reste ici, figé, pour le ticket, le bon de commande et l'e-mail.
  const [commandee, setCommandee] = useState<Ligne[] | null>(null);
  const panier = commandee ?? vivant;
  // la ligne qu'on retire s'efface (elle se replie), puis elle quitte le panier
  const [sort, setSort] = useState<number | null>(null);
  const enlever = (k: number) => {
    if (sort !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return retirer(k);
    setSort(k);
    window.setTimeout(() => {
      retirer(k);
      setSort(null);
    }, 320);
  };
  const [nom, setNom] = useState("");
  const [demande, setDemande] = useState("");
  const [fois, setFois] = useState(1);
  const [accord, setAccord] = useState(false);
  const [lois, setLois] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  // « form » (on remplit), « detache » (le formulaire se replie), « pret » (les deux gestes à faire)
  const [etape, setEtape] = useState<"form" | "detache" | "pret">("form");
  const defile = useRef<HTMLDivElement>(null);
  const [ticket] = useState(() => ({ n: 1000 + Math.floor(Math.random() * 9000), date: new Date() }));
  // le code de suivi, donné par le serveur à la commande (sans réseau : pas de suivi, la commande part quand même)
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
  const totalTexte = `${euros(total)}${devis ? ` + ${t("devis")}` : ""}`;
  // les lignes identiques ne font qu'une, avec leur nombre (et les places qu'elles occupent dans le panier)
  const groupes: { l: Ligne; k: number[] }[] = [];
  panier.forEach((l, k) => {
    const cle = JSON.stringify([l.id, l.min, l.f, l.n]);
    const g = groupes.find((x) => JSON.stringify([x.l.id, x.l.min, x.l.f, x.l.n]) === cle);
    if (g) g.k.push(k);
    else groupes.push({ l, k: [k] });
  });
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
  /** « Commander » : le formulaire se replie, le reçu remonte et reçoit son code de suivi, puis les deux gestes. */
  const commander = () => {
    if (!pret || etape !== "form") return;
    defile.current?.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setEtape("detache");
    setCommandee(vivant);
    vider();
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
    window.setTimeout(() => setEtape("pret"), 900);
  };
  const ligneRecu = (nomL: ReactNode, val: ReactNode, cls = "") => (
    <div className={`ps-recu-ligne${cls ? ` ${cls}` : ""}`}>
      <span>{nomL}</span>
      <b>{val}</b>
    </div>
  );
  return (
    <div data-sans-lueur="" className={`ps-fiche ps-panier ${policeBoutique.variable} ps-etape-${etape}${part ? " part" : ""}`}>
      <div className="ps-f-fond" onClick={fermer} aria-hidden="true" />
      <div className="ps-feuille" role="dialog" aria-modal="true" aria-label={t("Panier")}>
        <div className="ps-p-tete">
          <span className="ps-poignee" aria-hidden="true" />
          <h2 className="ps-sur" style={{ "--n": [...(etape === "pret" ? t("Commande") : t("Panier"))].length } as CSSProperties}>
            {panier.length && etape !== "pret" ? <b key={panier.length}>{String(panier.length).padStart(2, "0")}</b> : <i aria-hidden="true" />}
            <span>{etape === "pret" ? t("Commande") : t("Panier")}</span>
          </h2>
          <button type="button" className="ps-carre ps-ferme" onClick={fermer} aria-label={t("Fermer")} title={t("Fermer")}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
        <div ref={defile} className="ps-f-defile">
          {etape === "pret" ? (
            <div className="ps-fini" role="status">
              <svg className="ps-fini-coche" viewBox="0 0 64 64" aria-hidden="true">
                <rect x="5" y="5" width="54" height="54" pathLength={1} />
                <path d="m20 33 8 8 16-17" pathLength={1} />
              </svg>
              <p className="ps-fini-titre">N° {ticket.n}</p>
              <p className="ps-fini-txt">
                {envoye
                  ? t("E-mail ouvert. Joignez le bon de commande et envoyez : réponse sous 12 h avec les coordonnées du virement.")
                  : t("1. Enregistrez le bon de commande (PDF). 2. Envoyez l’e-mail « Commande » avec le bon en pièce jointe.")}
              </p>
              {suivi ? (
                <div className="ps-carte ps-codes">
                  <div>
                    <span>{t("Code de suivi")}</span>
                    <b>{suivi}</b>
                  </div>
                  {motSuivi ? (
                    <div>
                      <span>{t("Mot de passe")}</span>
                      <b>{motSuivi}</b>
                    </div>
                  ) : null}
                  <small>{t("Pulpys Shop › Suivi : chaque étape de votre commande s’affiche ici.")}</small>
                </div>
              ) : null}
            </div>
          ) : null}

          {etape !== "pret" ? (
            panier.length === 0 ? (
              <div className="ps-vide">
                <Vignette id="lettre" rond className="ps-vide-img" />
                <p>{t("Votre panier est vide.")}</p>
              </div>
            ) : (
              <ul className="ps-p-lignes">
                {groupes.map(({ l, k }, i) => {
                  const a = article(l.id);
                  const p = prixLigne(l);
                  return (
                    <li key={k[0]} className={sort !== null && k.length === 1 && k[0] === sort ? "sort" : undefined} style={{ "--i": i } as CSSProperties}>
                      <Vignette id={a.id} className="ps-p-img" />
                      <span className="ps-p-texte">
                        <b>{t(a.nom)}</b>
                        <small>{choixLigne(l, t).replace(/^ · /, "") || t(a.pay)}</small>
                        <em key={k.length}>{p === null ? t(a.prix) : euros(p * k.length)}</em>
                      </span>
                      {etape === "form" ? (
                        <span className="ps-pas ps-pas-petit" role="group" aria-label={t("Quantité")}>
                          <button type="button" onClick={() => (k.length > 1 ? retirer(k[k.length - 1]!) : enlever(k[0]!))} aria-label={t("Retirer")}>
                            {k.length > 1 ? (
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M6 12h12" />
                              </svg>
                            ) : (
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
                              </svg>
                            )}
                          </button>
                          <b key={k.length}>{k.length}</b>
                          <button type="button" onClick={() => ajouterUn(l)} disabled={k.length >= 9} aria-label="+1">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 6v12M6 12h12" />
                            </svg>
                          </button>
                        </span>
                      ) : (
                        <span className="ps-p-nb">×{k.length}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )
          ) : null}

          {panier.length ? (
            <div className="ps-carte ps-recu">
              <div className="ps-recu-tete">
                <span>{t("Ticket de caisse")}</span>
                <small>
                  N° {ticket.n} · {date}
                </small>
              </div>
              {ligneRecu(t("Sous-total"), `${euros(base)}${devis ? ` + ${t("devis")}` : ""}`)}
              {remise ? ligneRecu(t("Noël −10 %"), <span key={remise}>−{euros(remise)}</span>, "ps-recu-noel") : null}
              {noel && devis && !remise ? <p className="ps-recu-note">{t("Les devis profitent aussi de −10 % si le total atteint 100 €.")}</p> : null}
              {noel && !remise && !devis && base > 0 ? (
                <p className="ps-recu-note">
                  {t("Plus que")} {euros(NOEL.seuil - base)} {t("pour −10 % (Noël)")}
                </p>
              ) : null}
              {fois > 1 ? ligneRecu(`${t("Majoration")} ×1,2 + ${t("frais")}`, `${euros(net * (MAJORATION - 1))} + ${euros(frais)}`, "ps-recu-petit") : null}
              {ligneRecu(t("Total"), <span key={`${total}-${fois}`}>{totalTexte}</span>, "ps-recu-total")}
              {fois > 1 ? ligneRecu(`${fois} ${t("mensualités de")}`, euros(echeance), "ps-recu-petit") : null}
            </div>
          ) : null}

          {etape !== "pret" && panier.length ? (
            <div className="ps-p-form">
              <div className="ps-groupe ps-p-groupe">
                <h3 className="ps-sur ps-sur-petit">
                  <i aria-hidden="true" />
                  <span>{t("Paiement")}</span>
                  <em className="ps-oblig">{t("Virement")}</em>
                </h3>
                <div className="ps-segments" role="radiogroup" aria-label={t("Paiement")}>
                  {[1, 3, 6, 12, 24].map((f) => (
                    <button key={f} type="button" role="radio" aria-checked={f === fois} className={f === fois ? "on" : ""} onClick={() => setFois(f)}>
                      {f === 1 ? "×1" : t(`${f} mois`)}
                    </button>
                  ))}
                </div>
                <div className="ps-mois">
                  <span className="ps-pas ps-pas-petit">
                    <button type="button" aria-label={t("Un mois de moins")} disabled={fois <= 1} onClick={() => setFois((f) => Math.max(1, f - 1))}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 12h12" />
                      </svg>
                    </button>
                    <b key={fois}>{fois}</b>
                    <button type="button" aria-label={t("Un mois de plus")} disabled={fois >= FOIS_MAX} onClick={() => setFois((f) => Math.min(FOIS_MAX, f + 1))}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 6v12M6 12h12" />
                      </svg>
                    </button>
                  </span>
                  <output aria-live="polite">{fois === 1 ? t("En une fois") : `${fois} ${t("mensualités")}`}</output>
                </div>
                <p className="ps-p-aide">{fois > 1 ? `${fois} ${t("mensualités, une par mois")} : ${t("prix")} ×1,2 + ${frais} € ${t("de frais")}, ${t("soit")} ${euros(echeance)} ${t("par mois")}.` : t("En une fois, sans frais.")}</p>
              </div>
              <div className="ps-groupe ps-p-groupe">
                <label className="ps-champ">
                  <span>{t("Nom")}</span>
                  <input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" />
                </label>
                <label className="ps-champ">
                  <span>{t("Votre demande")}</span>
                  <textarea value={demande} onChange={(e) => setDemande(e.target.value)} rows={4} placeholder={t("Ce que vous voulez, le ton, la date…")} />
                </label>
              </div>
              <div className="ps-groupe ps-p-groupe">
                <button type="button" className={`ps-ligne ps-p-lois${lois ? " ouvert" : ""}`} onClick={() => setLois((v) => !v)} aria-expanded={lois}>
                  <span>{t("Conditions")}</span>
                  <svg className="ps-chevron" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
                <div className={`ps-lois${lois ? " ouvert" : ""}`}>
                  <div>
                    <Conditions />
                  </div>
                </div>
                <label className={`ps-coche${accord ? " on" : ""}`}>
                  <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
                  <i aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="m5.5 12.5 4 4L18.5 7.5" pathLength={1} />
                    </svg>
                  </i>
                  <span>{t("J’ai lu et j’accepte les conditions. Je demande que le travail commence dès réception de mon paiement et je renonce à mon droit de rétractation.")}</span>
                </label>
                <div className="ps-contact">
                  <span>{t("Contact")}</span>
                  <EmailDefile revele={accord} />
                  <p>{t("Votre application e-mail s’ouvre avec la commande déjà écrite. Réponse sous 12 h avec les coordonnées du virement. Pas de réponse ? Renvoyez votre e-mail.")}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
        <div className="ps-f-pied">
          {etape === "pret" ? (
            <div className="ps-p-final">
              <button type="button" className={`ps-ajoute${bonEtat === "fait" ? " ps-second" : ""}`} onClick={fabriquerBon}>
                <span>{bonEtat === "fait" ? t("Bon enregistré ✓") : bonEtat === "erreur" ? t("Réessayer le bon") : t("1. Bon de commande")}</span>
              </button>
              <a className={`ps-ajoute${bonEtat === "fait" ? "" : " ps-second"}`} href={lienMail()} onClick={() => setEnvoye(true)}>
                <span>{envoye ? t("Rouvrir l’e-mail") : t("2. Envoyer l’e-mail")}</span>
              </a>
              {envoye ? (
                <button
                  type="button"
                  className="ps-p-vider"
                  onClick={fermer}
                >
                  {t("Fermer")}
                </button>
              ) : null}
            </div>
          ) : panier.length ? (
            <button type="button" className={`ps-ajoute ps-commander${etape === "detache" ? " fait" : ""}`} disabled={!pret || etape !== "form"} onClick={commander}>
              <span>{t("Commander")}</span>
              <em key={totalTexte}>{totalTexte}</em>
            </button>
          ) : (
            <button type="button" className="ps-ajoute ps-second" onClick={fermer}>
              <span>{t("Retour")}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
