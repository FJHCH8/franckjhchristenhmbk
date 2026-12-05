"use client";

import { Erreur } from "@/components/teodor/Erreur";

/** Un bug dans une page : Teodor s'affiche à la place, avec « Réessayer ». */
export default function PageErreur({ retry, reset }: { error: unknown; retry?: () => void; reset?: () => void }) {
  return <Erreur reessayer={() => (retry ?? reset ?? (() => window.location.reload()))()} />;
}
