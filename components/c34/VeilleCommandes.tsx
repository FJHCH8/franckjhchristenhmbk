"use client";

import { useEffect } from "react";
import { useTraduire } from "@/components/Locale";
import { alerteEas } from "@/components/c34/AlerteEas";
import { DERNIERE, ecrireSuivis, ETAPES, lireSuivis, type SuiviPublic } from "@/lib/commandes";

/**
 * Les commandes de cet appareil : à chaque visite (une fois par ouverture du site), on regarde si Franck les a
 * fait avancer. Une étape nouvelle ? Une alerte la montre (« Commande N° 4821 · Payée »), où que l'on soit.
 */
export function VeilleCommandes() {
  const t = useTraduire();
  useEffect(() => {
    try {
      if (sessionStorage.getItem("pulpys-veille")) return;
    } catch {
      /* navigation privée : on regarde quand même */
    }
    const miens = lireSuivis().filter((m) => !m.annulee && m.vu < DERNIERE);
    if (!miens.length) return;
    const id = window.setTimeout(() => {
      try {
        sessionStorage.setItem("pulpys-veille", "1");
      } catch {}
      fetch(`/api/commandes?codes=${encodeURIComponent(miens.map((m) => m.code).join(","))}`, { credentials: "same-origin" })
        .then((r) => r.json())
        .then((d: { commandes?: SuiviPublic[] }) => {
          const l = d.commandes ?? [];
          const changees = l.filter((c) => {
            const m = miens.find((x) => x.code === c.code);
            return m && (c.etape > m.vu || c.annulee);
          });
          if (!changees.length) return;
          // la plus avancée d'abord (une seule alerte à la fois)
          const c = changees.sort((a, b) => b.etape - a.etape)[0]!;
          alerteEas(`${t("Commande")} N° ${c.numero}`, c.annulee ? t("Annulée") : t(ETAPES[c.etape] ?? ""), "PLP-SUI", c.annulee ? "rouge" : "vert");
          ecrireSuivis(lireSuivis().map((m) => {
            const x = l.find((y) => y.code === m.code);
            return x ? { code: m.code, vu: x.etape, annulee: x.annulee } : m;
          }));
        })
        .catch(() => undefined);
    }, 3500);
    return () => window.clearTimeout(id);
  }, [t]);
  return null;
}
