"use client";

import { useState } from "react";
import { site } from "@/config/site";

/**
 * Opens the configured booking page (e.g. Calendly) in a new tab. If no
 * booking link is configured yet, it explains that call booking is being set
 * up instead of linking anywhere.
 */
export default function BookCallButton({ className = "btn btn-outline" }: { className?: string }) {
  const [showNote, setShowNote] = useState(false);
  const url = site.links.bookingUrl;

  if (url) {
    return (
      <a className={className} href={url} target="_blank" rel="noopener noreferrer">
        Book a Call
      </a>
    );
  }
  return (
    <span className="bookcall-wrap">
      <button type="button" className={className} onClick={() => setShowNote((v) => !v)} aria-expanded={showNote}>
        Book a Call
      </button>
      {showNote && (
        <span className="bookcall-note" role="status">
          Online call booking is being set up. In the meantime, register your interest and choose
          &ldquo;I would like to find out more first&rdquo;, and we will contact you.
          <span className="placeholder"> [Booking link to be configured]</span>
        </span>
      )}
    </span>
  );
}
