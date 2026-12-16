import { createRoot } from "react-dom/client";
import Prospectus from "@/components/Prospectus";
import { site } from "@/config/site";
import { results } from "@/config/results";

declare const LOGO_DATA_URI: string;
declare const PARTNER_LOGO_DATA_URI: string;
declare const FOUNDER_DATA_URI: string;
declare const TEACHING_DATA_URI: string;
declare const RESULT_DATA_URIS: Record<string, string>;
(site.provider as { logo: string }).logo = LOGO_DATA_URI;
(site.partner as { logo: string | null }).logo = PARTNER_LOGO_DATA_URI;
(site.founder as { photo: string | null }).photo = FOUNDER_DATA_URI;
(site.founder as { teachingPhoto: string | null }).teachingPhoto = TEACHING_DATA_URI;
for (const r of results) r.image = RESULT_DATA_URIS[r.image] ?? r.image;

createRoot(document.getElementById("root")!).render(<Prospectus storage="preview" />);
