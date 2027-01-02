import { after } from "next/server";
import { origineOk } from "@/lib/edit/http";
import { verrouLecture } from "@/lib/lecture";
import { Registre, StockageIndisponible } from "@/lib/registre";
import { statutRequete } from "@/lib/sanctions";
import {
  login,
  isCreator,
  sessionCookie,
  refuseBlocked,
  throttle,
  ticket,
  validTicket,
  lock,
  unlock,
  type Lock,
} from "./auth";
import { read, write, discard, localOnly, directory, Problem } from "./store";

type Media = { id: string; type: string; parts: number; bytes?: number };
type Question = {
  background?: Media | null;
  backgroundOff?: boolean;
  text: string;
  kind: string;
  info: string;
  hint?: string;
  seconds?: number;
  accents?: boolean;
  zone?: { x: number; y: number; r: number };
  options: string[];
  right: number;
  accepted: string[];
  media: Media | null;
  model: Media | null;
  // Seulement pour les types ajoutés après les cinq premiers.
  data?: GameData;
  seed?: number;
};
type Quiz = {
  background?: Media | null;
  shade?: number;
  id: string;
  title: string;
  art: number;
  published: boolean;
  questions: Question[];
  version: string;
  guard?: Lock;
};
type Input = Record<string, unknown>;
type GameValue = string | number | null | GameValue[];
type GameData = { [field: string]: GameValue };
const minute = 60_000;
/** Tous les quiz. Un fichier abîmé compte comme une panne : il n’est ni montré vide, ni remplacé. */
const index = new Registre<Quiz[]>(
  directory + "quizzes.json",
  () => [],
  (raw) => {
    if (!Array.isArray(raw)) throw new Error("Liste des quiz illisible.");
    return raw;
  },
);
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(data, { headers: { ...headers, ...extra }, status });
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const mediaType =
  /^(image\/(jpeg|png|gif|webp|avif)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|x-m4a|aac|ogg|wav|x-wav|webm|flac))$/;
const piece = (id: string, n: number) => "media/" + id + "/" + n;
function check(value: unknown, msg = "Données invalides."): asserts value {
  if (!value) throw new Problem(msg);
}
function text(value: unknown, n: number, empty = false) {
  check(typeof value === "string" && value.length <= n && (empty || value.trim().length));
  return value.trim();
}
function media(value: unknown): Media | null {
  if (!value) return null;
  const m = value as Input;
  check(typeof m.id === "string" && uuid.test(m.id) && typeof m.type === "string" && mediaType.test(m.type));
  const parts = Number(m.parts);
  check(Number.isInteger(parts) && parts >= 1 && parts <= 20);
  const bytes = m.bytes === undefined ? undefined : Number(m.bytes);
  if (bytes !== undefined) check(Number.isSafeInteger(bytes) && bytes > 0 && Math.ceil(bytes / 3145728) === parts);
  return { id: m.id, type: m.type, parts, bytes };
}
function photo(value: unknown) {
  const m = media(value);
  check(!m || m.type.startsWith("image/"), "Seule une image peut servir de fond.");
  return m;
}

/* ---- Les données des nouveaux types de questions ----
   Chaque type a son lecteur. Il relit les champs un par un et reconstruit un objet neuf :
   rien de ce qui est envoyé n’est recopié tel quel, et un champ inconnu est refusé. */
