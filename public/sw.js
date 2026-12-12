/*
 * Le service worker du site : quand le réseau tombe, les pages déjà visitées restent lisibles et, pour les autres,
 * la page « Pas de réseau » (public/hors-ligne.html) s'affiche. En ligne, rien ne change : les pages viennent
 * toujours du réseau d'abord (les bans, la maintenance et les nouveautés passent comme avant).
 */
const VERSION = "fjhc-1";
const PAGES = `${VERSION}-pages`;
const STATIQUE = `${VERSION}-statique`;
const IMAGES = `${VERSION}-images`;
const BASE = `${VERSION}-base`;
const HORS_LIGNE = "/hors-ligne.html";
const ESSENTIEL = [HORS_LIGNE, "/hors-ligne/vt323.woff2", "/hors-ligne/cascadia.woff2", "/icon-192.png"];
/** les pages du site, gardées dès l'installation pour être lisibles hors ligne */
const SITE = ["/", "/bienvenue", "/qui-suis-je", "/projets", "/etoiles", "/outils", "/pulpys"];
/** jamais gardées : l'édition, le ban, l'API */
const JAMAIS = /^\/(edition|banni|api|test)(\/|$)/;
const MAX_IMAGES = 80;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await (await caches.open(BASE)).addAll(ESSENTIEL);
      const c = await caches.open(STATIQUE);
      // les pages, et les scripts et styles qu'elles chargent : au mieux (une page qui ne répond pas
      // n'empêche pas l'installation)
      const p = await caches.open(PAGES);
      const fichiers = new Set();
      await Promise.all(
        SITE.map((u) =>
          fetch(u, { credentials: "same-origin" })
            .then(async (r) => {
              if (!r.ok || r.redirected) return;
              const html = await r.clone().text();
              for (const m of html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) fichiers.add(m[0]);
              await p.put(u, r);
            })
            .catch(() => undefined),
        ),
      );
      await Promise.all([...fichiers].map((f) => c.add(f).catch(() => undefined)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const noms = await caches.keys();
      await Promise.all(noms.filter((n) => !n.startsWith(`${VERSION}-`)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

async function rogner(nom, max) {
  const c = await caches.open(nom);
  const cles = await c.keys();
  for (let i = 0; i < cles.length - max; i++) await c.delete(cles[i]);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || JAMAIS.test(url.pathname)) return;

  // une page : le réseau d'abord ; sans réseau, la copie gardée, sinon « Pas de réseau »
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok && r.type === "basic" && !r.redirected && !(r.headers.get("cache-control") || "").includes("no-store")) {
            const copie = r.clone();
            event.waitUntil(caches.open(PAGES).then((c) => c.put(url.pathname, copie)));
          }
          return r;
        } catch {
          const p = await caches.open(PAGES);
          return (await p.match(url.pathname)) || (await caches.match(HORS_LIGNE)) || new Response("Pas de réseau", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
        }
      })(),
    );
    return;
  }

  // les fichiers du site (scripts, styles, polices) ne changent jamais à une même adresse : le cache d'abord
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/hors-ligne/")) {
    event.respondWith(
      caches.match(req).then(
        (trouve) =>
          trouve ||
          fetch(req).then((r) => {
            if (r.ok) {
              const copie = r.clone();
              event.waitUntil(
                caches
                  .open(STATIQUE)
                  .then((c) => c.put(req, copie))
                  .then(() => rogner(STATIQUE, 400)),
              );
            }
            return r;
          }),
      ),
    );
    return;
  }

  // les images : le réseau d'abord, la copie si le réseau manque (les vidéos et les sons ne sont pas gardés)
  if (req.destination === "image") {
    event.respondWith(
      fetch(req)
        .then((r) => {
          if (r.ok && r.type === "basic") {
            const copie = r.clone();
            event.waitUntil(
              caches
                .open(IMAGES)
                .then((c) => c.put(req, copie))
                .then(() => rogner(IMAGES, MAX_IMAGES)),
            );
          }
          return r;
        })
        .catch(() => caches.match(req).then((t) => t || Response.error())),
    );
  }
});
