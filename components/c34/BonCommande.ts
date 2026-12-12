/**
 * Le bon de commande de Pulpys Shop, en PDF : le style du site (titres VT323, carrés numérotés, icônes en pixels,
 * code-barres, signature) mais sur fond blanc, pour être joint à l'e-mail « Commande ».
 *
 * Tout se fait dans le navigateur, sans bibliothèque : la page est dessinée sur un canvas (avec les polices déjà
 * chargées par le site), puis enveloppée dans un PDF d'une page (une image JPEG). La page s'allonge si la demande
 * est longue.
 */

import { MONOGRAMME } from "../LogoFjhc";

export type LigneBon = { nom: string; detail: string; prix: string; grille: string[]; c: string; c2: string };
export type Bon = {
  numero: number;
  date: string;
  /** le code de suivi de la commande (Pulpys Shop › Suivi) */
  suivi?: string;
  /** le mot de passe du suivi (il faut les deux pour voir la commande) */
  mdp?: string;
  nom: string;
  demande: string;
  lignes: LigneBon[];
  sousTotal: string;
  remise?: string;
  noteNoel?: string;
  majoration?: string;
  total: string;
  mensualites?: string;
  paiement: string;
  conditions: [string, string][];
  email: string;
};

const L = 1240; // largeur du dessin (A4 à 150 dpi)
const M = 96; // marge
const FIN = 2; // finesse du dessin : 2 = 300 dpi
const NOIR = "#0b0c10";
const GRIS = "#6b6f7b";
const FILET = "#d9dbe1";
const ROUGE = "#e2463b";
const BLEU = "#3d6dff";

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
  "...#rr#rr#rr#rr#........",
  "..#rd##rd#rd##rd#.......",
  "..#d#.#d#.#d#.#rd#......",
  ".#d#..#d#..#d#..#d#.....",
  ".##....#....##...##.....",
];
const PALETTE: Record<string, string> = { "#": "#1a0606", r: "#e2463b", l: "#ff9a86", d: "#a3271f", w: "#ffffff", y: "#f2c53d", k: "#0b1a3a", b: "#3d8bff", c: "#a9cdff" };

/** Sur fond blanc, une couleur presque blanche ne se verrait pas : on l'assombrit. */
function lisible(c: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return c;
  const n = parseInt(m[1]!, 16);
  const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  if (lum > 230) return "#3a3f4d";
  if (lum < 150) return c;
  // une couleur claire (jaune, vert d'eau…) : assombrie juste ce qu'il faut pour bien se lire sur le blanc
  const f = 150 / lum;
  const v = (x: number) => Math.round(x * f).toString(16).padStart(2, "0");
  return `#${v(n >> 16)}${v((n >> 8) & 255)}${v(n & 255)}`;
}

function pixels(ctx: CanvasRenderingContext2D, grille: string[], x: number, y: number, k: number, couleur: (ch: string) => string | null) {
  grille.forEach((ligne, j) =>
    [...ligne].forEach((ch, i) => {
      const f = couleur(ch);
      if (!f) return;
      ctx.fillStyle = f;
      ctx.fillRect(Math.round(x + i * k), Math.round(y + j * k), Math.ceil(k), Math.ceil(k));
    }),
  );
}

function couper(ctx: CanvasRenderingContext2D, texte: string, largeur: number) {
  const lignes: string[] = [];
  for (const para of texte.split(/\n/)) {
    let l = "";
    for (const mot of para.split(/\s+/)) {
      const essai = l ? `${l} ${mot}` : mot;
      if (ctx.measureText(essai).width > largeur && l) {
        lignes.push(l);
        l = mot;
      } else l = essai;
    }
    lignes.push(l);
  }
  return lignes;
}

function charger(src: string) {
  return new Promise<HTMLImageElement | null>((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = src;
  });
}

