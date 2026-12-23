import type { Metadata } from "next";
import Link from "next/link";
import { LongCountRow } from "@/components/DateArt";
import { CORRELATION, mayanDay } from "@/lib/mayan";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="missing hero">
      <LongCountRow date={mayanDay(CORRELATION)} />
      <h1>404: Page not found</h1>
      <p>Nothing has been counted here yet. Check the address, or start again from today.</p>
      <p><Link href="/">See today’s date</Link></p>
    </main>
  );
}
