import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Prospectus from "@/components/Prospectus";
import ChemistryLanding from "@/components/ChemistryLanding";
import { site } from "@/config/site";
import { results } from "@/config/results";

declare const LOGO_DATA_URI: string;
declare const FOUNDER_DATA_URI: string;
declare const TEACHING_DATA_URI: string;
declare const RESULT_DATA_URIS: Record<string, string>;
(site.provider as { logo: string }).logo = LOGO_DATA_URI;
(site.founder as { photo: string | null }).photo = FOUNDER_DATA_URI;
(site.founder as { teachingPhoto: string | null }).teachingPhoto = TEACHING_DATA_URI;
(site.founder as { teachingPhotoWebp: string | null }).teachingPhotoWebp = null;
for (const r of results) r.image = RESULT_DATA_URIS[r.image] ?? r.image;

// Preview only: "#a-level-chemistry" shows the landing page, anything else the homepage.
function App() {
  const read = () => window.location.hash === "#a-level-chemistry";
  const [chem, setChem] = useState(read);
  useEffect(() => {
    // In-page anchors (#faq, #programme…) keep the current page; only the two page hashes switch.
    const on = () => {
      const h = window.location.hash;
      if (h === "#a-level-chemistry" || h === "#home" || h === "") { setChem(read()); window.scrollTo(0, 0); }
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return chem ? <ChemistryLanding hostBadge={false} /> : <Prospectus storage="preview" />;
}

createRoot(document.getElementById("root")!).render(<App />);
