"use client";

import { useEffect } from "react";
import { useTraduire } from "@/components/Locale";
import { alerteEas } from "@/components/c34/AlerteEas";

/** Le réseau tombe ou revient pendant la visite : une alerte (rouge, puis verte) le dit. */
export function Reseau() {
  const t = useTraduire();
  useEffect(() => {
    const coupe = () => alerteEas(t("Pas de réseau"), t("Les pages déjà visitées restent lisibles."), "NET-OFF", "rouge");
    const revient = () => alerteEas(t("Réseau rétabli"), t("Tout le site est de nouveau là."), "NET-ON", "vert");
    window.addEventListener("offline", coupe);
    window.addEventListener("online", revient);
    return () => {
      window.removeEventListener("offline", coupe);
      window.removeEventListener("online", revient);
    };
  }, [t]);
  return null;
}
