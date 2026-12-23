import type { Metadata } from "next";
import { Suspense } from "react";
import { Wall } from "@/components/Wall";

export const metadata: Metadata = { title: "Maya wall clock", alternates: { canonical: "/wall" } };

export default function WallPage() {
  return (
    <Suspense>
      <Wall />
    </Suspense>
  );
}
