import { Suspense } from "react";
import { Nouveau } from "@/components/nouveau/Nouveau";

export default function Page() {
  return (
    <Suspense>
      <Nouveau vue="accueil" base="/test" version="0.3" ameliore moderne />
    </Suspense>
  );
}