/** Le dessin de la page. `h` = null : on mesure seulement la hauteur nécessaire. */
function dessiner(ctx: CanvasRenderingContext2D, b: Bon, polices: { titre: string; texte: string }, signature: HTMLImageElement | null) {
  const T = (taille: number, poids = 400) => `${poids} ${taille}px ${polices.texte}`;
  const V = (taille: number) => `400 ${taille}px ${polices.titre}`;
  // ---- le bandeau du haut, comme l'écran d'un boîtier d'alerte (DASDEC, EAS) : noir, texte machine, voyant rouge
  ctx.fillStyle = NOIR;
  ctx.fillRect(0, 0, L, 52);
  ctx.fillStyle = ROUGE;
  ctx.fillRect(M, 18, 16, 16);
  ctx.font = T(16, 600);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("FRANCK J.H. CHRISTEN  ·  PULPYS SHOP  ·  COMMANDE", M + 30, 32);
  ctx.textAlign = "right";
  ctx.fillStyle = "#9dbcff";
  ctx.fillText(`BON N° ${b.numero}  ·  ${b.date}`, L - M, 32);
  ctx.textAlign = "left";
  // un fin liseré rouge et bleu sous le bandeau (le signal)
  ctx.fillStyle = ROUGE;
  ctx.fillRect(0, 52, L / 2, 4);
  ctx.fillStyle = BLEU;
  ctx.fillRect(L / 2, 52, L / 2, 4);
  let y = M + 40;

  // ---- l'en-tête : le logo de Franck (le monogramme), son nom, et la section du site : Pulpys Shop
  const kLogo = 96 / 580; // le monogramme fait 780 × 580 (de 100 à 880, de 100 à 680) : 96 px de haut
  ctx.save();
  ctx.translate(M - 100 * kLogo, y + 4 - 100 * kLogo);
  ctx.scale(kLogo, kLogo);
  ctx.strokeStyle = NOIR;
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(MONOGRAMME));
  ctx.restore();
  const xNom = M + 780 * kLogo + 34;
  ctx.textBaseline = "alphabetic";
  ctx.font = V(58);
  ctx.fillStyle = NOIR;
  ctx.fillText("Franck J.H. Christen", xNom, y + 50);
  // la section : Pulpy et « Pulpys Shop » (Shop en rouge), plus petits, sous le nom
  pixels(ctx, PULPY, xNom, y + 70, 2.4, (ch) => PALETTE[ch] ?? null);
  ctx.font = T(15, 700);
  ctx.fillStyle = GRIS;
  ctx.fillText("SECTION", xNom + 66, y + 92);
  const wSec = ctx.measureText("SECTION  ").width;
  ctx.font = V(34);
  ctx.fillStyle = NOIR;
  ctx.fillText("Pulpys", xNom + 66 + wSec, y + 96);
  const wPu = ctx.measureText("Pulpys ").width;
  ctx.fillStyle = ROUGE;
  ctx.fillText("Shop", xNom + 66 + wSec + wPu, y + 96);
  ctx.textAlign = "right";
  ctx.font = T(17, 600);
  ctx.fillStyle = GRIS;
  ctx.fillText("B O N   D E   C O M M A N D E", L - M, y + 18);
  ctx.font = V(46);
  ctx.fillStyle = NOIR;
  ctx.fillText(`N° ${b.numero}`, L - M, y + 62);
  ctx.font = T(17);
  ctx.fillStyle = GRIS;
  ctx.fillText(b.suivi ? `${b.date}  ·  SUIVI ${b.suivi}` : b.date, L - M, y + 90);
  // le mot de passe du suivi, sur sa ligne : il faut le code et lui pour suivre la commande
  if (b.suivi && b.mdp) ctx.fillText(`MOT DE PASSE ${b.mdp}`, L - M, y + 112);
  ctx.textAlign = "left";
  y += b.suivi && b.mdp ? 134 : 112;
  ctx.fillStyle = NOIR;
  ctx.fillRect(M, y, L - 2 * M, 4);
  y += 30;
  // la ligne machine (à la manière d'un en-tête d'alerte EAS) et le statut du bon
  const chiffres = b.date.replace(/\D/g, "");
  ctx.font = T(15, 600);
  ctx.fillStyle = GRIS;
  ctx.fillText(`ZCZC-PLP-CMD-${String(b.numero).padStart(6, "0")}+1200-${chiffres.slice(0, 4)}${chiffres.slice(8, 12)}-PULPYS/FR-`, M, y + 16);
  const statut = "EN ATTENTE DE VALIDATION";
  ctx.font = T(14, 700);
  const ws = ctx.measureText(statut).width + 36;
  ctx.strokeStyle = ROUGE;
  ctx.lineWidth = 2;
  ctx.strokeRect(L - M - ws + 1, y - 4, ws - 2, 28);
  ctx.fillStyle = ROUGE;
  ctx.fillRect(L - M - ws + 12, y + 6, 8, 8);
  ctx.fillText(statut, L - M - ws + 28, y + 15);
  y += 58;

  // ---- une partie : un carré numéroté, son nom, un filet (comme les en-têtes du site)
  let n = 0;
  const partie = (nom: string) => {
    n += 1;
    ctx.fillStyle = NOIR;
    ctx.fillRect(M, y, 40, 40);
    ctx.fillStyle = "#fff";
    ctx.font = T(18, 700);
    ctx.textAlign = "center";
    ctx.fillText(String(n).padStart(2, "0"), M + 20, y + 27);
    ctx.textAlign = "left";
    ctx.fillStyle = NOIR;
    ctx.font = T(16, 600);
    const lettres = nom.toUpperCase().split("").join(" ");
    ctx.fillText(lettres, M + 58, y + 26);
    const w = ctx.measureText(lettres).width;
    ctx.fillStyle = FILET;
    ctx.fillRect(M + 74 + w, y + 20, L - 2 * M - 74 - w, 2);
    y += 66;
  };
  const ligne = (gauche: string, droite: string, opts: { taille?: number; couleur?: string; police?: "v" | "t" } = {}) => {
    const taille = opts.taille ?? 22;
    ctx.font = opts.police === "v" ? V(taille) : T(taille);
    ctx.fillStyle = opts.couleur ?? NOIR;
    ctx.fillText(gauche, M, y + taille);
    ctx.textAlign = "right";
    ctx.fillText(droite, L - M, y + taille);
    ctx.textAlign = "left";
    y += taille + 18;
  };

  partie("Client");
  ligne("Nom", b.nom);
  y += 14;

  partie("Demande");
  ctx.font = T(21);
  ctx.fillStyle = NOIR;
  const texte = couper(ctx, b.demande || "—", L - 2 * M - 40);
  ctx.fillStyle = "#f4f5f9";
  ctx.fillRect(M, y - 6, L - 2 * M, texte.length * 34 + 32);
  ctx.fillStyle = BLEU;
  ctx.fillRect(M, y - 6, 4, texte.length * 34 + 32);
  ctx.fillStyle = NOIR;
  texte.forEach((l, k) => ctx.fillText(l, M + 24, y + 26 + k * 34));
  y += texte.length * 34 + 62;

  partie("Articles");
  for (const l of b.lignes) {
    // l'icône, dans un carré bordé (comme les cartes du disque)
    ctx.strokeStyle = NOIR;
    ctx.lineWidth = 2;
    ctx.strokeRect(M + 1, y + 1, 70, 70);
    const g = l.grille;
    const w = Math.max(...g.map((r) => r.length));
    const kf = 52 / Math.max(w, g.length);
    const k = kf >= 2 ? Math.floor(kf) : kf;
    const c = lisible(l.c);
    const c2 = lisible(l.c2);
    pixels(ctx, g, M + 36 - (w * k) / 2, y + 36 - (g.length * k) / 2, k, (ch) => (ch === "." || ch === " " || ch === "l" ? null : ch === "o" ? c2 : c));
    ctx.fillStyle = NOIR;
    ctx.font = T(23, 600);
    ctx.fillText(l.nom, M + 96, y + 30);
    ctx.font = T(18);
    ctx.fillStyle = GRIS;
    ctx.fillText(l.detail, M + 96, y + 58);
    ctx.font = V(36);
    ctx.fillStyle = NOIR;
    ctx.textAlign = "right";
    ctx.fillText(l.prix, L - M, y + 46);
    ctx.textAlign = "left";
    y += 90;
    ctx.fillStyle = FILET;
    ctx.fillRect(M, y - 10, L - 2 * M, 2);
  }
  y += 30;

  partie("Paiement");
  ligne("Sous-total", b.sousTotal);
  if (b.remise) ligne("Noël −10 %", b.remise, { couleur: ROUGE });
  if (b.noteNoel) ligne(b.noteNoel, "", { taille: 17, couleur: ROUGE });
  if (b.majoration) ligne("Majoration ×1,2 + frais", b.majoration, { taille: 19, couleur: GRIS });
  ligne("Mode", b.paiement, { taille: 19, couleur: GRIS });
  y += 6;
  ctx.fillStyle = NOIR;
  ctx.fillRect(M, y, L - 2 * M, 84);
  ctx.fillStyle = "#fff";
  ctx.font = V(44);
  ctx.fillText("Total", M + 26, y + 56);
  ctx.textAlign = "right";
  ctx.fillText(b.total, L - M - 26, y + 56);
  ctx.textAlign = "left";
  y += 84 + 18;
  if (b.mensualites) ligne(b.mensualites, "", { taille: 19, couleur: GRIS });
  y += 22;

  partie("Conditions");
  for (const [k, v] of b.conditions) {
    ctx.font = T(15, 700);
    ctx.fillStyle = NOIR;
    ctx.fillText(k.toUpperCase(), M, y + 15);
    y += 24;
    ctx.font = T(16);
    ctx.fillStyle = GRIS;
    for (const l of couper(ctx, v, L - 2 * M)) {
      ctx.fillText(l, M, y + 16);
      y += 24;
    }
    y += 12;
  }
  y += 20;

  // ---- le bas : le code-barres à gauche, la signature à droite, puis le contact
  let x = b.numero || 7;
  let pos = 0;
  ctx.fillStyle = NOIR;
  while (pos < 96) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const l = 1 + (x % 3);
    ctx.fillRect(M + pos * 4, y + 10, l * 4, 90);
    pos += l + 1 + ((x >> 4) % 2);
  }
  ctx.font = T(15);
  ctx.fillStyle = GRIS;
  ctx.fillText(`*** ${b.numero} · Merci de votre visite ***`, M, y + 128);
  if (signature) {
    const sw = 360;
    const sh = (sw * signature.height) / signature.width;
    ctx.drawImage(signature, L - M - sw, y - 6, sw, sh);
    ctx.font = T(15, 600);
    ctx.textAlign = "right";
    ctx.fillText("P O U R   P U L P Y S   S H O P", L - M, y + sh + 18);
    ctx.textAlign = "left";
  }
  y += 170;
  ctx.fillStyle = FILET;
  ctx.fillRect(M, y, L - 2 * M, 2);
  y += 40;
  ctx.font = T(16);
  ctx.fillStyle = GRIS;
  ctx.fillText(`${b.email} · Réponse sous 12 h · Paiement par virement`, M, y);
  // la fin du message, comme une alerte : NNNN
  ctx.font = T(16, 700);
  ctx.fillStyle = NOIR;
  ctx.textAlign = "right";
  ctx.fillText("NNNN", L - M, y);
  ctx.textAlign = "left";
  return y + M;
}

