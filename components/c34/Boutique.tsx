"use client";

/**
 * La page Boutique : Pulpys Shop. Pulpy, le poulpe rouge qui tient son panier, présente les services de Franck.
 *  - la boutique : le bouton « i » (les conditions), la recherche, la grille de cartes (larges et étroites en alternance),
 *    le panier flottant ;
 *  - la fiche d'un article : grande image, description, durée (audio, vidéo), Partager et Commander ;
 *  - la commande : le panier, le nom, la demande, l'accord sur les conditions. Elle part par e-mail (l'application
 *    e-mail du visiteur s'ouvre avec la commande déjà écrite) : pas de service de paiement, donc rien n'est prélevé.
 *    La réponse arrive sous 12 h avec les coordonnées du virement.
 * Le panier reste dans le navigateur du visiteur (localStorage), le temps qu'il commande.
 */
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icone } from "@/components/Icone";
import { useTraduire } from "@/components/Locale";
import "./boutique.css";

export const EMAIL_BOUTIQUE = "franckjhchristen@gmail.com";

type Article = {
  id: string;
  nom: string;
  prix: string;
  detail: string;
  pay: string;
  ic: keyof typeof PX;
  /** pour l'audio et la vidéo : le prix (en euros) selon la durée (en minutes) */
  duree?: (min: number) => number;
};

export const ARTICLES: Article[] = [
  { id: "site", nom: "Création de site internet", prix: "Sur devis", detail: "Création sur mesure de votre site : nous faisons tout à votre place — hébergement, nom de domaine, certificat SSL, mise en page, liens…", pay: "En une ou plusieurs fois", ic: "site" },
  { id: "dlc", nom: "DLC étiquette discrète", prix: "30 € / mois", detail: "Notre nom n’apparaît plus partout sur votre site : seulement dans les mentions légales et le système.", pay: "Mensuel", ic: "etiquette" },
  { id: "conlang", nom: "Conlang complète", prix: "10 €", detail: "Une langue construite complète, sur mesure, selon ce que vous voulez.", pay: "En une fois", ic: "langue" },
  { id: "document", nom: "Document explicatif", prix: "5 €", detail: "Un document explicatif sur mesure, sur le sujet de votre choix.", pay: "En une fois", ic: "doc" },
  { id: "autographe", nom: "Autographe personnalisé", prix: "5 €", detail: "Un autographe à votre nom.", pay: "En une fois", ic: "plume" },
  { id: "lettre", nom: "Lettre personnalisée", prix: "5 €", detail: "Une lettre écrite pour vous.", pay: "En une fois", ic: "lettre" },
  { id: "audio", nom: "Audio personnalisé", prix: "5 € / 10 min", detail: "Un audio enregistré pour vous : message, histoire, voix pour un projet… Dites-nous ce que vous voulez entendre.", pay: "En une fois", ic: "audio", duree: (m) => (m / 10) * 5 },
  { id: "video", nom: "Vidéo personnalisée", prix: "15 € / 10 min", detail: "Une vidéo tournée pour vous. 10 min : 15 €, puis 10 € de plus par tranche de 10 min.", pay: "En une fois", ic: "video", duree: (m) => 15 + (m / 10 - 1) * 10 },
  { id: "montage", nom: "Montage vidéo", prix: "Sur devis", detail: "Le montage de vos images, selon votre projet.", pay: "Selon le projet", ic: "montage" },
];

export const LOIS: [string, string][] = [
  ["Remboursement", "Aucun remboursement complet : le travail commence dès réception de votre demande. Annulation sous 30 min : remboursement à 50 %. Après 30 min : aucun remboursement."],
  ["Paiement en plusieurs fois", "Si les paiements s’arrêtent, quelle qu’en soit la raison, votre site est rendu illisible."],
  ["Accès", "Vous avez pleinement accès au site et à tout dès que le paiement est reçu. Sans paiement, pas d’accès."],
  ["Paiement", "Par virement bancaire, avec les coordonnées envoyées par e-mail."],
  ["Après la commande", "Toutes les demandes se font par e-mail. Réponse sous 12 h ; sans réponse, renvoyez votre e-mail."],
];

