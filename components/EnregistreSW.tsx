"use client";

import { useEffect } from "react";

/** Installe le service worker (public/sw.js) : sans réseau, les pages déjà vues restent lisibles. */
export function EnregistreSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const go = () => void navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
    // après le chargement : l'installation ne ralentit pas l'ouverture du site
    if (document.readyState === "complete") window.setTimeout(go, 1500);
    else window.addEventListener("load", () => window.setTimeout(go, 1500), { once: true });
  }, []);
  return null;
}
