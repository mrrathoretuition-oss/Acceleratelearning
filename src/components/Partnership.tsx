/* eslint-disable @next/next/no-img-element */
import { site } from "@/config/site";

/** Accelerate Learning logo on a white card, for the dark hero. Official logo only. */
export default function Partnership() {
  const { provider } = site;
  return (
    <div className="partnership">
      <img src={provider.logo} alt={provider.logoAlt} className="partnership-lead" />
    </div>
  );
}
