import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Thekenmeister", template: "%s | Thekenmeister" },
  description:
    "Das Spaß-Tool für Vereinsturniere: Live-Ranking, welche Mannschaft die meisten Stubbis zapft. Präsentiert von Rheinschleife Digital.",
  openGraph: {
    title: "Thekenmeister",
    description: "Live-Ranking an der Theke für Vereinsturniere. Präsentiert von Rheinschleife Digital.",
    locale: "de_DE",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