type Reader = (d: Input) => GameData;
function object(value: unknown, fields: string[]): Input {
  check(value && typeof value === "object" && !Array.isArray(value), "Il manque les réglages de la question.");
  check(
    Reflect.ownKeys(value).every((key) => typeof key === "string" && fields.includes(key)),
    "Un réglage de la question est inconnu.",
  );
  return value as Input;
}
// Une ligne de texte : ni vide, ni trop longue, ni caractère de contrôle.
function label(value: unknown, n: number, what: string) {
  check(typeof value === "string", what + " : texte attendu.");
  // La longueur est contrôlée avant tout traitement, pour ne jamais parcourir un texte géant.
  check(value.length <= n * 2, what + ` : ${n} caractères maximum.`);
  const line = value.normalize("NFC").trim();
  check(line.length, what + " : le texte est vide.");
  check(line.length <= n, what + ` : ${n} caractères maximum.`);
  check(!/[\p{Cc}\p{Cs}\u2028\u2029]/u.test(line), what + " : caractère interdit.");
  return line;
}
function number(value: unknown, min: number, max: number, what: string) {
  check(typeof value === "number" && Number.isFinite(value), what + " : nombre attendu.");
  check(value >= min && value <= max, what + ` : entre ${min} et ${max}.`);
  return value === 0 ? 0 : value;
}
function whole(value: unknown, min: number, max: number, what: string) {
  const n = number(value, min, max, what);
  check(Number.isInteger(n), what + " : nombre entier attendu.");
  return n;
}
function oneOf<T extends string | number>(value: unknown, choices: readonly T[], what: string): T {
  const found = choices.find((choice) => choice === value);
  check(found !== undefined, what + " : valeur inconnue.");
  return found;
}
// Array.from relit aussi les cases vides d’un tableau troué : elles valent undefined et sont refusées.
function list<T>(value: unknown, min: number, max: number, what: string, read: (item: unknown, i: number) => T): T[] {
  check(Array.isArray(value), what + " : liste attendue.");
  check(value.length >= min && value.length <= max, what + ` : de ${min} à ${max}.`);
  return Array.from({ length: value.length }, (_, i) => read(value[i], i));
}
function pair(value: unknown, what: string): [unknown, unknown] {
  check(Array.isArray(value) && value.length === 2, what + " : deux valeurs attendues.");
  return [value[0], value[1]];
}
const fold = (s: string) => s.toLowerCase();
function distinct(values: (string | number)[], message: string) {
  check(new Set(values.map((v) => (typeof v === "string" ? fold(v) : v))).size === values.length, message);
}
function choices(value: unknown, min: number, max: number) {
  const options = list(value, min, max, "Réponses", (v) => label(v, 120, "Réponse"));
  distinct(options, "Deux réponses sont identiques.");
  return options;
}
function letters(value: unknown, max: number) {
  const word = label(value, max, "Mot");
  check(new RegExp(`^\\p{L}{3,${max}}$`, "u").test(word), `Mot : de 3 à ${max} lettres, sans espace ni tiret.`);
  return word;
}
const level: Reader = (d) => ({ level: whole(object(d, ["level"]).level, 1, 3, "Difficulté") });
const large = 1e12;
const gameData = new Map<string, Reader>([
  ["truth", (d) => ({ right: whole(object(d, ["right"]).right, 0, 1, "Vrai ou faux") })],
  [
    "multi",
    (d) => {
      const { options: given, rights: marked } = object(d, ["options", "rights"]);
      const options = choices(given, 3, 8);
      const rights = list(marked, 1, options.length - 1, "Bonnes réponses", (v) =>
        whole(v, 0, options.length - 1, "Bonne réponse"),
      );
      distinct(rights, "Une bonne réponse est cochée deux fois.");
      return { options, rights: rights.sort((a, b) => a - b) };
    },
  ],
  [
    "pairs",
    (d) => {
      const pairs = list(object(d, ["pairs"]).pairs, 3, 6, "Paires", (v) =>
        pair(v, "Paire").map((side) => label(side, 60, "Paire")),
      );
      // Le même texte peut revenir d’un côté (deux villes du même pays), mais pas une paire entière.
      distinct(
        pairs.map((p) => p.join("\n")),
        "Deux paires sont identiques.",
      );
      return { pairs };
    },
  ],
  [
    "groups",
    (d) => {
      const { boxes: names, items: labels } = object(d, ["boxes", "items"]);
      const boxes = list(names, 2, 3, "Paniers", (v) => label(v, 40, "Panier"));
      distinct(boxes, "Deux paniers ont le même nom.");
      const items = list(labels, 4, 10, "Étiquettes", (v): [string, number] => {
        const [name, box] = pair(v, "Étiquette");
        return [label(name, 60, "Étiquette"), whole(box, 0, boxes.length - 1, "Panier de l’étiquette")];
      });
      distinct(
        items.map(([name]) => name),
        "Deux étiquettes sont identiques.",
      );
      check(
        boxes.every((_, i) => items.some(([, box]) => box === i)),
        "Chaque panier doit recevoir au moins une étiquette.",
      );
      return { boxes, items };
    },
  ],
  [
    "blanks",
    (d) => {
      const { phrase: sentence, extras: more } = object(d, ["phrase", "extras"]);
      const phrase = label(sentence, 300, "Phrase");
      const holes = Array.from(phrase.matchAll(/\{([^{}]*)\}/g), (m) => label(m[1], 24, "Mot à trouver"));
      check(!/[{}]/.test(phrase.replace(/\{[^{}]*\}/g, "")), "Phrase : une accolade n’est pas fermée.");
      check(holes.length >= 1 && holes.length <= 4, "Phrase : de 1 à 4 trous.");
      const extras = list(more, 0, 4, "Mots en trop", (v) => label(v, 24, "Mot en trop"));
      check(!extras.some((word) => /[{}]/.test(word)), "Mot en trop : caractère interdit.");
      check(phrase.replace(/\{[^{}]*\}/g, "").trim(), "Phrase : il faut des mots visibles autour des trous.");
      check(new Set([...holes, ...extras].map(fold)).size > 1, "Un seul trou : ajoute au moins un mot en trop.");
      distinct(extras, "Deux mots en trop sont identiques.");
      check(
        !extras.some((word) => holes.some((hole) => fold(hole) === fold(word))),
        "Un mot en trop est aussi une bonne réponse.",
      );
      return { phrase, extras };
    },
  ],
  [
    "odd",
    (d) => {
      const { options: given, right } = object(d, ["options", "right"]);
      const options = choices(given, 4, 6);
      return { options, right: whole(right, 0, options.length - 1, "Intrus") };
    },
  ],
  [
    "versus",
    (d) => {
      const { items: rows, unit } = object(d, ["items", "unit"]);
      const items = list(rows, 3, 6, "Éléments", (v): [string, number] => {
        const [name, value] = pair(v, "Élément");
        return [label(name, 60, "Élément"), number(value, -large, large, "Nombre")];
      });
      distinct(
        items.map(([name]) => name),
        "Deux éléments ont le même nom.",
      );
      check(new Set(items.map(([, value]) => value)).size > 1, "Tous les nombres sont identiques.");
      return { items, unit: unit === "" ? "" : label(unit, 16, "Unité") };
    },
  ],
  [
    "letters",
    (d) => {
      const word = letters(object(d, ["word"]).word, 12);
      check(new Set(fold(word)).size > 1, "Mot : il faut au moins deux lettres différentes.");
      return { word };
    },
  ],
  [
    "grid",
    (d) => {
      // La grille n’a que les lettres de A à Z : les accents tombent, « œ » compte pour deux.
      const word = letters(object(d, ["word"]).word, 8);
      const plain = fold(word).replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/\p{M}/gu, "");
      check(/^[a-z]{3,8}$/.test(plain), "Mot : de 3 à 8 lettres de l’alphabet français.");
      check(new Set(plain).size > 1, "Mot : il faut au moins deux lettres différentes.");
      return { word };
    },
  ],
  [
    "dial",
    (d) => {
      const time = whole(object(d, ["time"]).time, 0, 719, "Heure");
      check(time % 5 === 0, "Heure : les minutes vont de 5 en 5.");
      return { time };
    },
  ],
  [
    "code",
    (d) => {
      const { code, tries } = object(d, ["code", "tries"]);
      check(
        code === null || (typeof code === "string" && /^[0-9]{3,5}$/.test(code)),
        "Code du coffre : de 3 à 5 chiffres.",
      );
      return { code, tries: whole(tries, 4, 8, "Essais") };
    },
  ],
  [
    "estimate",
    (d) => {
      const e = object(d, ["min", "max", "step", "value", "margin", "unit"]);
      const min = number(e.min, -large, large, "Début du curseur"),
        max = number(e.max, -large, large, "Fin du curseur"),
        step = number(e.step, 0.001, large, "Pas du curseur"),
        value = number(e.value, -large, large, "Bonne réponse"),
        margin = number(e.margin, 0, large, "Marge");
      check(min < max, "Le début du curseur doit être plus petit que la fin.");
      check(value >= min && value <= max, "La bonne réponse est en dehors du curseur.");
      const stops = (max - min) / step;
      check(stops >= 10 && stops <= 20000, "Pas du curseur : trop grand ou trop petit pour cette échelle.");
      check(margin <= (max - min) * 0.3, "La marge est trop grande : la question serait gagnée d’avance.");
      const nearest = Math.min(max, min + Math.round((value - min) / step) * step);
      check(Math.abs(nearest - value) <= 1e-6, "Le curseur ne peut pas atteindre la bonne réponse.");
      return { min, max, step, value, margin, unit: e.unit === "" ? "" : label(e.unit, 16, "Unité") };
    },
  ],
  [
    "count",
    (d) => {
      const { numbers: given, target } = object(d, ["numbers", "target"]);
      return {
        numbers: list(given, 4, 6, "Nombres", (v) => whole(v, 1, 100, "Nombre")),
        target: whole(target, 1, 9999, "Total à trouver"),
      };
    },
  ],
  [
    "mystery",
    (d) => {
      const { options: given, right, veil } = object(d, ["options", "right", "veil"]);
      const options = choices(given, 2, 4);
      return {
        options,
        right: whole(right, 0, options.length - 1, "Bonne réponse"),
        veil: oneOf(veil, ["pixels", "zoom", "shadow", "strips"], "Voile de l’image"),
      };
    },
  ],
  [
    "scratch",
    (d) => {
      const { options: given, right } = object(d, ["options", "right"]);
      const options = choices(given, 2, 4);
      return { options, right: whole(right, 0, options.length - 1, "Bonne réponse") };
    },
  ],
  ["puzzle", (d) => ({ size: whole(object(d, ["size"]).size, 2, 4, "Taille du puzzle") })],
  ["differ", (d) => ({ count: whole(object(d, ["count"]).count, 3, 5, "Différences") })],
  ["cards", (d) => ({ pairs: oneOf(object(d, ["pairs"]).pairs, [4, 6, 8], "Nombre de paires") })],
  ["melody", (d) => ({ length: whole(object(d, ["length"]).length, 4, 8, "Nombre de cloches") })],
  ["crowd", level],
  [
    "gallop",
    (d) => {
      // « what » dit quels chevaux compter. Absent : tous.
      const { level: hard, what } = object(d, ["level", "what"]);
      const data = { level: whole(hard, 1, 3, "Difficulté") };
      return what === undefined
        ? data
        : { ...data, what: oneOf(what, ["all", "white", "brown", "black"], "Chevaux à compter") };
    },
  ],
  ["rhythm", level],
  ["maze", level],
  ["archer", level],
]);
const pictureKinds = ["mystery", "scratch", "puzzle", "differ"];

