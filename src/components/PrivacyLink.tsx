"use client";

import { useEffect, useState } from "react";
import { site } from "@/config/site";
import PrivacyNotice from "./PrivacyNotice";

/** Opens the external privacy notice if one is configured, otherwise the site's own notice in a panel. */
export default function PrivacyLink({ children = "Privacy notice" }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (site.links.privacyPolicyUrl) {
    return <a href={site.links.privacyPolicyUrl} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return (
    <>
      <button type="button" className="linkish" onClick={() => setOpen(true)}>{children}</button>
      {open && (
        <div className="modal modal-top-layer" role="dialog" aria-modal="true" aria-label="Privacy notice">
          <div className="modal-backdrop" onClick={() => setOpen(false)} />
          <div className="modal-panel">
            <div className="modal-top">
              <span className="modal-brand">Privacy notice</span>
              <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close privacy notice">×</button>
            </div>
            <div className="modal-body"><PrivacyNotice /></div>
          </div>
        </div>
      )}
    </>
  );
}
