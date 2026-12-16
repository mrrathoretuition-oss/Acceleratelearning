# Accelerate Learning: Specialist Academic Programmes (January–June 2027)

An interactive, mobile-first digital prospectus for parents, with a registration-of-interest flow, email notifications and a protected admin view.
Delivered by **Accelerate Learning, in collaboration with Sikh Warrior Project.**

---

> **Live setup (simplest):** on Netlify with no database settings, the register form saves to **Netlify Forms** (`public/__forms.html` defines the form; enable form detection in Netlify). See SETUP.md. Supabase + `/admin` remain available and take over automatically when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set.

## 1. What has been built

| Area | What it does |
|---|---|
| Guided prospectus (`/`) | A gated, step-by-step journey with a progress bar: Welcome → Level (GCSE or A-level) → Programme → Overview → Pathway → Teaching → Pricing. Later steps unlock only once a level and programme are chosen |
| Programme selection | GCSE shows GCSE Mathematics (£18/wk); A-level shows A-level Mathematics and A-level Chemistry (£22/wk). The chosen programme is carried into registration |
| Register early | "Register Your Interest" appears as soon as a programme is chosen: on the overview panel, the top bar and the sticky bottom bar on every later step |
| Reviews | Real Trustpilot reviews quoted word for word (`src/config/reviews.ts`), linked to a programme only when they name that subject; general ones on the welcome screen. TrustScore and link to Trustpilot shown |
| Six-month pathways | Expandable January–June timeline per subject: focus, indicative content, skills, question types, how progress is assessed. Subject-specific for all three |
| Teaching model | "More than just another weekly lesson." Eight elements, described as what the programme is designed to include |
| Pricing | Introduced after the value. Weekly rolling subscription explained; programme terms shown as "To be confirmed before enrolment" |
| Registration | 5-step form (parent, child, support areas, preferences, consent). Programme pre-filled, per-step validation, data kept when going back, loading state, duplicate-submit protection, confirmation screen |
| Book a Call | Opens the configured Calendly (or other) link. Until configured, it explains booking is being set up and points to registration |
| Storage | Supabase (Postgres) with row level security, accessed only from the server |
| Emails | Resend: admin alert + branded parent confirmation. Failures are recorded on the registration and shown in admin; the registration is never lost |
| Admin (`/admin`) | Password-protected. List, filter by programme and status, view full details, update status |

## 2. The parent journey

1. **Welcome** (usually from Instagram, on a phone): both organisations, headline, key facts, the three programmes, general reviews, and "Speak to Us" (Calendly, email, phone).
2. **Level**: GCSE (Years 9–11) or A-level (Years 12–13).
3. **Programme**: only the programmes for that level.
4. **Overview**: aim, subject areas, price panel with Register Your Interest and Book a Call, subject-specific reviews.
5. **Pathway**: expandable January–June timeline.
6. **Teaching**: the eight elements of the programme.
7. **Pricing and next steps**: weekly subscription, terms to be confirmed, what happens after registering.

Back/next controls sit in a sticky bottom bar; completed steps can be revisited from the progress bar.

## 3. Branding and partnership

- Accelerate Learning logo used as supplied (white margins trimmed only): `public/brand/accelerate-learning-logo.png`.
- Colours and fonts taken from Accelerate Learning's existing site (book.accelerate-learning.co.uk): ink `#212A37`, teal `#3FAE9F`, deep teal `#1F7A6F`, amber `#C46A1E`, band `#F1F6F5`; Bricolage Grotesque for headings and Source Sans 3 for text. A blue `#2F6A9C` was added as the A-level Mathematics accent so each programme has its own colour (GCSE teal, A-level Maths blue, Chemistry amber). Tokens are at the top of `src/app/globals.css`.
- Icons: Lucide (open-source line icons).
- Accelerate Learning leads everywhere. Sikh Warrior Project appears in the hero ("in collaboration with"), the "Who runs the programmes" panel, the footer and emails.
- Sikh Warrior Project: official tiger emblem taken unaltered from sikhwarriorproject.com (`public/brand/sikh-warrior-project-logo.png`, 384px, the largest size their site publishes), shown smaller than the Accelerate Learning logo, beside their name. A higher-resolution or vector file from them would be better for print.

## 4. Technology and architecture

- **Next.js 16** (App Router, TypeScript, React 19), plain CSS. Hosts well on **Vercel**.
- **Zod** schema shared by the browser and the server (`src/lib/registration-schema.ts`); the server re-validates everything.
- **Supabase** via its REST API with the service-role key, server-side only (`src/lib/store.ts`).
- **Resend** HTTP API for email (`src/lib/email.ts`).
- Admin auth: password + signed, HTTP-only, SameSite=Strict cookie (8 hours) (`src/lib/admin-auth.ts`).

