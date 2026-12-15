import { createRoot } from "react-dom/client";
import Prospectus from "@/components/Prospectus";
import { site } from "@/config/site";

declare const LOGO_DATA_URI: string;
declare const PARTNER_LOGO_DATA_URI: string;
declare const FOUNDER_DATA_URI: string;
(site.provider as { logo: string }).logo = LOGO_DATA_URI;
(site.partner as { logo: string | null }).logo = PARTNER_LOGO_DATA_URI;
(site.founder as { photo: string | null }).photo = FOUNDER_DATA_URI;

createRoot(document.getElementById("root")!).render(<Prospectus storage="preview" />);
