/**
 * Le bon de commande du Pulpys Store, en PDF : une pièce sérieuse et précise, sur fond blanc, à joindre à l'e-mail
 * « Commande ». En tête, le logo Pulpys (les 8 arches et le mot « pulpys ») ; puis les références de la commande
 * dans une grille, le client et le vendeur, la demande, le tableau des articles (réf., désignation, quantité, prix
 * unitaire, montant), les totaux, les conditions, le code-barres et la signature. Noir, gris et un seul rouge.
 *
 * Tout se fait dans le navigateur, sans bibliothèque : la page est dessinée sur un canvas (avec les polices déjà
 * chargées par le site), puis enveloppée dans un PDF d'une page (une image JPEG). La page s'allonge si la demande
 * est longue.
 */

import { NEON } from "./Icones";
import { ARCHES } from "./Neon";

export type LigneBon = { id: string; ref: string; nom: string; detail: string; qte: number; pu: string; prix: string };
export type Bon = {
  numero: number;
  date: string;
  /** le code de suivi de la commande (Pulpys Store › Suivi) */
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
const M = 92; // marge
const FIN = 2; // finesse du dessin : 2 = 300 dpi
const NOIR = "#0b0c10";
const GRIS = "#646873";
const GRIS2 = "#9a9ea8";
const FILET = "#dcdee3";
const FOND = "#f5f6f8";
const ROUGE = "#d8231a";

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

/** du texte espacé lettre par lettre (les petites capitales des étiquettes), aligné à gauche ou à droite */
function espace(ctx: CanvasRenderingContext2D, texte: string, x: number, y: number, e: number, droite = false) {
  const lettres = [...texte];
  const w = lettres.reduce((s, c) => s + ctx.measureText(c).width + e, -e);
  let cx = droite ? x - w : x;
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  for (const c of lettres) {
    ctx.fillText(c, cx, y);
    cx += ctx.measureText(c).width + e;
  }
  ctx.textAlign = align;
  return w;
}

/** une icône d'article, au trait (les tubes en rouge, les détails en gris), dans un carré de `t` px */
function icone(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, t: number) {
  const ic = NEON[id];
  if (!ic) return;
  const [vx, vy, vw, vh] = (ic.v ?? "0 0 48 48").split(" ").map(Number) as [number, number, number, number];
  const k = t / Math.max(vw, vh);
  ctx.save();
  ctx.translate(x + (t - vw * k) / 2 - vx * k, y + (t - vh * k) / 2 - vy * k);
  ctx.scale(k, k);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ROUGE;
  ctx.lineWidth = 2.6;
  for (const d of ic.l) ctx.stroke(new Path2D(d));
  ctx.strokeStyle = NOIR;
  ctx.lineWidth = 1.5;
  for (const d of ic.p) ctx.stroke(new Path2D(d));
  ctx.restore();
}

/** le logo Pulpys : les 8 arches emboîtées et leur sol, `h` px de haut */
function logo(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
  const k = h / 124;
  ctx.save();
  ctx.translate(x - 30 * k, y - 8 * k);
  ctx.scale(k, k);
  ctx.strokeStyle = ROUGE;
  ctx.lineCap = "round";
  ctx.lineWidth = 3.4;
  for (const d of ARCHES) ctx.stroke(new Path2D(d));
  ctx.lineWidth = 4.4;
  ctx.stroke(new Path2D("M34 130 H166"));
  ctx.restore();
  return 140 * k;
}

/** Le dessin de la page ; renvoie la hauteur utilisée. */
function dessiner(ctx: CanvasRenderingContext2D, b: Bon, polices: { marque: string; texte: string }, signature: HTMLImageElement | null) {
  const T = (taille: number, poids = 400) => `${poids} ${taille}px ${polices.texte}`;
  const P = (taille: number) => `400 ${taille}px ${polices.marque}`;
  const largeur = L - 2 * M;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // ---- le liseré rouge du haut
  ctx.fillStyle = ROUGE;
  ctx.fillRect(0, 0, L, 8);
  let y = 78;

  // ---- l'en-tête : le logo et la marque à gauche, le titre du document à droite
  const wl = logo(ctx, M, y, 112);
  const xm = M + wl + 30;
  ctx.fillStyle = NOIR;
  ctx.font = P(58);
  ctx.fillText("pulpys", xm, y + 66);
  ctx.fillStyle = ROUGE;
  ctx.font = P(15);
  espace(ctx, "STORE", xm + 4, y + 96, 9);
  ctx.fillStyle = GRIS;
  ctx.font = T(15);
  ctx.fillText("Franck J.H. Christen", xm + 4, y + 120);

  ctx.fillStyle = GRIS;
  ctx.font = T(14, 600);
  espace(ctx, "BON DE COMMANDE", L - M, y + 14, 4, true);
  ctx.fillStyle = NOIR;
  // Michroma n'a ni « ° » ni « € » : le chiffre dans la marque, les signes dans le texte
  ctx.textAlign = "right";
  ctx.font = P(40);
  ctx.fillText(String(b.numero), L - M, y + 66);
  const wn = ctx.measureText(String(b.numero)).width;
  ctx.font = T(22, 500);
  ctx.fillStyle = GRIS;
  ctx.fillText("N°", L - M - wn - 14, y + 64);
  ctx.font = T(16);
  ctx.fillStyle = GRIS;
  ctx.fillText(b.date, L - M, y + 96);
  ctx.textAlign = "left";
  y += 150;
  ctx.fillStyle = NOIR;
  ctx.fillRect(M, y, largeur, 3);
  y += 30;

  // ---- les références de la commande : une grille de quatre cases
  const cases: [string, string][] = [
    ["N° de commande", String(b.numero)],
    ["Date", b.date],
    ["Code de suivi", b.suivi ?? "—"],
    ["Mot de passe", b.mdp ?? "—"],
  ];
  const wc = largeur / 4;
  ctx.strokeStyle = FILET;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(M + 0.75, y + 0.75, largeur - 1.5, 78);
  cases.forEach(([k, v], i) => {
    const x = M + i * wc;
    if (i) {
      ctx.fillStyle = FILET;
      ctx.fillRect(x, y, 1.5, 78);
    }
    ctx.fillStyle = GRIS2;
    ctx.font = T(12, 600);
    espace(ctx, k.toUpperCase(), x + 18, y + 28, 2);
    ctx.fillStyle = NOIR;
    ctx.font = T(v.length > 16 ? 17 : 19, 700);
    ctx.fillText(v, x + 18, y + 59);
  });
  y += 78 + 36;

  // ---- l'étiquette d'un bloc : petites capitales grises et un filet
  const etiquette = (nom: string, x: number, w: number) => {
    ctx.fillStyle = NOIR;
    ctx.font = T(13, 700);
    const lw = espace(ctx, nom.toUpperCase(), x, y + 13, 3);
    ctx.fillStyle = FILET;
    ctx.fillRect(x + lw + 16, y + 8, w - lw - 16, 1.5);
  };

  // ---- le client et le vendeur, côte à côte
  const demi = (largeur - 48) / 2;
  etiquette("Client", M, demi);
  etiquette("Vendeur", M + demi + 48, demi);
  y += 38;
  ctx.fillStyle = NOIR;
  ctx.font = T(21, 600);
  for (const l of couper(ctx, b.nom || "—", demi).slice(0, 2)) {
    ctx.fillText(l, M, y + 20);
    y += 30;
  }
  const yv = y - 30 * Math.min(2, couper(ctx, b.nom || "—", demi).length);
  ctx.fillText("Pulpys Store", M + demi + 48, yv + 20);
  ctx.font = T(16);
  ctx.fillStyle = GRIS;
  ctx.fillText("Franck J.H. Christen", M + demi + 48, yv + 46);
  ctx.fillText(b.email, M + demi + 48, yv + 70);
  ctx.fillText("Réponse sous 12 h · Paiement par virement", M + demi + 48, yv + 94);
  y = Math.max(y, yv + 94) + 40;

  // ---- la demande, dans un encadré gris marqué d'un trait rouge
  etiquette("Objet de la demande", M, largeur);
  y += 34;
  ctx.font = T(19);
  const texte = couper(ctx, b.demande || "—", largeur - 48);
  const hd = texte.length * 30 + 30;
  ctx.fillStyle = FOND;
  ctx.fillRect(M, y, largeur, hd);
  ctx.fillStyle = ROUGE;
  ctx.fillRect(M, y, 3, hd);
  ctx.fillStyle = NOIR;
  texte.forEach((l, k) => ctx.fillText(l, M + 26, y + 34 + k * 30));
  y += hd + 44;

  // ---- le tableau des articles
  const cRef = M + 16, cDes = M + 96, cQte = M + largeur - 390, cPu = M + largeur - 190, cMt = M + largeur - 16;
  ctx.fillStyle = NOIR;
  ctx.fillRect(M, y, largeur, 40);
  ctx.fillStyle = "#fff";
  ctx.font = T(12, 700);
  espace(ctx, "RÉF.", cRef, y + 25, 2);
  espace(ctx, "DÉSIGNATION", cDes, y + 25, 2);
  ctx.textAlign = "center";
  ctx.fillText("Q T É", cQte, y + 25);
  ctx.textAlign = "left";
  espace(ctx, "PRIX UNIT.", cPu, y + 25, 2, true);
  espace(ctx, "MONTANT", cMt, y + 25, 2, true);
  y += 40;
  b.lignes.forEach((l, i) => {
    const h = 86;
    if (i % 2) {
      ctx.fillStyle = FOND;
      ctx.fillRect(M, y, largeur, h);
    }
    ctx.fillStyle = GRIS;
    ctx.font = T(15, 600);
    ctx.fillText(l.ref, cRef, y + 48);
    icone(ctx, l.id, cDes, y + 17, 52);
    ctx.fillStyle = NOIR;
    ctx.font = T(20, 600);
    ctx.fillText(l.nom, cDes + 72, y + 38);
    ctx.fillStyle = GRIS;
    ctx.font = T(15);
    ctx.fillText(l.detail, cDes + 72, y + 64);
    ctx.fillStyle = NOIR;
    ctx.font = T(19);
    ctx.textAlign = "center";
    ctx.fillText(String(l.qte), cQte, y + 50);
    ctx.textAlign = "right";
    ctx.fillText(l.pu, cPu, y + 50);
    ctx.font = T(20, 700);
    ctx.fillText(l.prix, cMt, y + 50);
    ctx.textAlign = "left";
    y += h;
    ctx.fillStyle = FILET;
    ctx.fillRect(M, y - 1, largeur, 1.5);
  });
  y += 30;

  // ---- les totaux, à droite ; les modalités, à gauche
  const wt = 470, xt = L - M - wt;
  const yt0 = y;
  const total = (k: string, v: string, couleur = NOIR, taille = 18) => {
    ctx.font = T(taille);
    ctx.fillStyle = couleur;
    ctx.fillText(k, xt, y + 22);
    ctx.textAlign = "right";
    ctx.font = T(taille, 600);
    ctx.fillText(v, L - M, y + 22);
    ctx.textAlign = "left";
    y += 36;
    ctx.fillStyle = FILET;
    ctx.fillRect(xt, y - 6, wt, 1.5);
  };
  total("Sous-total", b.sousTotal);
  if (b.remise) total("Remise Noël −10 %", b.remise, ROUGE);
  if (b.majoration) total("Majoration ×1,2 + frais", b.majoration, GRIS, 16);
  y += 8;
  ctx.fillStyle = NOIR;
  ctx.fillRect(xt, y, wt, 72);
  ctx.fillStyle = ROUGE;
  ctx.fillRect(xt, y, 5, 72);
  ctx.fillStyle = "#fff";
  ctx.font = T(14, 700);
  espace(ctx, "TOTAL À PAYER", xt + 26, y + 43, 3);
  ctx.textAlign = "right";
  const m = /^(.*?)\s*€\s*(.*)$/.exec(b.total);
  if (m) {
    // de droite à gauche : la mention (« + devis »), le signe €, puis le montant dans la marque
    let xd = L - M - 22;
    if (m[2]) {
      ctx.font = T(17, 600);
      ctx.fillStyle = "#c9ccd3";
      ctx.fillText(m[2], xd, y + 46);
      xd -= ctx.measureText(m[2]).width + 12;
      ctx.fillStyle = "#fff";
    }
    ctx.font = T(30, 500);
    ctx.fillText("€", xd, y + 48);
    const we = ctx.measureText("€").width;
    ctx.font = P(32);
    ctx.fillText(m[1], xd - we - 10, y + 48);
  } else {
    ctx.font = T(26, 700);
    ctx.fillText(b.total, L - M - 22, y + 46);
  }
  ctx.textAlign = "left";
  y += 72 + 16;
  ctx.font = T(15);
  ctx.fillStyle = GRIS;
  ctx.textAlign = "right";
  ctx.fillText(b.paiement, L - M, y + 16);
  if (b.mensualites) ctx.fillText(b.mensualites, L - M, y + 40);
  ctx.textAlign = "left";
  const yFinTotaux = y + (b.mensualites ? 40 : 16);
  // à gauche : le statut et les modalités
  let yg = yt0;
  ctx.strokeStyle = ROUGE;
  ctx.lineWidth = 2;
  ctx.font = T(13, 700);
  const statut = "EN ATTENTE DE PAIEMENT";
  const ws = ctx.measureText(statut).width + 34;
  ctx.strokeRect(M + 1, yg + 1, ws, 34);
  ctx.fillStyle = ROUGE;
  ctx.fillText(statut, M + 18, yg + 23);
  yg += 58;
  ctx.font = T(15);
  ctx.fillStyle = GRIS;
  const modalites = [
    "Paiement par virement bancaire.",
    "Les coordonnées du virement sont envoyées",
    "par e-mail, sous 12 h.",
    ...(b.noteNoel ? ["", ...couper(ctx, b.noteNoel, xt - M - 40)] : []),
  ];
  modalites.forEach((l, k) => {
    ctx.fillStyle = b.noteNoel && k > 3 ? ROUGE : GRIS;
    ctx.fillText(l, M, yg + k * 24 + 4);
  });
  yg += modalites.length * 24;
  y = Math.max(yFinTotaux, yg) + 50;

  // ---- les conditions, sur deux colonnes
  etiquette("Conditions", M, largeur);
  y += 36;
  const wcol = (largeur - 48) / 2;
  const colonnes: [string, string][][] = [[], []];
  const poids = (c: [string, string][]) => c.reduce((s, [, v]) => s + v.length + 60, 0);
  for (const c of b.conditions) colonnes[poids(colonnes[0]!) <= poids(colonnes[1]!) ? 0 : 1]!.push(c);
  let yMax = y;
  colonnes.forEach((col, i) => {
    let yc = y;
    const x = M + i * (wcol + 48);
    for (const [k, v] of col) {
      ctx.font = T(12, 700);
      ctx.fillStyle = NOIR;
      espace(ctx, k.toUpperCase(), x, yc + 12, 1.5);
      yc += 22;
      ctx.font = T(14);
      ctx.fillStyle = GRIS;
      for (const l of couper(ctx, v, wcol)) {
        ctx.fillText(l, x, yc + 14);
        yc += 21;
      }
      yc += 14;
    }
    yMax = Math.max(yMax, yc);
  });
  y = yMax + 26;

  // ---- le bas : le code-barres et sa référence à gauche, la signature à droite
  ctx.fillStyle = FILET;
  ctx.fillRect(M, y, largeur, 1.5);
  y += 34;
  let x = b.numero || 7;
  let pos = 0;
  ctx.fillStyle = NOIR;
  while (pos < 92) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const l = 1 + (x % 3);
    ctx.fillRect(M + pos * 4, y, l * 3, 76);
    pos += l + 1 + ((x >> 4) % 2);
  }
  ctx.font = T(14);
  ctx.fillStyle = GRIS;
  const chiffres = b.date.replace(/\D/g, "");
  espace(ctx, `PLP ${String(b.numero).padStart(6, "0")} ${chiffres.slice(0, 8)}`, M, y + 102, 3);
  if (signature) {
    const sw = 210;
    const sh = (sw * signature.height) / signature.width;
    const zone = 300;
    ctx.globalAlpha = 0.88;
    ctx.drawImage(signature, L - M - zone / 2 - sw / 2, y + 2, sw, sh);
    ctx.globalAlpha = 1;
    ctx.fillStyle = FILET;
    ctx.fillRect(L - M - zone, y + sh + 8, zone, 1.5);
    ctx.font = T(13, 600);
    ctx.fillStyle = GRIS;
    espace(ctx, "POUR PULPYS STORE", L - M, y + sh + 32, 3, true);
  }
  y += 140;

  // ---- le pied de page
  ctx.fillStyle = NOIR;
  ctx.fillRect(M, y, largeur, 2);
  y += 30;
  ctx.font = T(14);
  ctx.fillStyle = GRIS;
  ctx.fillText(`Pulpys Store · Franck J.H. Christen · ${b.email}`, M, y);
  ctx.textAlign = "right";
  ctx.fillText(`Bon n° ${b.numero} · page 1/1`, L - M, y);
  ctx.textAlign = "left";
  return y + 60;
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
  objet(6, `<< /Title (${titrePdf}) /Producer (Pulpys Store) >>`);
  const xref = taille;
  pousse(`xref\n0 7\n0000000000 65535 f \n`);
  for (let i = 1; i <= 6; i++) pousse(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  pousse(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parties as BlobPart[], { type: "application/pdf" });
}

/** Fabrique le bon de commande (un fichier PDF prêt à joindre). */
export async function bonDeCommande(b: Bon): Promise<File> {
  await document.fonts?.ready;
  const lire = (sel: string, repli: string) => {
    const e = document.querySelector(sel);
    return e ? getComputedStyle(e).fontFamily : repli;
  };
  // la marque : la police du mot « pulpys » du logo (Michroma) ; le texte : celle de la boutique
  const polices = { marque: lire(".nn-mot", "sans-serif"), texte: lire(".ps-f-desc, .ps-desc, .pu-panneau, body", "monospace") };
  await Promise.all([document.fonts?.load(`400 40px ${polices.marque}`), document.fonts?.load(`400 20px ${polices.texte}`), document.fonts?.load(`700 20px ${polices.texte}`)].map((p) => p?.catch(() => undefined)));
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
  return new File([pdfDepuisJpeg(jpeg, L * FIN, H * FIN, `Pulpys Store - Commande ${b.numero}`)], `Commande-Pulpys-${b.numero}.pdf`, { type: "application/pdf" });
}
