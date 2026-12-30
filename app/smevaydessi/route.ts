import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Même entrée que pour Obaytar. Document indépendant, avec le proxy habituel du site.
export const dynamic = "force-static";

export async function GET() {
  const folder = join(process.cwd(), "app/smevaydessi");
  const files = [
    "index.html",
    "style.css",
    "palace.css",
    "surfaces.js",
    "castle.js",
    "render.js",
    "journey.js",
    "ui.js",
    "editor.js",
    "play.js",
  ];
  const [html, css, palace, ...scripts] = await Promise.all(files.map((name) => readFile(join(folder, name), "utf8")));
  const page = html
    .replace("/* STYLE */", () => css + "\n" + palace)
    .replace("/* CODE */", () => scripts.join("\n;\n"));
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