/** Le PDF d'une page, qui ne contient qu'une image JPEG de la taille de la page. */
function pdfDepuisJpeg(jpeg: Uint8Array, w: number, h: number, titre: string) {
  const enc = new TextEncoder();
  const pw = 595.28;
  const ph = +((pw * h) / w).toFixed(2);
  const parties: Uint8Array[] = [];
  const offsets: number[] = [];
  let taille = 0;
  const pousse = (p: string | Uint8Array) => {
    const b = typeof p === "string" ? enc.encode(p) : p;
    parties.push(b);
    taille += b.length;
  };
  const objet = (n: number, corps: string | (string | Uint8Array)[]) => {
    offsets[n] = taille;
    pousse(`${n} 0 obj\n`);
    for (const p of Array.isArray(corps) ? corps : [corps]) pousse(p);
    pousse("\nendobj\n");
  };
  const flux = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  const titrePdf = titre.replace(/[()\\]/g, "");
  pousse("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objet(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objet(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  objet(4, [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream"]);
  objet(5, `<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`);
  objet(6, `<< /Title (${titrePdf}) /Producer (Pulpys Shop) >>`);
  const xref = taille;
  pousse(`xref\n0 7\n0000000000 65535 f \n`);
  for (let i = 1; i <= 6; i++) pousse(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  pousse(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parties as BlobPart[], { type: "application/pdf" });
}

