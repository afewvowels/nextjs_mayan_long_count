import type { Metadata } from "next";
import { Suspense } from "react";
import { Wall } from "@/components/Wall";

export const metadata: Metadata = { title: "Mayan wall clock" };

export default function WallPage() {
  return (
    <Suspense>
      <Wall />
    </Suspense>
  );
}
