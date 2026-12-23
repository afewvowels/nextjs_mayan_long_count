import type { Metadata } from "next";
import { Plate } from "@/components/Plate";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <Plate />;
}