/** Fabrique le bon de commande (un fichier PDF prêt à joindre). */
export async function bonDeCommande(b: Bon): Promise<File> {
  await document.fonts?.ready;
  const lire = (sel: string) => {
    const e = document.querySelector(sel);
    return e ? getComputedStyle(e).fontFamily : "monospace";
  };
  const polices = { titre: lire(".pu-haut h1, .pu-titre h2"), texte: lire(".pu-desc, .pu-panneau, body") };
  const signature = await charger("/media/signature.png");
  // une première passe pour mesurer la hauteur, puis le vrai dessin
  const essai = document.createElement("canvas").getContext("2d")!;
  // au moins une page A4 ; dessinée deux fois plus fin (300 dpi) pour une impression nette
  const H = Math.max(Math.ceil(dessiner(essai, b, polices, signature)), Math.round(L * Math.SQRT2));
  const toile = document.createElement("canvas");
  toile.width = L * FIN;
  toile.height = H * FIN;
  const ctx = toile.getContext("2d")!;
  ctx.scale(FIN, FIN);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, L, H);
  dessiner(ctx, b, polices, signature);
  const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.9));
  const jpeg = new Uint8Array(await blob!.arrayBuffer());
  return new File([pdfDepuisJpeg(jpeg, L * FIN, H * FIN, `Pulpys Shop - Commande ${b.numero}`)], `Commande-Pulpys-${b.numero}.pdf`, { type: "application/pdf" });
}
