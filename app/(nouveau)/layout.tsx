import "@/app/ecritures.css";
import "@/app/appui.css";
import "@/app/verre.css";
import { Ecritures } from "@/components/Ecritures";
import { Surligneur } from "@/components/Surligneur";
import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Noto_Sans, Share_Tech_Mono } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { Intro } from "@/components/Intro";
import { localeInitScript } from "@/lib/locale";
import { UI_DU_SITE } from "@/lib/theme";
import { copyrightNotice, DEFAULT_SITE_URL, googleSiteVerification, HOME_DESCRIPTION, PERSON_NAME, structuredData } from "@/lib/site";
import "../(site)/parametres-tactique.css";
import "./intro.css";
import "./panorama.css";
import "./nouveau.css";
// le nouvel UI : en dernier, par-dessus tout le reste
import "@/app/ui-verre.css";
import { Protection } from "@/components/Protection";
import { FiltreVhs } from "@/components/FiltreVhs";
import { SansRebond } from "@/components/SansRebond";
import { LimiteDefile } from "@/components/LimiteDefile";
import { Bannissement } from "@/components/Bannissement";
import { EnregistreSW } from "@/components/EnregistreSW";
import { SessionTemporaire } from "@/components/SessionTemporaire";
import { ChargementPS2 } from "@/components/ChargementPS2";
import { HaloVerre } from "@/components/HaloVerre";

/* Le site Odyssée : interface « tactique » × Metro, fond noir, police Chakra Petch. */
const titre = Chakra_Petch({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--p2" });
const metro = Noto_Sans({ subsets: ["latin", "latin-ext"], weight: ["200", "300", "400", "600"], variable: "--font-noto" });
const mono = Share_Tech_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono" });

const googleVerification = googleSiteVerification();

export const metadata: Metadata = {
  metadataBase: new URL(DEFAULT_SITE_URL),
  title: { absolute: PERSON_NAME },
  description: HOME_DESCRIPTION,
  applicationName: PERSON_NAME,
  authors: [{ name: PERSON_NAME }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_FR", url: "/", title: PERSON_NAME, description: HOME_DESCRIPTION, siteName: PERSON_NAME },
  twitter: { card: "summary_large_image", title: PERSON_NAME, description: HOME_DESCRIPTION },
  icons: {
    icon: [
      { url: "/favicon.ico?v=fjhc1", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon-32.png?v=fjhc1", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png?v=fjhc1", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=fjhc1", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=fjhc1", sizes: "180x180", type: "image/png" }],
    shortcut: [{ url: "/favicon.ico?v=fjhc1", type: "image/x-icon" }],
  },
  robots: { index: true, follow: true },
  other: { copyright: copyrightNotice(), robots: "noai, noimageai" },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover", themeColor: "#000000" };

// L'intro du logo se joue à chaque ouverture (sauf mouvements réduits). La classe d'interface vient de UI_DU_SITE (lib/theme.ts) ;
// ?ui=ancien (corbeille du mode édition, ticket exigé par proxy.ts) : l'ancien UI, sans intro.
// Juste après l'écran d'entrée (accord donné), il ne se rejoue pas : l'écran avait déjà son logo et son chargement.
const introScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var sans=false;try{sans=sessionStorage.getItem("fjhc-sans-intro")==="1";sessionStorage.removeItem("fjhc-sans-intro");}catch(e){}var ancien=/[?&]ui=ancien(&|$)/.test(location.search);d.classList.add(ancien?"ui-ancien":${JSON.stringify(UI_DU_SITE)});var calme=sans||ancien||matchMedia("(prefers-reduced-motion: reduce)").matches;d.classList.add(calme?"intro-vue":"intro-joue");if(!calme)setTimeout(function(){d.classList.remove("intro-joue");},12000);}catch(e){d.classList.add("intro-vue");}})();`;

export default function DispositionOdyssee({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={[titre, metro, mono].map((f) => f.variable).join(" ")}>
        <Ecritures />
        <Surligneur />
        <Protection />
        <FiltreVhs />
        <SansRebond />
        <LimiteDefile />
        <Bannissement />
        <EnregistreSW />
        <Script id="intro-init" strategy="beforeInteractive">
          {introScript}
        </Script>
        <Script id="locale-init" strategy="beforeInteractive">
          {localeInitScript}
        </Script>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <Intro />
        <ChargementPS2 />
        <HaloVerre />
        {children}
        <SessionTemporaire />
      </body>
    </html>
  );
}
