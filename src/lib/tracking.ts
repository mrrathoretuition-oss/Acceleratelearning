/**
 * Client-side measurement helpers. Nothing here sends data unless the visitor
 * has accepted cookies AND a GA4 / Meta Pixel ID is configured (see
 * src/config/site.ts → tracking). No personal details are ever sent.
 */
import { site } from "@/config/site";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    Calendly?: { initPopupWidget: (opts: { url: string }) => void };
    dataLayer?: unknown[];
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const STORE_KEY = "al_utm";
export const CONSENT_KEY = "al_cookie_consent";

export const trackingConfigured = () => Boolean(site.tracking.ga4Id || site.tracking.metaPixelId);

/** Saves UTM tags from the landing URL for this browser session (first touch wins). */
export function captureUtms() {
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = q.get(k);
      if (v) found[k] = v.slice(0, 100);
    }
    if (Object.keys(found).length && !sessionStorage.getItem(STORE_KEY)) {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(found));
    }
  } catch {
    /* storage unavailable: ignore */
  }
}

export function getUtms(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

/** Booking link with the visitor's UTM tags passed on to Calendly. */
export function bookingUrlWithUtms(base: string) {
  try {
    const url = new URL(base);
    for (const [k, v] of Object.entries(getUtms())) url.searchParams.set(k, v);
    return url.toString();
  } catch {
    return base;
  }
}

export function hasConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

/**
 * Sends an event to GA4 and/or Meta Pixel if they are loaded (which only
 * happens after consent). `pixel` is the Meta standard event name, if any.
 */
export function track(event: string, params: Record<string, string | number> = {}, pixel?: string) {
  const data = { ...params, ...getUtms() };
  window.gtag?.("event", event, data);
  if (window.fbq) {
    if (pixel) window.fbq("track", pixel, data);
    else window.fbq("trackCustom", event, data);
  }
}