const DUREES = [10, 20, 30, 40, 50, 60];

/* ---------------- les dessins en 8 bits ---------------- */

const PX = {
  site: ["############", "#..........#", "############", "#..........#", "#.####.###.#", "#.####.....#", "#.####.###.#", "#..........#", "#.########.#", "#..........#", "############", "...######..."],
  etiquette: ["....######..", "...#......#.", "..#..##...#.", "..#..##...#.", ".#.........#", "#..........#", "#..#####...#", "#..........#", "#..####....#", "#..........#", "############", "............"],
  langue: ["############", "#..........#", "#.##.#.###.#", "#..........#", "#.###.##.#.#", "#..........#", "############", ".....##.....", "....#.......", "...#........", "............", "............"],
  doc: ["..#######...", "..#.....##..", "..#.###..#..", "..#......#..", "..#.####.#..", "..#......#..", "..#.####.#..", "..#......#..", "..#.###..#..", "..#......#..", "..########..", "............"],
  plume: [".........###", "........####", ".......####.", "......####..", ".....####...", "....####....", "...####.....", "..####......", "..##........", ".#..........", "#...######..", "............"],
  lettre: ["############", "##........##", "#.#......#.#", "#..#....#..#", "#...#..#...#", "#....##....#", "#..........#", "#..........#", "#..........#", "############", "............", "............"],
  audio: ["...........#", "........####", ".....####..#", "....#......#", "....#......#", "....#......#", "....#....###", "....#...####", "..###....##.", ".####.......", "..##........", "............"],
  video: ["############", "#..........#", "#...#......#", "#...##.....#", "#...###....#", "#...####...#", "#...###....#", "#...##.....#", "#...#......#", "#..........#", "############", "............"],
  montage: ["##........##", "##.#....#.##", "...#....#...", "....#..#....", ".....##.....", ".....##.....", "....#..#....", "..###..###..", ".#...##...#.", ".#...##...#.", "..###..###..", "............"],
};

