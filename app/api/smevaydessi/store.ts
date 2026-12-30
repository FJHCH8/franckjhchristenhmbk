import { get, put, del, BlobPreconditionFailedError } from "@vercel/blob";

export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const directory = "smevaydessi/v1/";
const remote = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const memory = new Map<string, { data: Buffer; etag: string }>();
function localOnly() {
  if (process.env.VERCEL) throw new Problem("Le stockage privé de Smevaydessi est indisponible.", 503);
}
export async function read(path: string) {
  if (!remote()) {
    localOnly();
    return memory.get(path);
  }
  const result = await get(directory + path, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return;
  return { data: Buffer.from(await new Response(result.stream).arrayBuffer()), etag: result.blob.etag };
}
export async function write(path: string, data: Buffer, etag?: string) {
  const conflict = new Problem("Le contenu a changé. Recharge la page avant de réessayer.", 409);
  if (!remote()) {
    localOnly();
    if (memory.get(path)?.etag !== etag) throw conflict;
    memory.set(path, { data, etag: crypto.randomUUID() });
    return;
  }
  try {
    await put(directory + path, data, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: !!etag,
      ifMatch: etag,
      contentType: "application/octet-stream",
    });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (e instanceof Error && /already exists/i.test(e.message)))
      throw conflict;
    throw e;
  }
}
export async function discard(files: string[]) {
  if (!remote()) {
    localOnly();
    files.forEach((key) => memory.delete(key));
    return;
  }
  for (let i = 0; i < files.length; i += 100) await del(files.slice(i, i + 100).map((p) => directory + p));
}
