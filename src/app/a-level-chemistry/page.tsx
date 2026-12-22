import type { Metadata } from "next";
import ChemistryLanding from "@/components/ChemistryLanding";

const title = "A-Level Chemistry A/A* Programme (AQA & OCR A) | Accelerate Learning";
const description =
  "Specialist A-Level Chemistry teaching for AQA and OCR A students: weekly 60-minute live online lessons, groups of up to eight, January–June 2027. Book a free consultation with founder Sundeep.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/a-level-chemistry" },
  openGraph: {
    type: "website",
    url: "/a-level-chemistry",
    title: "A-Level Chemistry A/A* Programme | Accelerate Learning",
    description,
    images: [{ url: "/brand/founder-presenting.jpg", width: 890, height: 900, alt: "Sundeep, founder of Accelerate Learning" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/founder-presenting.jpg"] },
};

export default function ChemistryPage() {
  // Netlify adds a "Powered by Netlify" badge bottom-right on free sites: keep the sticky button clear of it.
  return <ChemistryLanding hostBadge={process.env.FORMS_PROVIDER === "netlify"} />;
}
