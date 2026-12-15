import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Sans_3 } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

// Brand fonts as used on book.accelerate-learning.co.uk.
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display-face", display: "swap" });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: `${site.programmeTitle} ${site.period} | ${site.provider.name}`,
  description: `${site.hero.supporting} ${site.collaborationLine}`,
  icons: { icon: site.provider.logo },
  openGraph: {
    title: `${site.provider.name}: ${site.programmeTitle}`,
    description: site.hero.headline,
    images: [site.provider.logo],
  },
};

export const viewport: Viewport = { themeColor: "#212A37", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
