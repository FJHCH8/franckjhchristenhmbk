import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Même entrée que pour Obaytar. Document indépendant, avec le proxy habituel du site.
export const dynamic = "force-static";

export async function GET() {
  const folder = join(process.cwd(), "app/smevaydessi");
  const [html, css, ui, editor, game] = await Promise.all([
    readFile(join(folder, "index.html"), "utf8"),
    readFile(join(folder, "style.css"), "utf8"),
    readFile(join(folder, "ui.js"), "utf8"),
    readFile(join(folder, "editor.js"), "utf8"),
    readFile(join(folder, "play.js"), "utf8"),
  ]);
  const page = html.replace("/* STYLE */", () => css).replace("/* CODE */", () => [ui, editor, game].join("\n;\n"));
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
