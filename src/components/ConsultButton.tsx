"use client";

import { CalendarCheck } from "lucide-react";
import { site } from "@/config/site";
import { bookingUrlWithUtms, track } from "@/lib/tracking";

type Props = {
  /** Where on the site the button is, for click reporting (e.g. "chem-hero"). */
  location: string;
  label?: string;
  className?: string;
  icon?: boolean;
};

/**
 * The one booking route for the whole site: Sundeep's Calendly page.
 * Opens Calendly's pop-up on the page when it has loaded; otherwise the link
 * simply opens Calendly in a new tab. A click is reported as a click only:
 * a booking is recorded separately, when Calendly confirms it.
 */
export default function ConsultButton({ location, label = "Book your free consultation", className = "btn btn-accent btn-lg", icon = true }: Props) {
  const base = site.links.bookingUrl;
  if (!base) return null;
  return (
    <a
      className={className}
      href={base}
      target="_blank"
      rel="noopener noreferrer"
      data-cta="consultation"
      onClick={(e) => {
        track("consultation_cta_click", { location }, undefined);
        const url = bookingUrlWithUtms(base);
        if (window.Calendly) {
          e.preventDefault();
          window.Calendly.initPopupWidget({ url });
        } else {
          e.currentTarget.href = url;
        }
      }}
    >
      {icon && <CalendarCheck size={20} aria-hidden="true" />}
      {label}
    </a>
  );
}
