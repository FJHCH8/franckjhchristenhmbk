import "@/app/ecritures.css";
import "@/app/verre.css";
import "@/app/ui-verre.css";
import { Ecritures } from "@/components/Ecritures";
import { UI_DU_SITE } from "@/lib/theme";
import { Surligneur } from "@/components/Surligneur";
import type { Metadata, Viewport } from "next";
import { Cascadia_Mono, Chakra_Petch, Share_Tech_Mono, VT323 } from "next/font/google";
import { LocaleProvider } from "@/components/Locale";
import { Page404 } from "@/components/introuvable/Page404";
import { Protection } from "@/components/Protection";
import { FiltreVhs } from "@/components/FiltreVhs";
import { SansRebond } from "@/components/SansRebond";
import { Bannissement } from "@/components/Bannissement";

// La page 404 de tout le site (le site a plusieurs mises en page racines).
const chakra = Chakra_Petch({ subsets: ["latin", "latin-ext"], weight: ["500", "700"], variable: "--p2" });
const mono = Share_Tech_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono" });
// l'allure du nouveau site : titres en pixels, textes en Cascadia Mono
const pixel = VT323({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--m-titre", adjustFontFallback: false });
const cascadia = Cascadia_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--m-texte" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover", themeColor: "#000000" };

export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="de" className={UI_DU_SITE}>
      <body className={`${chakra.variable} ${mono.variable} ${pixel.variable} ${cascadia.variable}`}>
        <Ecritures />
        <Surligneur />
        <Protection />
        <FiltreVhs />
        <SansRebond />
        <Bannissement />
        <LocaleProvider>
          <Page404 />
        </LocaleProvider>
      </body>
    </html>
  );
}
