import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Le jeu conserve son document plein écran et passe par le proxy habituel du site.
export const dynamic = "force-static";

export async function GET() {
  const html = await readFile(join(process.cwd(), "app/obaytar/jeu.html"), "utf8");
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