```
src/config/site.ts          names, links, policies, statuses, day/time options
src/config/programmes.ts    programmes, prices, pathways, registration options
src/components/             Prospectus, RegisterFlow, BookCallButton, Partnership
src/app/api/register/       POST endpoint: validate → save → email → record email outcome
src/app/admin/              admin page + server actions
supabase/schema.sql         table, constraints, indexes, RLS
tests/                      end-to-end and API/admin tests
```

## 5. Registration data handling

- Stored fields: ID, timestamps, programme, parent and student details, working grade, exam board, support areas, comments, preferred days/times, interest level, three consent flags with timestamp and privacy-notice URL, status, email outcomes.
- **Saved before any email is sent.** Email failures are written to `notification_error` and shown as "Email issue" in admin.
- **Duplicates:** each form session has a unique key; double-clicks or retries return the original registration.
- **Access:** RLS is on with no public policies, so the public Supabase key can read nothing. Only the server (service-role key) reads/writes. The admin page is `noindex`, `no-store`, and blocked in `robots.txt`.
- **No personal data in URLs** (admin filters use only programme/status). The API never echoes submitted values. Server logs contain only the registration ID and error text.
- Optional marketing consent is never pre-ticked. A hidden honeypot field filters basic bots.
- No payment is requested. Columns for future Stripe IDs are reserved in the table.

## 6. Integrations still requiring connection

| Integration | Needed for | Status |
|---|---|---|
| Supabase | Storing registrations | Code ready, project not created |
| Resend (+ verified sending domain) | Admin alert and parent confirmation emails | Code ready, account not connected |
| Calendly | Book a Call | Connected: calendly.com/accelerate-learning-info/learn. Shown with a note that parents speak to Sundeep (founder, first-class Master of Chemistry) |
| Privacy notice | Consent step and footer | Built-in DRAFT notice (`src/components/PrivacyNotice.tsx`, also at `/privacy`). Fill in legal name, data region, retention and partner sharing in `site.privacy`, review, then set `isDraft: false` |
| Hosting (Vercel suggested) | Public launch | Not deployed |
| Stripe | Weekly subscriptions after enrolment | Future phase, not built |

## 7. Configuration

1. **Supabase**: create a project (UK/EU region recommended), open SQL editor, run `supabase/schema.sql`. Copy the Project URL and the `service_role` key.
2. **Resend**: create an account, verify your sending domain, create an API key.
3. **Environment variables**: copy `.env.example` to `.env.local` (local) or add them in Vercel → Settings → Environment Variables:
   - `SITE_URL`, `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_PRIVACY_URL`
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`, optional `EMAIL_REPLY_TO`
   - `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (`openssl rand -hex 32`)
4. **Content**: edit `src/config/programmes.ts` (pathways, descriptions, options) and `src/config/site.ts` (partner logo, policy wording). Prices must not change without approval.
5. **Run locally**: `npm install`, then `npm run dev` → http://localhost:3000. For a demo without Supabase set `STORAGE_DRIVER=file` (saves to `.data/`, local demos only).
6. **Deploy**: push to GitHub, import into Vercel, add the env vars, deploy.

If storage isn't configured in production, the form tells parents online registration isn't open yet and that their details were **not** saved. It never pretends.

## 8. Testing results (15 Dec 2026, gated version)

Run with: `BASE_URL=… CHROME_PATH=… ADMIN_PASSWORD=… npm run test:e2e`

- Journey (27 checks, all pass) at 390×844 and 1366×860: steps locked until chosen; GCSE shows only GCSE Maths; A-level shows both A-level programmes; Register visible on overview; Chemistry reviews shown; pathway expands; £22 price; programme pre-filled; step errors; answers kept going back; marketing not pre-ticked; double-click submit stored once; confirmation; no personal data in URL; **no browser console errors**.
- API: 9 checks passed (valid save, duplicate key, wrong year group for programme, invalid email/phone, missing consent, honeypot, unknown programme, low grade accepted).
- Admin: 4 checks passed (login required, wrong password refused, programme filter, status update persists, secure cookie).
- Storage not configured → 503 with honest message. Email provider unreachable → registration still saved and flagged.
- Production build and TypeScript check pass.
- **Not yet tested:** real Supabase and Resend (no accounts connected), real email rendering in mail clients, iOS Safari/Android on physical devices.

## 9. Outstanding decisions before launch

1. Sikh Warrior Project sign-off on how their emblem is used (and a vector file if they have one).
2. Official Accelerate Learning colours and font (if different from those sampled).
3. Approve the draft privacy notice (legal entity name/address, data storage region, retention period, whether anything is shared with Sikh Warrior Project) and an email sending domain.
4. Policies: cancellation notice, school-holiday payments, missed sessions, joining late, refunds.
5. Exam boards to map content to; review of the six-month pathway content by the teaching team.
6. No "Who teaches" section (decided 15 Dec 2026); founder shown beside Book a Call only.
9. Trustpilot reviews: approved for use (15 Dec 2026).
7. Domain/sub-domain for the site and who owns the hosting/Supabase/Resend accounts.
8. Data retention period for registrations that don't proceed (for the privacy notice).
