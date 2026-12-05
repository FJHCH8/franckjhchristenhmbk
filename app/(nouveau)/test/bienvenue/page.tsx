import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="bienvenue" base="/test" />
    </Suspense>
  );
}