const chemin = (lignes: string[]) => lignes.flatMap((r, y) => [...r].map((c, x) => (c === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("");

function Pixel({ k, className }: { k: keyof typeof PX; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d={chemin(PX[k])} fill="currentColor" />
    </svg>
  );
}

/** Pulpy : le poulpe rouge qui tient le panier bleu. */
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
const COULEURS: Record<string, string> = { "#": "#1a0606", r: "#e2463b", l: "#ff9a86", d: "#a3271f", w: "#fff", y: "#f2c53d", k: "#0b1a3a", b: "#3d8bff", c: "#a9cdff" };
const PULPY_TRACES = Object.keys(COULEURS).map((c) => [COULEURS[c]!, PULPY.flatMap((r, y) => [...r].map((ch, x) => (ch === c ? `M${x} ${y}h1v1h-1z` : ""))).join("")] as const);

export function Pulpy({ className }: { className?: string }) {
  return (
    <svg className={["pulpy", className].filter(Boolean).join(" ")} viewBox="0 0 24 16" shapeRendering="crispEdges" role="img" aria-label="Pulpy">
      {PULPY_TRACES.map(([f, d]) => (
        <path key={f} d={d} fill={f} />
      ))}
    </svg>
  );
}

const PANIER = ["....####....", "...#....#...", "..#......#..", "############", "#.##.##.##.#", "#.##.##.##.#", ".#.##.##.##.", ".#.##.##.##.", "..########.."];
function Panier({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 -1.5 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d={chemin(PANIER)} fill="currentColor" />
    </svg>
  );
}

const LOUPE = "M3 0h4v1H3zM2 1h1v1H2zM7 1h1v1H7zM1 2h1v4H1zM8 2h1v4H8zM2 6h1v1H2zM7 6h1v1H7zM3 7h4v1H3zM8 7h1v1H8zM9 8h1v1H9zM10 9h1v1h-1zM11 10h1v1h-1z";

/** Les panneaux et le panier flottant passent au-dessus des bords flous du site : ils sont posés à la racine .c34. */
function Dessus({ children }: { children: ReactNode }) {
  const [ou, setOu] = useState<Element | null>(null);
  useEffect(() => setOu(document.querySelector(".c34")), []);
  return ou ? createPortal(children, ou) : null;
}

/* ---------------- le panier ---------------- */

type Ligne = { id: string; min?: number };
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
const prixLigne = (l: Ligne) => {
  const a = article(l.id);
  if (a.duree && l.min) return a.duree(l.min);
  const m = /^(\d+) €$/.exec(a.prix);
  return m ? Number(m[1]) : null;
};

/* ---------------- la page ---------------- */

export function Boutique() {
  const t = useTraduire();
  const [q, setQ] = useState("");
  const [infos, setInfos] = useState(false);
  const [fiche, setFiche] = useState<string | null>(null);
  const [commande, setCommande] = useState(false);
  const [panier, setPanierBrut] = useState<Ligne[]>([]);
  useEffect(() => {
    setPanierBrut(lirePanier());
    // un lien partagé (/boutique#audio) ouvre directement la fiche
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (ARTICLES.some((a) => a.id === id)) setFiche(id);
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
  // la fiche ou la commande ouverte se ferme avec Échap, et le bouton retour du téléphone
  const ouvrirFiche = (id: string | null) => {
    setFiche(id);
    const url = id ? `#${id}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (commande) setCommande(false);
      else if (fiche) ouvrirFiche(null);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [commande, fiche]);
  // pas de défilement de la page sous un panneau ouvert
  useEffect(() => {
    if (!fiche && !commande) return;
    const h = document.documentElement;
    h.classList.add("pulpys-ouvert");
    return () => h.classList.remove("pulpys-ouvert");
  }, [fiche, commande]);

  const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const liste = useMemo(() => {
    const m = n(q.trim());
    return ARTICLES.filter((a) => !m || n(`${a.nom} ${a.detail} ${t(a.nom)} ${t(a.detail)}`).includes(m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const nb = panier.length;

  return (
    <section className="c-page pulpys">
      <div className="pu-haut">
        <Pulpy />
        <h1>
          Pulpys <span>Shop</span>
        </h1>
      </div>
      <div className="pu-rech">
        <button type="button" className={`pu-carre${infos ? " on" : ""}`} aria-expanded={infos} aria-label={t("Conditions")} onClick={() => setInfos((v) => !v)}>
          i
        </button>
        <label className="pu-champ">
          <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
            <path d={LOUPE} fill="currentColor" />
          </svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Rechercher…")} aria-label={t("Rechercher")} />
        </label>
      </div>
      {infos ? <Conditions /> : null}
      <div className="pu-grille">
        {liste.map((a, i) => (
          <button key={a.id} type="button" className={`pu-carte${[1, 0, 0, 1][i % 4] ? " l" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => ouvrirFiche(a.id)}>
            <span className="pu-num">{String(ARTICLES.indexOf(a) + 1).padStart(2, "0")}</span>
            <Pixel k={a.ic} className="pu-ic" />
            <span>
              <b>{t(a.nom)}</b>
              <small>{t(a.prix)}</small>
            </span>
          </button>
        ))}
        {liste.length === 0 ? <p className="pu-vide">{t("Aucun résultat.")}</p> : null}
      </div>
      <p className="pu-pied">
        {t("Commandes par e-mail")} · <a href={`mailto:${EMAIL_BOUTIQUE}`}>{EMAIL_BOUTIQUE}</a>
      </p>

      <Dessus>
      <button type="button" className={`pu-flottant${nb ? " plein" : ""}`} aria-label={`${t("Panier")} (${nb})`} onClick={() => setCommande(true)}>
        <Panier />
        {nb ? <i>{nb}</i> : null}
      </button>

      {fiche ? (
        <Fiche
          a={article(fiche)}
          nb={nb}
          fermer={() => ouvrirFiche(null)}
          voirPanier={() => setCommande(true)}
          commander={(l) => {
            setPanier((p) => [...p, l]);
            setCommande(true);
          }}
        />
      ) : null}
      {commande ? <Commande panier={panier} retirer={(k) => setPanier((p) => p.filter((_, j) => j !== k))} vider={() => setPanier(() => [])} fermer={() => setCommande(false)} /> : null}
      </Dessus>
    </section>
  );
}

function Conditions() {
  const t = useTraduire();
  return (
    <dl className="pu-lois">
      {LOIS.map(([k, v]) => (
        <div key={k}>
          <dt>{t(k)}</dt>
          <dd>{t(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Barre({ fermer, nb, voirPanier, children }: { fermer: () => void; nb: number; voirPanier?: () => void; children?: ReactNode }) {
  const t = useTraduire();
  return (
    <div className="pu-barre">
      <button type="button" className="pu-carre" onClick={fermer} aria-label={t("Retour")}>
        <Icone nom="arrow_back" />
      </button>
      {children}
      {voirPanier ? (
        <button type="button" className="pu-carre pu-mini-panier" onClick={voirPanier} aria-label={`${t("Panier")} (${nb})`}>
          <Panier />
          {nb ? <i>{nb}</i> : null}
        </button>
      ) : null}
    </div>
  );
}

function Fiche({ a, nb, fermer, voirPanier, commander }: { a: Article; nb: number; fermer: () => void; voirPanier: () => void; commander: (l: Ligne) => void }) {
  const t = useTraduire();
  const [min, setMin] = useState(10);
  const [partage, setPartage] = useState(false);
  const prix = a.duree ? `${a.duree(min)} €` : t(a.prix);
  const partager = async () => {
    const url = `${window.location.origin}/boutique#${a.id}`;
    const donnees = { title: `${t(a.nom)} · Pulpys Shop`, text: t(a.detail), url };
    try {
      if (navigator.share) await navigator.share(donnees);
      else {
        await navigator.clipboard.writeText(url);
        setPartage(true);
        window.setTimeout(() => setPartage(false), 1800);
      }
    } catch {}
  };
  return (
    <div className="pu-panneau" role="dialog" aria-modal="true" aria-label={t(a.nom)}>
      <Barre fermer={fermer} nb={nb} voirPanier={voirPanier} />
      <div className="pu-image">
        <Pixel k={a.ic} />
        <Pulpy className="pu-image-pulpy" />
      </div>
      <div className="pu-titre">
        <span className="pu-mini">
          <Pixel k={a.ic} />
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
      <dl className="pu-infos">
        <div>
          <dt>{t("Prix")}</dt>
          <dd>{prix}</dd>
        </div>
        <div>
          <dt>{t("Paiement")}</dt>
          <dd>
            {t(a.pay)} · {t("virement")}
          </dd>
        </div>
        <div>
          <dt>{t("Réponse")}</dt>
          <dd>{t("Sous 12 h, par e-mail")}</dd>
        </div>
      </dl>
      <p className="pu-lab">{t("Conditions")}</p>
      <Conditions />
      <div className="pu-actions">
        <button type="button" className="pu-bt" onClick={partager}>
          {partage ? t("Lien copié") : t("Partager")}
        </button>
        <button type="button" className="pu-bt plein" onClick={() => commander(a.duree ? { id: a.id, min } : { id: a.id })}>
          {t("Commander")} <em>{prix}</em>
        </button>
      </div>
    </div>
  );
}

function Commande({ panier, retirer, vider, fermer }: { panier: Ligne[]; retirer: (k: number) => void; vider: () => void; fermer: () => void }) {
  const t = useTraduire();
  const [nom, setNom] = useState("");
  const [demande, setDemande] = useState("");
  const [accord, setAccord] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const prixConnus = panier.map(prixLigne);
  const total = prixConnus.reduce<number>((s, p) => s + (p ?? 0), 0);
  const devis = prixConnus.some((p) => p === null);
  const libelle = (l: Ligne) => {
    const a = article(l.id);
    const p = prixLigne(l);
    return `${a.nom}${l.min ? ` · ${l.min} min` : ""} · ${p === null ? a.prix : `${p} €`}`;
  };
  const totalTexte = `${total} €${devis ? ` + ${t("sur devis")}` : ""}`;
  const pret = panier.length > 0 && nom.trim() && demande.trim() && accord;
  const envoyer = () => {
    if (!pret) return;
    // la commande s'écrit en français : c'est la langue dans laquelle Franck la lit
    const corps = [
      "Bonjour,",
      "",
      "Je souhaite commander sur Pulpys Shop :",
      ...panier.map((l) => `- ${libelle(l)}`),
      "",
      `Total : ${total} €${devis ? " + sur devis" : ""}`,
      "",
      "Ma demande :",
      demande.trim(),
      "",
      `Nom : ${nom.trim()}`,
      "",
      "J’ai lu et j’accepte les conditions de Pulpys Shop. Je demande que le travail commence dès réception de ma demande et je renonce à mon droit de rétractation.",
    ].join("\n");
    const sujet = `Commande Pulpys Shop · ${nom.trim()}`;
    window.location.href = `mailto:${EMAIL_BOUTIQUE}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    setEnvoye(true);
  };
  return (
    <div className="pu-panneau pu-commande" role="dialog" aria-modal="true" aria-label={t("Commande")}>
      <Barre fermer={fermer} nb={panier.length} />
      <h2 className="pu-grand">{t("Commande")}</h2>
      {envoye ? (
        <div className="pu-envoye">
          <Pulpy />
          <p>
            <b>{t("Votre e-mail est prêt.")}</b> {t("Envoyez-le depuis votre application e-mail. Nous vous répondons sous 12 h avec les coordonnées du virement. Pas de réponse ? Renvoyez votre e-mail.")}
          </p>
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
        </div>
      ) : (
        <div className="pu-form">
          {panier.length === 0 ? <p className="pu-vide">{t("Votre panier est vide.")}</p> : null}
          {panier.map((l, k) => {
            const a = article(l.id);
            const p = prixLigne(l);
            return (
              <div key={k} className="pu-recap">
                <Pixel k={a.ic} />
                <b>
                  {t(a.nom)}
                  {l.min ? ` · ${l.min} min` : ""}
                </b>
                <span>{p === null ? t(a.prix) : `${p} €`}</span>
                <button type="button" aria-label={t("Retirer")} onClick={() => retirer(k)}>
                  <Icone nom="close" />
                </button>
              </div>
            );
          })}
          {panier.length ? (
            <div className="pu-total">
              <span>{t("Total")}</span>
              <b>{totalTexte}</b>
            </div>
          ) : null}
          <label>
            {t("Nom")}
            <input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" />
          </label>
          <label>
            {t("Votre demande")}
            <textarea value={demande} onChange={(e) => setDemande(e.target.value)} rows={5} placeholder={t("Ce que vous voulez, le ton, la date…")} />
          </label>
          <div className="pu-note">
            <b>{t("Et après ?")}</b> {t("Votre application e-mail s’ouvre avec la commande déjà écrite. Nous vous répondons sous 12 h avec les coordonnées du virement. Pas de réponse ? Renvoyez votre e-mail.")}
            <br />
            <a href={`mailto:${EMAIL_BOUTIQUE}`}>{EMAIL_BOUTIQUE}</a>
          </div>
          <label className="pu-coche">
            <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
            <span>{t("J’ai lu et j’accepte les conditions. Je demande que le travail commence dès réception de ma demande et je renonce à mon droit de rétractation.")}</span>
          </label>
          <Conditions />
        </div>
      )}
      {envoye ? null : (
        <div className="pu-actions">
          <button type="button" className="pu-bt plein" disabled={!pret} onClick={envoyer}>
            {t("Envoyer par e-mail")}
          </button>
        </div>
      )}
    </div>
  );
}
