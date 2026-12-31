import { after } from "next/server";
import { origineOk } from "@/lib/edit/http";
import { verrouLecture } from "@/lib/lecture";
import { statutRequete } from "@/lib/sanctions";
import { login, isCreator, sessionCookie, throttle, ticket, validTicket, lock, unlock, type Lock } from "./auth";
import { read, write, discard, Problem } from "./store";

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
const indexPath = "quizzes.json";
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
function question(input: unknown): Question {
  check(input && typeof input === "object");
  const q = input as Input;
  const kind = text(q.kind, 12);
  check(["choice", "text", "draw", "order", "zone"].includes(kind));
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
  if (kind === "choice" || kind === "order") {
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
async function request(req: Request) {
  if (!origineOk(req)) throw new Problem("Requête refusée.", 403);
  const type = req.headers.get("content-type") || "";
  if (Number(req.headers.get("content-length")) > 3145728) throw new Problem("Fichier trop volumineux.", 413);
  if (await verrouLecture(req)) throw new Problem("Rouvre la page du site pour continuer.", 403);
  const status = await statutRequete(req);
  if (status.ban || status.ombre) throw new Problem("Accès refusé.", 403);
  const owner = isCreator(req);
  if (type === "application/octet-stream") {
    if (!owner) throw new Problem("Reconnecte-toi pour ajouter ce média.", 401);
    const id = req.headers.get("x-media-id") || "",
      idx = Number(req.headers.get("x-part"));
    check(uuid.test(id) && Number.isInteger(idx) && idx >= 0 && idx < 20);
    const bytes = Buffer.from(await req.arrayBuffer());
    check(bytes.length && bytes.length <= 3145728);
    await write(piece(id, idx), bytes);
    return json({ saved: true });
  }
  check(type.startsWith("application/json"));
  const body: Input = await req.json().catch(() => null);
  check(body && typeof body === "object");
  const action = body.action;
  if (action === "logout") return json({ owner: false }, 200, { "Set-Cookie": sessionCookie(req, false) });
  if (action === "login") {
    await login(req, body);
    return json({ owner: true }, 200, { "Set-Cookie": sessionCookie(req, true) });
  }
  if (action === "media") {
    const id = text(body.id, 36),
      i = Number(body.index);
    check(uuid.test(id) && Number.isInteger(i) && i >= 0 && i < 20);
    if (!owner && !validTicket(id, body.token)) throw new Problem("Accès au média expiré. Rouvre le quiz.", 403);
    const p = await read(piece(id, i));
    if (!p) throw new Problem("Média introuvable.", 404);
    return new Response(new Uint8Array(p.data), {
      headers: { ...headers, "Content-Type": "application/octet-stream" },
    });
  }
  if (!owner && !["list", "open"].includes(String(action))) throw new Problem("Connecte-toi à l’espace créateur.", 401);
  const file = await read(indexPath);
  const quizzes: Quiz[] = file ? JSON.parse(file.data.toString()) : [];
  if (action === "list") return json({ owner, quizzes: quizzes.filter((q) => owner || q.published).map(display) });
  const old = quizzes.find((q) => q.id === body.id);
  if (action === "open") {
    if (!old || (!old.published && !owner)) throw new Problem("Ce quiz n’est pas disponible.", 404);
    if (!owner && old.guard) {
      throttle(req, old.id);
      await unlock(body.password, old.guard);
    }
    return json({
      ...display(old),
      background: grant(old.background),
      shade: old.shade ?? 55,
      questions: old.questions.map((q) => ({
        ...q,
        background: grant(q.background),
        media: grant(q.media),
        model: grant(q.model),
      })),
    });
  }
  if (!owner) throw new Problem("Accès réservé au créateur.", 403);
  check(action === "save" || action === "remove");
  if (body.id && (!old || old.version !== body.version))
    throw new Problem("Cette version n’est plus à jour. Rouvre le quiz.", 409);
  const updated = quizzes.filter((q) => q !== old);
  if (action === "save") {
    check(Array.isArray(body.questions) && body.questions.length >= 1 && body.questions.length <= 30);
    const art = Number(body.art);
    check(Number.isInteger(art) && art >= 0 && art < 6);
    const guard = body.password ? await lock(body.password) : body.removeLock ? undefined : old?.guard;
    const item: Quiz = {
      id: old?.id || crypto.randomUUID(),
      title: text(body.title, 80),
      published: body.published === true,
      background: photo(body.background),
      shade: typeof body.shade === "number" ? Math.max(25, Math.min(85, Math.round(body.shade))) : 55,
      art,
      guard,
      questions: body.questions.map(question),
      version: crypto.randomUUID(),
    };
    updated.unshift(item);
  } else check(old);
  await write(indexPath, Buffer.from(JSON.stringify(updated)), file?.etag);
  const keep = new Set(parts(updated)),
    dropped = parts(old ? [old] : []).filter((p) => !keep.has(p));
  if (dropped.length) after(() => discard(dropped).catch(() => undefined));
  return json({ owner: true, quizzes: updated.map(display) });
}
export async function POST(req: Request) {
  try {
    return await request(req);
  } catch (e) {
    return e instanceof Problem
      ? json({ error: e.message }, e.status)
      : json({ error: "Le serveur ne répond pas. Réessaie dans un instant." }, 503);
  }
}
