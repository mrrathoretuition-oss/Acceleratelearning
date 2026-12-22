/**
 * Site-wide configuration.
 *
 * Everything a non-developer may need to change before launch lives here or in
 * programmes.ts. Values set to `null` are NOT yet confirmed: the site shows a
 * clearly marked placeholder for them and they are listed on the launch
 * checklist in README.md.
 */

export const site = {
  provider: {
    name: "Accelerate Learning",
    logo: "/brand/accelerate-learning-logo.png",
    logoAlt: "Accelerate Learning",
  },

  programmeTitle: "Specialist Academic Programmes",
  period: "January–June 2027",

  hero: {
    // Homepage features A-Level Chemistry (Sundeep's brief, 22 Dec 2026).
    headline: "Helping A-Level Chemistry Students Reach A/A* Potential",
    supporting:
      "Specialist A-Level Chemistry teaching for AQA and OCR A students. Build subject understanding, strengthen exam technique and develop confidence.",
  },

  // Public contact details shown to parents.
  contact: {
    email: "info@accelerate-learning.co.uk",
    phone: "07411 945586",
    phoneHref: "+447411945586",
  },

  // Who parents speak to when they book a call. Wording taken from
  // book.accelerate-learning.co.uk; confirmed for use by Sundeep (15 Dec 2026).
  founder: {
    name: "Sundeep",
    role: "Founder, Accelerate Learning",
    photo: "/brand/founder-sundeep.jpg" as string | null, // from book.accelerate-learning.co.uk
    /** Real, unedited photo of Sundeep presenting (supplied by Sundeep). It is from a talk, not a lesson: never caption it as a Chemistry lesson. */
    teachingPhoto: "/brand/founder-presenting.jpg" as string | null,
    teachingPhotoWebp: "/brand/founder-presenting.webp" as string | null,
    teachingCaption: "Sundeep presenting to a live audience",
    // Wording supplied by Sundeep (15 Dec 2026).
    credentials: [
      "First-class Master's in Chemistry with Mathematics",
      "AI specialist in education and developer of ChemMark AI",
      "Has taught over 300 students",
    ],
    callLine: "When you book a call, you'll speak to Sundeep, the founder of Accelerate Learning.",
  },

  // Accelerate Learning social profiles.
  social: [
    { label: "Instagram", handle: "@acceleratelearning_", url: "https://www.instagram.com/acceleratelearning_/" },
    { label: "TikTok", handle: "@acceleratelearning", url: "https://www.tiktok.com/@acceleratelearning" },
  ],

  /**
   * Advertising and analytics. Leave empty until you have real IDs: add them
   * in Netlify → Environment variables, then redeploy. Scripts only load after
   * a visitor accepts cookies.
   */
  tracking: {
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "", // e.g. G-XXXXXXXXXX
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "", // numeric Pixel ID
  },

  links: {
    // Calendly (or other) booking page. null = not yet configured.
    bookingUrl: (process.env.NEXT_PUBLIC_BOOKING_URL || "https://calendly.com/accelerate-learning-info/learn") as string | null,
    // External privacy notice, if you have one elsewhere. When null, the
    // site's own notice (src/components/PrivacyNotice.tsx, also at /privacy) is used.
    privacyPolicyUrl: (process.env.NEXT_PUBLIC_PRIVACY_URL || null) as string | null,
  },

  /** Details for the built-in privacy notice. null = shown as a marked placeholder. */
  privacy: {
    isDraft: true,
    lastUpdated: "15 December 2026",
    legalName: null as string | null,
    dataLocation: null as string | null,
    retention: null as string | null,
  },

  /**
   * Programme policies. Each must be confirmed before launch. While a value is
   * null the site says it will be confirmed before enrolment; nothing is
   * invented.
   */
  policies: [
    { key: "cancellation", label: "Cancellation notice", text: null as string | null },
    { key: "holidays", label: "School holiday payments", text: null as string | null },
    { key: "missed", label: "Missed sessions", text: null as string | null },
    { key: "lateJoining", label: "Joining after the programme starts", text: null as string | null },
    { key: "refunds", label: "Refund arrangements", text: null as string | null },
  ],
} as const;

export const registrationStatuses = [
  "New enquiry",
  "Contacted",
  "Baseline assessment required",
  "Assessment completed",
  "Group allocated",
  "Enrolment confirmed",
  "Not proceeding",
] as const;

export type RegistrationStatus = (typeof registrationStatuses)[number];

export const teachingDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "Flexible",
] as const;

export const teachingTimes = ["After school", "Early evening", "Later evening", "Weekend", "Flexible"] as const;

export const interestLevels = [
  "Yes, we are interested.",
  "I would like to find out more first.",
] as const;
