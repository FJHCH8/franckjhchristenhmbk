import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), display-capture=(), clipboard-read=(), serial=(), bluetooth=(), hid=(), midi=(), xr-spatial-tracking=(), browsing-topics=(), idle-detection=(), local-fonts=(), window-management=()",
  },
  // le site ne s'ouvre pas en fenêtre liée à un autre site, et ne se laisse pas intégrer par un autre site
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
            "img-src 'self' blob: data: https://skies.esac.esa.int",
      "media-src 'self' blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
  },
  ...(process.env.VERCEL
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  // Une seule page 404 pour tout le site (il a plusieurs mises en page racines).
  experimental: { globalNotFound: true },
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // les pages : pas d'entraînement d'IA (les fichiers ont leur propre X-Robots-Tag, posé par lib/fichiers.ts)
      { source: "/((?!media/|audio/|radio/|explorer/|ecritures/|connexion/|fond/|marks/|spirit/).*)", headers: [{ key: "X-Robots-Tag", value: "noai, noimageai" }] },
      // le service worker : toujours la dernière version (jamais gardé en cache par le navigateur)
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] },
    ];
  },
  async rewrites() {
    return [{ source: "/apple-icon", destination: "/apple-icon.png" }];
  },
  async redirects() {
    return [
      // À propos et Contact vivent désormais dans les paramètres.
      { source: "/a-propos", destination: "/?parametres=apropos", permanent: false },
      { source: "/contact", destination: "/?parametres=contact", permanent: false },
      { source: "/odyssee-test", destination: "/", permanent: false },
      { source: "/aakanos/:chemin*", destination: "/projets", permanent: false },
      { source: "/aakanos", destination: "/projets", permanent: false },
      { source: "/nouveau", destination: "/", permanent: false },
      { source: "/boutique", destination: "/pulpys", permanent: true },
      { source: "/19", destination: "/test", permanent: false },
      {
        source: "/:path*",
        has: [{ type: "host", value: "franckjhchristenhmbk.vercel.app" }],
        destination: "https://franckjhchristen.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
