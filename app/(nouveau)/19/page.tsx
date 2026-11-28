import type { Metadata } from "next";
import { Fil } from "@/components/fil/Fil";

export const metadata: Metadata = { title: { absolute: "Le fil · test 19" }, robots: { index: false, follow: false } };

export default function PageTest19() {
  return <Fil />;
}
