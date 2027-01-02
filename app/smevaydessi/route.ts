import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOIS_SITE } from "@/lib/lois";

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
    "kinds.css",
    "kinds-words.css",
    "kinds-wits.css",
    "kinds-images.css",
    "kinds-reflex.css",
    "editor-kinds.css",
    "scenes.css",
    "buddy.css",
    "laws.css",
    "packs-monde.css",
    "correction.css",
    "domaine.js",
    "weather.js",
    "journey.js",
    "ui.js",
    "kinds.js",
    "kinds-words.js",
    "kinds-wits.js",
    "kinds-images.js",
    "kinds-reflex.js",
    "media.js",
    "editor.js",
    "editor-kinds.js",
    "modes.js",
    "challenges.js",
    "saves.js",
    "peepo.js",
    "costumes.js",
    "buddy.js",
    "scenes.js",
    "laws.js",
    "locker.js",
    "preload.js",
    "packs.js",
    "packs-plus.js",
    "packs-monde.js",
    "endless.js",
    "wonders.js",
    "play.js",
  ];
  const parts = await Promise.all(files.map((name) => readFile(join(folder, name), "utf8")));
  const kind = (end: string) => parts.filter((_, i) => files[i]!.endsWith(end));
  const page = parts[0]!
    .replace("/* STYLE */", () => kind(".css").join("\n"))
    .replace("/* LOIS */", () => JSON.stringify(LOIS_SITE).replace(/</g, "\\u003c"))
    .replace("/* CODE */", () => kind(".js").join("\n;\n"));
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
