import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Sans_3 } from "next/font/google";
import { site } from "@/config/site";
import SiteScripts from "@/components/SiteScripts";
import "./globals.css";

// Brand fonts as used on book.accelerate-learning.co.uk.
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display-face", display: "swap" });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "A-Level Chemistry A/A* Programme (AQA & OCR A) | Accelerate Learning",
  description:
    "Specialist A-Level Chemistry teaching for AQA and OCR A students, plus GCSE and A-level Mathematics programmes. Live online, small groups, January–June 2027. Book a free consultation.",
  icons: { icon: site.provider.logo },
  openGraph: {
    type: "website",
    title: "Accelerate Learning: Specialist Academic Programmes",
    description: "Helping A-Level Chemistry students reach A/A* potential. Book a free consultation with founder Sundeep.",
    images: [{ url: "/brand/founder-presenting.jpg", width: 890, height: 900, alt: "Sundeep, founder of Accelerate Learning" }],
  },
};

export const viewport: Viewport = { themeColor: "#212A37", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <SiteScripts />
      </body>
    </html>
  );
}
