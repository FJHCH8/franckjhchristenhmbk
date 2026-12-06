import { redirect } from "next/navigation";

// Bienvenue est maintenant la page d'arrivée, à l'adresse /test
export default function Page() {
  redirect("/test");
}
