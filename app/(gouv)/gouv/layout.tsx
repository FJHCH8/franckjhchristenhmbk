import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { Protection } from "@/components/Protection";
import "@/components/teodor/teodor.css";
import "@/components/gouv/gouv.css";

// L'Aube : le programme, sur une mise en page à part (papier ivoire, encre bleu nuit). Non indexée.
const serif = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--g-serif" });
const sans = Inter({ subsets: ["latin", "latin-ext"], weight: ["300", "400", "500", "600"], variable: "--g-sans" });

export const metadata: Metadata = {
  title: { absolute: "L’Aube · Le programme" },
  description: "En France, avec la France et pour la France. Le programme de L’Aube, par Franck J.H. Christen.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover", themeColor: "#0b1730" };

export default function DispositionGouv({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${serif.variable} ${sans.variable} g-corps`}>
        <Protection />
        {children}
      </body>
    </html>
  );
}
