"use client";

/**
 * Charge, sans retarder l'affichage, les polices de secours de toutes les écritures (public/ecritures/ecritures.css).
 * La feuille ne fait que décrire les polices : chaque fichier ne se télécharge que si la page contient
 * un caractère de sa tranche (arabe, chinois, cherokee, inuktitut, hiéroglyphes…).
 */
import { useEffect } from "react";
import "@/app/ecritures.css";

export function Ecritures() {
  useEffect(() => {
    if (document.getElementById("fjhc-ecritures")) return;
    const l = document.createElement("link");
    l.id = "fjhc-ecritures";
    l.rel = "stylesheet";
    l.href = "/ecritures/ecritures.css";
    document.head.appendChild(l);
  }, []);
  return null;
}
