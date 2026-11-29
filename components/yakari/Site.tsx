"use client";

/**
 * Le cadre du site test Yakari : noir profond, ciel qui dérive, le logo Yakari en haut,
 * Teodor qui t'accompagne en bas de chaque page, et la barre de navigation.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { LogoYakari } from "@/components/LogoYakari";
import { Teodor, type Humeur } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import "./yakari.css";

const ONGLETS: { href: string; nom: string; signe: string; humeur: Humeur }[] = [
  { href: "/test", nom: "Start", signe: "◦", humeur: "joie" },
  { href: "/test/wer", nom: "Wer", signe: "✦", humeur: "curieux" },
  { href: "/test/projekte", nom: "Projekte", signe: "◇", humeur: "surpris" },
  { href: "/test/ereignisse", nom: "Ereignisse", signe: "★", humeur: "pensif" },
  { href: "/test/mehr", nom: "Mehr", signe: "⚙", humeur: "joie" },
];

function Cadre({ children }: { children: ReactNode }) {
  const t = useTraduire();
  const chemin = usePathname();
  const actif = ONGLETS.find((o) => o.href === chemin) ?? ONGLETS[0]!;
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    window.scrollTo({ top: 0 });
  }, [chemin]);
  return (
    <div className="yk">
      <div className="yk-ciel yk-ciel-a" aria-hidden="true" />
      <div className="yk-ciel yk-ciel-b" aria-hidden="true" />
      <header className="yk-haut">
        <Link href="/test" className="yk-marque" aria-label="Yakari">
          <LogoYakari className="yk-cheval" />
          <span>YAKARI</span>
        </Link>
        <span className="yk-version">1.0 · TEST</span>
      </header>
      <main className="yk-page" key={chemin}>
        {children}
      </main>
      <div className="yk-compagnon" aria-hidden="true">
        <Teodor humeur={actif.humeur} ouverture={false} />
      </div>
      <nav className="yk-barre" aria-label={t("Menu")}>
        {ONGLETS.map((o) => (
          <Link key={o.href} href={o.href} className={o.href === actif.href ? "on" : undefined}>
            <b aria-hidden="true">{o.signe}</b>
            {o.nom.toUpperCase()}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function SiteYakari({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <Cadre>{children}</Cadre>
    </LocaleProvider>
  );
}
