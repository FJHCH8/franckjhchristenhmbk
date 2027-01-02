// Le compte du créateur et les morceaux de médias. La liste des quiz, elle, passe par lib/registre.ts.
import { get, put, del } from "@vercel/blob";
import { stockageEnLigne as remote, StockageIndisponible } from "@/lib/registre";

export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export const directory = "smevaydessi/v1/";
const memory = new Map<string, Buffer>();
/** Sans jeton : permis sur l’ordinateur de travail seulement (en ligne, avec le jeton, rien à redire). */
export function localOnly() {
  if (process.env.VERCEL && !remote()) throw new Problem("Le stockage privé de Smevaydessi est indisponible.", 503);
}
const taken = () => new Problem("Le contenu a changé. Recharge la page avant de réessayer.", 409);
// Après un refus, le stockage n’est plus demandé pendant 5 s, 20 s, 80 s, puis 5 minutes.
let refusals = 0,
  restUntil = 0;
async function ask<T>(wait: number, task: (signal: AbortSignal) => Promise<T>): Promise<T> {
  if (Date.now() < restUntil) throw new StockageIndisponible();
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), wait);
  try {
    const result = await task(stop.signal);
    refusals = 0;
    return result;
  } catch (e) {
    if (e instanceof Error && /already exists/i.test(e.message)) throw taken();
    if (Date.now() >= restUntil) restUntil = Date.now() + Math.min(5_000 * 4 ** refusals++, 300_000);
    throw new StockageIndisponible();
  } finally {
    clearTimeout(timer);
  }
}
/** fixed : ce fichier ne change jamais, le cache de Vercel Blob peut répondre à la place du stockage. */
export async function read(path: string, fixed = false): Promise<Buffer | undefined> {
  if (!remote()) {
    localOnly();
    return memory.get(path);
  }
  return ask(20_000, async (abortSignal) => {
    const result = await get(directory + path, { access: "private", useCache: fixed, abortSignal });
    if (result?.stream) return Buffer.from(await new Response(result.stream).arrayBuffer());
  });
}
/** Crée un fichier. Un fichier qui existe déjà n’est jamais remplacé. */
export async function write(path: string, data: Buffer) {
  if (!remote()) {
    localOnly();
    if (memory.has(path)) throw taken();
    memory.set(path, data);
    return;
  }
  await ask(40_000, (abortSignal) =>
    put(directory + path, data, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/octet-stream",
      abortSignal,
    }),
  );
}
export async function discard(files: string[]) {
  if (!remote()) {
    localOnly();
    files.forEach((key) => memory.delete(key));
    return;
  }
  for (let i = 0; i < files.length; i += 100) await del(files.slice(i, i + 100).map((p) => directory + p));
}
