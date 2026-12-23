import type { Metadata, Viewport } from "next";
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "./globals.css";
import { SettingsProvider } from "@/components/Settings";

export const metadata: Metadata = {
  title: "The Mayan Long Count: today’s date and converter",
  description:
    "Today’s Mayan Long Count date, a live clock in Mayan numerals, and a converter for any date.",
};

export const viewport: Viewport = { themeColor: "#FAF8F3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="paper" suppressHydrationWarning>
      <body>
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}