function question(input: unknown): Question {
  check(input && typeof input === "object");
  const q = input as Input;
  const kind = text(q.kind, 12);
  const game = gameData.get(kind);
  check(game || ["choice", "text", "draw", "order", "zone"].includes(kind), "Ce type de question est inconnu.");
  const seconds = Number(q.seconds ?? 0);
  check([0, 15, 30, 45, 60, 90, 120].includes(seconds));
  const result: Question = {
    kind,
    text: text(q.text, 400),
    info: text(q.info || "", 600, true),
    hint: text(q.hint || "", 240, true),
    seconds,
    accents: kind === "text" && q.accents === true,
    media: media(q.media),
    background: photo(q.background),
    backgroundOff: q.backgroundOff === true,
    model: null,
    options: [],
    right: 0,
    accepted: [],
  };
  if (game) {
    result.data = game(q.data as Input);
    if (q.seed !== undefined) result.seed = whole(q.seed, 0, 4294967295, "Tirage");
    check(
      !pictureKinds.includes(kind) || result.media?.type.startsWith("image/"),
      "Ajoute une photo : ce type de question en a besoin.",
    );
  } else if (kind === "choice" || kind === "order") {
    check(Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4);
    result.options = q.options.map((v) => text(v, 120));
    check(new Set(result.options.map((a) => a.toLowerCase())).size === result.options.length);
    if (kind === "choice") {
      check(
        typeof q.right === "number" && Number.isInteger(q.right) && q.right >= 0 && q.right < result.options.length,
      );
      result.right = q.right;
    }
  } else if (kind === "text") {
    check(Array.isArray(q.accepted) && q.accepted.length > 0 && q.accepted.length <= 15);
    result.accepted = q.accepted.map((a) => text(a, 200));
  } else if (kind === "zone") {
    check(
      result.media?.type.startsWith("image/") && q.zone && typeof q.zone === "object",
      "Place une zone sur une photo.",
    );
    const { x, y, r } = q.zone as Input;
    check(typeof x === "number" && x >= 0 && x <= 1 && typeof y === "number" && y >= 0 && y <= 1);
    check(typeof r === "number" && r >= 0.03 && r <= 0.3);
    result.zone = { x, y, r };
  } else {
    result.model = media(q.model);
    check(
      (result.model?.type.startsWith("image/") || !result.model) && (result.model || result.info),
      "Ajoute un modèle ou une explication pour le dessin.",
    );
  }
  return result;
}
function parts(list: Quiz[]) {
  return [
    ...new Set(
      list
        .flatMap((q) => [q.background, ...q.questions.flatMap((item) => [item.media, item.model, item.background])])
        .flatMap((m) => (m ? Array.from({ length: m.parts }, (_, i) => piece(m.id, i)) : [])),
    ),
  ];
}
function display(q: Quiz) {
  return {
    id: q.id,
    version: q.version,
    title: q.title,
    art: q.art,
    published: q.published,
    locked: !!q.guard,
    count: q.questions.length,
    kinds: Array.from(new Set(q.questions.map((x) => x.kind))),
  };
}
function grant(m: Media | null | undefined) {
  return m && { ...m, token: ticket(m.id) };
}
/** Le stockage ne répond pas : le dire avec les mots qui conviennent à ce qui était demandé. */
const whenPaused =
  (message: string) =>
  (e: unknown): never => {
    throw e instanceof StockageIndisponible ? new Problem(message, 503) : e;
  };
