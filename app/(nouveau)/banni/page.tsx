import type { Metadata } from "next";
import { headers } from "next/headers";
import { Banni } from "@/components/teodor/Banni";
import { PosteBloque } from "@/components/spirit/PosteBloque";

/** un ordinateur fermé par Spirit Security : la page Spirit Security, et non la page de ban (cause posée par proxy.ts) */
async function ordinateur() {
  return (await headers()).get("x-fjhc-cause") === "ordinateur";
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: { absolute: (await ordinateur()) ? "Spirit Security" : "Dommage." }, robots: { index: false, follow: false } };
}

export default async function PageBanni() {
  return (await ordinateur()) ? <PosteBloque /> : <Banni />;
}
