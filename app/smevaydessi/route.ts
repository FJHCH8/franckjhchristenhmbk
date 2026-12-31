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
    "player.css",
    "site.css",
    "modes.css",
    "peepo.css",
    "packs.css",
    "domaine.js",
    "weather.js",
    "journey.js",
    "ui.js",
    "media.js",
    "editor.js",
    "modes.js",
    "challenges.js",
    "saves.js",
    "peepo.js",
    "costumes.js",
    "locker.js",
    "preload.js",
    "packs.js",
    "wonders.js",
    "play.js",
  ];
  const [html, css, palace, player, site, modes, peepo, packs, ...scripts] = await Promise.all(
    files.map((name) => readFile(join(folder, name), "utf8")),
  );
  const page = html
    .replace("/* STYLE */", () => [css, palace, player, site, modes, peepo, packs].join("\n"))
    .replace("/* CODE */", () => scripts.join("\n;\n"));
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
