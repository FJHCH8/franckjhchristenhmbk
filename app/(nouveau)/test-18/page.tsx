import type { Metadata } from "next";
import { Test18 } from "@/components/teodor/Test18";

export const metadata: Metadata = { title: { absolute: "Test 18 · Teodor" }, robots: { index: false, follow: false } };

export default function PageTest18() {
  return <Test18 />;
}
