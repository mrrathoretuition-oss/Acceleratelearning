"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/config/site";
import { captureUtms, CONSENT_KEY, hasConsent, track, trackingConfigured } from "@/lib/tracking";
import PrivacyLink from "./PrivacyLink";

const CALENDLY_JS = "https://assets.calendly.com/assets/external/widget.js";
const CALENDLY_CSS = "https://assets.calendly.com/assets/external/widget.css";

function addScript(src: string, inline?: string) {
  const s = document.createElement("script");
  if (src) {
    s.src = src;
    s.async = true;
  }
  if (inline) s.text = inline;
  document.head.appendChild(s);
}

/** Loads GA4 and Meta Pixel. Only called after the visitor accepts cookies. */
function loadMeasurement() {
  const { ga4Id, metaPixelId } = site.tracking;
  if (ga4Id && !window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", ga4Id, { anonymize_ip: true });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
  }
  if (metaPixelId && !window.fbq) {
    addScript(
      "",
      `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`,
    );
    const fbq = (window as Window).fbq as Window["fbq"];
    fbq?.("init", metaPixelId);
    fbq?.("track", "PageView");
  }
  window.dispatchEvent(new Event("al:measurement-ready"));
}

/** Preloads Calendly's free pop-up widget so booking opens on the page. */
function loadCalendly() {
  if (document.querySelector(`script[src="${CALENDLY_JS}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = CALENDLY_CSS;
  document.head.appendChild(l);
  addScript(CALENDLY_JS);
}

/**
 * Site-wide: saves UTM tags, asks for cookie consent (only if tracking IDs are
 * configured), loads measurement after consent, preloads Calendly, and records
 * a consultation as booked only when Calendly confirms it.
 */
export default function SiteScripts() {
  const [askConsent, setAskConsent] = useState(false);
  const [booked, setBooked] = useState(false);
  const pathname = usePathname();
  const firstPath = useRef(true);

  // Page views for in-site navigation (GA4 enhanced measurement handles its own).
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  useEffect(() => {
    captureUtms();
    if (trackingConfigured()) {
      let choice: string | null = null;
      try {
        choice = localStorage.getItem(CONSENT_KEY);
      } catch {
        /* ignore */
      }
      if (choice === null) setAskConsent(true);
      else if (hasConsent()) loadMeasurement();
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
    if (site.links.bookingUrl) (idle ? idle(loadCalendly) : setTimeout(loadCalendly, 1500));

    // Calendly tells the page when a booking is actually completed.
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com") return;
      const name = (e.data && typeof e.data === "object" && (e.data as { event?: string }).event) || "";
      if (name === "calendly.event_scheduled") {
        track("consultation_booked", { method: "calendly" }, "Schedule");
        setBooked(true);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function decide(granted: boolean) {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
    } catch {
      /* ignore */
    }
    setAskConsent(false);
    if (granted) loadMeasurement();
  }

  return (
    <>
      {booked && (
        <div className="booked-toast" role="status">
          <strong>Your free consultation is booked.</strong>
          <span>Calendly will email you the confirmation and joining details. We look forward to speaking with you.</span>
          <button className="linkish" onClick={() => setBooked(false)}>Close</button>
        </div>
      )}
      {askConsent && (
        <div className="consent" role="dialog" aria-label="Cookie choices">
          <p>
            We&apos;d like to use cookies to measure visits and the success of our adverts (Google Analytics and Meta). They are
            only used if you agree. <PrivacyLink>Privacy notice</PrivacyLink>
          </p>
          <div className="consent-actions">
            <button className="btn btn-outline btn-sm" onClick={() => decide(false)}>Reject</button>
            <button className="btn btn-primary btn-sm" onClick={() => decide(true)}>Accept</button>
          </div>
        </div>
      )}
    </>
  );
}
