import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "./globals.css";
import { SettingsProvider } from "@/components/Settings";

export const metadata: Metadata = {
  metadataBase: new URL("https://mayanlongcount.com"),
  title: "The Mayan Long Count: today’s date and converter",
  description:
    "Today’s Mayan Long Count date, a live clock in Mayan numerals, and a converter for any date.",
  openGraph: { siteName: "Mayan Long Count", type: "website" },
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
