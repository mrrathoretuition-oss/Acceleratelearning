import type { Metadata } from "next";
import PrivacyNotice from "@/components/PrivacyNotice";

export const metadata: Metadata = { title: "Privacy notice | Accelerate Learning" };

export default function PrivacyPage() {
  return (
    <main className="wrap pad" style={{ maxWidth: 760 }}>
      <PrivacyNotice />
      <p><a href="/">Back to the programmes</a></p>
    </main>
  );
}
