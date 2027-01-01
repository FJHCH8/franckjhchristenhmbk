import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOIS_SITE } from "@/lib/lois";
import { LANGUES_ETRANGERES, traduire } from "@/lib/traductions";
import { TEXTES } from "./textes";

// « Лагўар ебелатисган де? », le jeu du hasard qui aide à choisir. Un document indépendant, comme Obaytar et
// Smevaydessi, avec le proxy habituel du site. Les lois du site sont celles de Smevaydessi, lues à la même source.
export const dynamic = "force-static";

export async function GET() {
  const lire = (...chemin: string[]) => readFile(join(process.cwd(), "app", ...chemin), "utf8");
  const [page, style, loisCss, scene, sons, lois, jeu] = await Promise.all([
    lire("choisir", "index.html"),
    lire("choisir", "style.css"),
    lire("smevaydessi", "laws.css"),
    lire("choisir", "scene.js"),
    lire("choisir", "sons.js"),
    lire("smevaydessi", "laws.js"),
    lire("choisir", "jeu.js"),
  ]);
  const json = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c");
  const mots = Object.fromEntries(
    LANGUES_ETRANGERES.map((l) => [l, Object.fromEntries(TEXTES.map((fr) => [fr, traduire(fr, l)]))]),
  );
  const sortie = page
    .replace("/* STYLE */", () => `${loisCss}\n${style}`)
    .replace("/* LOIS */", () => json(LOIS_SITE))
    .replace("/* MOTS */", () => json(mots))
    .replace("/* CODE */", () => [scene, sons, lois, jeu].join("\n;\n"));
  return new Response(sortie, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
