import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "./globals.css";
import { SITE } from "@/lib/links";
import { SettingsProvider } from "@/components/Settings";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // The site says "Maya", as scholars do. "Mayan" stays here once because it's what people search for.
  title: "Maya Long Count: today’s date and Mayan calendar converter",
  description:
    "Today’s Maya Long Count date, a live clock in Maya numerals, and a converter for any date.",
  openGraph: { siteName: "Maya Long Count", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FAF8F3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="paper" suppressHydrationWarning>
      <body>
        <SettingsProvider>{children}</SettingsProvider>
        <Analytics />
      </body>
    </html>
  );
}
