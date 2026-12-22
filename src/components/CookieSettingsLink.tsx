"use client";

import { CONSENT_KEY, trackingConfigured } from "@/lib/tracking";

/** Lets visitors change their cookie choice. Shown only when analytics or the Pixel is configured. */
export default function CookieSettingsLink() {
  if (!trackingConfigured()) return null;
  return (
    <>
      {" · "}
      <button
        type="button"
        className="linkish"
        onClick={() => {
          try {
            localStorage.removeItem(CONSENT_KEY);
          } catch {
            /* ignore */
          }
          window.location.reload();
        }}
      >
        Cookie settings
      </button>
    </>
  );
}
