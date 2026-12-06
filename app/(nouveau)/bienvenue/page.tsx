import { redirect } from "next/navigation";

// Bienvenue est la page d'arrivée, à l'adresse /
export default function Page() {
  redirect("/");
}
