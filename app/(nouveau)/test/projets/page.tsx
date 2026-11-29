import { Suspense } from "react";
import { Nouveau } from "@/components/nouveau/Nouveau";
import "@/components/nouveau/ody3.css";

export default function Page() {
  return (
    <Suspense>
      <Nouveau vue="projets" base="/test" version="0.3" moderne />
    </Suspense>
  );
}