const notSaved = whenPaused(
  "Le stockage du site est en pause : rien n’est enregistré pour l’instant. Garde cette page ouverte et réessaie plus tard.",
);
// Un quiz absent de la copie vient peut-être d’être publié, et une liste vide peut dater d’une panne (le stockage
// répondait « introuvable ») : on relit alors, mais une fois par dix secondes et douze fois par heure au plus.
let spare = { hour: 0, left: 0, next: 0 };
function mayReread() {
  const now = Date.now(),
    hour = Math.floor(now / (60 * minute));
  if (spare.hour !== hour) spare = { hour, left: 12, next: 0 };
  if (now < spare.next || !spare.left) return false;
  spare.left--;
  spare.next = now + 10_000;
  return true;
}
async function guardDoor(req: Request) {
  if (await verrouLecture(req)) throw new Problem("Rouvre la page du site pour continuer.", 403);
  const status = await statutRequete(req);
  if (status.ban || status.ombre) throw new Problem("Accès refusé.", 403);
}
// Un morceau ne change jamais : chaque envoi a un nouveau numéro, et write() ne remplace rien.
// Le navigateur qui l’a reçu (avec son ticket) le garde donc un mois ; « private » : aucun cache partagé.
async function mediaPiece(owner: boolean, id: string, i: number, token: unknown) {
  check(uuid.test(id) && Number.isInteger(i) && i >= 0 && i < 20);
  if (!owner && !validTicket(id, token)) throw new Problem("Accès au média expiré. Rouvre le quiz.", 403);
  const data = await read(piece(id, i), true);
  if (!data) throw new Problem("Média introuvable.", 404);
  return new Response(new Uint8Array(data), {
    headers: {
      ...headers,
      "Cache-Control": "private, max-age=2592000, immutable",
      "Content-Type": "application/octet-stream",
    },
  });
}
async function request(req: Request) {
  if (!origineOk(req)) throw new Problem("Requête refusée.", 403);
  const type = req.headers.get("content-type") || "";
  if (Number(req.headers.get("content-length")) > 3145728) throw new Problem("Fichier trop volumineux.", 413);
  await guardDoor(req);
  const owner = isCreator(req);
  if (type === "application/octet-stream") {
    if (!owner) throw new Problem("Reconnecte-toi pour ajouter ce média.", 401);
    const id = req.headers.get("x-media-id") || "",
      idx = Number(req.headers.get("x-part"));
    check(uuid.test(id) && Number.isInteger(idx) && idx >= 0 && idx < 20);
    const bytes = Buffer.from(await req.arrayBuffer());
    check(bytes.length && bytes.length <= 3145728);
    await write(piece(id, idx), bytes).catch(notSaved);
    return json({ saved: true });
  }
  check(type.startsWith("application/json"));
  const body: Input = await req.json().catch(() => null);
  check(body && typeof body === "object");
  const action = body.action;
  if (action === "logout") return json({ owner: false }, 200, { "Set-Cookie": sessionCookie(req, false) });
  if (action === "login") {
    await login(req, body).catch(
      whenPaused("Le stockage du site est en pause : l’espace créateur rouvrira à son retour."),
    );
    return json({ owner: true }, 200, { "Set-Cookie": sessionCookie(req, true) });
  }
  // Les pages ouvertes avant la mise à jour demandent encore leurs médias ainsi.
  if (action === "media") return mediaPiece(owner, text(body.id, 36), Number(body.index), body.token);
  if (!owner && !["list", "open"].includes(String(action))) throw new Problem("Connecte-toi à l’espace créateur.", 401);
  const id = typeof body.id === "string" && uuid.test(body.id) ? body.id : "";
  if (action === "list" || action === "open") {
    const gone = () => new Problem("Ce quiz n’est pas disponible.", 404);
    if (action === "open") {
      if (!id) throw gone();
      if (!owner) refuseBlocked(req, id);
    }
    // Le créateur voit toujours la dernière version ; cinq minutes de retard suffisent aux visiteurs.
    localOnly();
    let quizzes = await index.lire(owner ? 0 : 5 * minute);
    const find = () => quizzes.find((q) => q.id === id && (owner || q.published));
    if (!owner && (id ? !find() : !quizzes.length) && mayReread()) quizzes = await index.lire(10_000);
    if (action === "list") return json({ owner, quizzes: quizzes.filter((q) => owner || q.published).map(display) });
    // Mot de passe posé ou changé, quiz retiré : su en une minute, pas en cinq. (Un numéro inventé ne fait rien relire.)
    if (!owner && find()) quizzes = await index.lire(minute);
    const quiz = find();
    if (!owner && quiz?.guard) {
      throttle(req, quiz.id);
      await unlock(body.password, quiz.guard);
    }
    if (!quiz) throw gone();
    return json({
      ...display(quiz),
      background: grant(quiz.background),
      shade: quiz.shade ?? 55,
      questions: quiz.questions.map((q) => ({
        ...q,
        background: grant(q.background),
        media: grant(q.media),
        model: grant(q.model),
      })),
    });
  }
  if (!owner) throw new Problem("Accès réservé au créateur.", 403);
  check(action === "save" || action === "remove");
  // Tout se vérifie avant de toucher au stockage.
  let item: Quiz | undefined;
  if (action === "save") {
    check(Array.isArray(body.questions) && body.questions.length >= 1 && body.questions.length <= 30);
    const art = Number(body.art);
    check(Number.isInteger(art) && art >= 0 && art < 6);
    item = {
      id: crypto.randomUUID(),
      title: text(body.title, 80),
      published: body.published === true,
      background: photo(body.background),
      shade: typeof body.shade === "number" ? Math.max(25, Math.min(85, Math.round(body.shade))) : 55,
      art,
      guard: body.password ? await lock(body.password) : undefined,
      questions: body.questions.map(question),
      version: crypto.randomUUID(),
    };
  }
  localOnly();
  // Peut être rejoué si un autre enregistrement passe au même moment (lib/registre.ts).
  const { updated, dropped } = await index
    .modifier((quizzes) => {
      const old = quizzes.find((q) => q.id === body.id);
      // L’écriture était bien passée, seule sa réponse s’était perdue.
      if (item && quizzes.some((q) => q.version === item.version)) return { updated: quizzes, dropped: [] };
      if (body.id && (!old || old.version !== body.version))
        throw new Problem("Cette version n’est plus à jour. Rouvre le quiz.", 409);
      check(item || old);
      if (old) quizzes.splice(quizzes.indexOf(old), 1);
      if (item)
        quizzes.unshift({
          ...item,
          id: old?.id ?? item.id,
          guard: item.guard ?? (body.removeLock ? undefined : old?.guard),
        });
      const keep = new Set(parts(quizzes));
      return { updated: quizzes, dropped: parts(old ? [old] : []).filter((p) => !keep.has(p)) };
    })
    .catch(notSaved);
  if (dropped.length) after(() => discard(dropped).catch(() => undefined));
  return json({ owner: true, quizzes: updated.map(display) });
}
function failure(e: unknown) {
  if (e instanceof Problem) return json({ error: e.message }, e.status);
  if (e instanceof StockageIndisponible)
    return json({ error: "Les quiz de Franck sont en pause pour l’instant. Tout le reste du jeu marche." }, 503);
  return json({ error: "Le serveur ne répond pas. Réessaie dans un instant." }, 503);
}
/** Un morceau de média, et rien d’autre. Même porte que le reste ; le ticket est dans un en-tête, jamais dans l’adresse. */
export async function GET(req: Request) {
  try {
    await guardDoor(req);
    const query = new URL(req.url).searchParams;
    return await mediaPiece(
      isCreator(req),
      query.get("media") ?? "",
      Number(query.get("part") || NaN),
      req.headers.get("x-ticket"),
    );
  } catch (e) {
    return failure(e);
  }
}
export async function POST(req: Request) {
  try {
    return await request(req);
  } catch (e) {
    return failure(e);
  }
}
