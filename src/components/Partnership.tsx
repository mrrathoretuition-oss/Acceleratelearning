/* eslint-disable @next/next/no-img-element */
import { site } from "@/config/site";

/** Lead brand first, partner second. Official logos only: no stand-ins. */
export default function Partnership() {
  const { provider, partner } = site;
  return (
    <div className="partnership" aria-label={site.collaborationLine}>
      <img src={provider.logo} alt={provider.logoAlt} className="partnership-lead" />
      <div className="partnership-with">
        <span className="partnership-label">in collaboration with</span>
        <span className="partnership-partner-row">
          {partner.logo && <img src={partner.logo} alt="" className="partnership-partner" />}
          <span className="partnership-name">{partner.name}</span>
        </span>
      </div>
    </div>
  );
}
