import { createHmac, randomBytes, scrypt, timingSafeEqual, verify } from "node:crypto";
import { invitationKey } from "./initial";
import { read, write, Problem } from "./store";

const devKey = randomBytes(32).toString("hex");
const cookie = "smv-creator";
const duration = 4 * 3600;
const mac = (text: string, key = process.env.EDIT_SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN || devKey) =>
  createHmac("sha256", key)
    .update("smevaydessi-v1|" + text)
    .digest("hex");
const matches = (a: string, b: string) =>
  /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
function derive(password: unknown, s: string) {
  if (typeof password !== "string" || password.length > 160 || !password)
    throw new Problem("Mot de passe requis.", 401);
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, s, 32, { N: 65536, r: 8, p: 2, maxmem: 128 * 1024 * 1024 }, (e, k) =>
      e ? reject(e) : resolve(k),
    ),
  );
}
export type Lock = { salt: string; hash: string };
export async function lock(password: unknown): Promise<Lock> {
  const s = randomBytes(16).toString("hex");
  return { salt: s, hash: (await derive(password, s)).toString("hex") };
}
export async function unlock(password: unknown, guard: Lock) {
  if (!matches(guard.hash, (await derive(password, guard.salt)).toString("hex")))
    throw new Problem("Mot de passe du quiz incorrect.", 401);
}

const attempts = new Map<string, { count: number; until: number }>();
const visitor = (req: Request, kind: string) =>
  kind + ":" + (req.headers.get("x-forwarded-for")?.split(",")[0] || "local");
const tooMany = () => new Problem("Trop d’essais. Réessaie dans deux minutes.", 429);
/** Huit essais déjà comptés : refus tout de suite, avant de lire quoi que ce soit. Ne compte pas comme un essai. */
export function refuseBlocked(req: Request, kind: string) {
  const item = attempts.get(visitor(req, kind));
  if (item && item.until > Date.now() && item.count >= 8) throw tooMany();
}
export function throttle(req: Request, kind: string) {
  const key = visitor(req, kind);
  const now = Date.now();
  if (attempts.size > 1000) for (const [k, v] of attempts) if (v.until <= now) attempts.delete(k);
  let item = attempts.get(key);
  if (!item || item.until <= now) {
    item = { count: 0, until: now + 120000 };
    attempts.set(key, item);
  }
  if (++item.count > 8) throw tooMany();
}
// Une invitation signée, remise en privé, ne sert qu'à l'initialisation du compte.
// Le dépôt ne contient que la clé publique, indépendante du mot de passe.
// Le sel et l'empreinte de connexion sont créés et conservés dans le stockage privé.
export async function login(req: Request, body: Record<string, unknown>) {
  throttle(req, "owner");
  const file = await read("owner");
  if (file) {
    const guard: Lock = JSON.parse(file.toString());
    const candidate = mac("login|" + (await derive(body.password, guard.salt)).toString("hex"));
    if (body.user !== "fjhc" || !matches(guard.hash, candidate))
      throw new Problem("Identifiant ou mot de passe incorrect.", 401);
    return;
  }
  if (typeof body.setup !== "string" || !/^[a-zA-Z0-9_-]{110}$/.test(body.setup))
    throw new Problem("Pour la première connexion, ouvre le lien créateur privé.", 401);
  const nonce = body.setup.slice(0, 24);
  const signature = Buffer.from(body.setup.slice(24), "base64url");
  const payload = Buffer.concat([Buffer.from("smevaydessi|fjhc|" + nonce + "|"), await derive(body.password, nonce)]);
  if (body.user !== "fjhc" || !verify(null, payload, invitationKey, signature))
    throw new Problem("Vérifie ton identifiant, ton mot de passe et le lien privé.", 401);
  const guard = await lock(body.password);
  guard.hash = mac("login|" + guard.hash);
  await write("owner", Buffer.from(JSON.stringify(guard)));
}
export function sessionCookie(req: Request, active: boolean) {
  const exp = Date.now() + duration * 1000;
  const value = active ? exp + "." + mac("session|" + exp) : "";
  return `${cookie}=${value}; Max-Age=${active ? duration : 0}; Path=/api/smevaydessi; HttpOnly; SameSite=Strict${process.env.VERCEL || req.url.startsWith("https:") ? "; Secure" : ""}`;
}
export function isCreator(req: Request) {
  const token = (req.headers.get("cookie") || "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  if (!token) return false;
  const [exp, signature] = token.split(".");
  return +exp > Date.now() && matches(mac("session|" + exp), signature);
}
export function ticket(id: string) {
  const exp = Date.now() + 4 * 3600000;
  return exp + "." + mac("media|" + id + "|" + exp);
}
export function validTicket(id: string, token: unknown) {
  if (typeof token !== "string") return false;
  const [exp, sig] = token.split(".");
  return +exp > Date.now() && matches(mac("media|" + id + "|" + exp), sig);
}
