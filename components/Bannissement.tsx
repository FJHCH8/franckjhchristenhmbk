"use client";

/**
 * Le garde du bannissement, sur toutes les pages : un visiteur déjà banni qui a effacé ses cookies (mais pas le
 * stockage du navigateur) retrouve son numéro de dossier, et le site le renvoie sur la page de ban.
 */
import { useEffect } from "react";

const CLE = "fjhc-ban";
const FORMAT = /^FJ-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

export function Bannissement() {
  useEffect(() => {
    let numero: string | null = null;
    try {
      numero = localStorage.getItem(CLE);
    } catch {
      return;
    }
    if (!numero || !FORMAT.test(numero)) return;
    if (document.cookie.split("; ").some((c) => c === `${CLE}=${numero}`)) return;
    document.cookie = `${CLE}=${numero}; path=/; max-age=${400 * 24 * 3600}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    location.replace("/banni");
  }, []);
  return null;
}
