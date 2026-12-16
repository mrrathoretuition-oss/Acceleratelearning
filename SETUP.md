# Going live: simple setup (about 5 minutes)

The site runs on Netlify's free plan, and registrations are saved by **Netlify Forms**.
No database, keys or passwords are needed.

## 1. Switch on form saving (once)
1. In Netlify, open the project → **Forms** (left menu).
2. Click **Enable form detection**.
3. Go to **Deploys → Trigger deploy → Deploy project**, and wait until it says **Published**.
4. Back in **Forms**, you should now see a form called **register-interest**.

## 2. Get an email for every registration
1. **Project configuration → Notifications → Emails and webhooks → Form submission notifications**.
2. **Add notification → Email notification**.
3. Event: **New form submission**. Email: `info@accelerate-learning.co.uk`. Form: **register-interest**. Save.

## 3. Test it
1. Open the site, choose a programme, click **Register Your Interest**, and submit a test.
2. In Netlify → **Forms → register-interest** you'll see the submission, with every answer.
3. You can download all registrations as a spreadsheet (CSV) from that page, and delete test entries there.

## Good to know
- Netlify's free plan includes a monthly allowance of form submissions; check **Usage** in Netlify if you get a lot of registrations.
- Parents see a thank-you screen with a reference number. They don't get an automatic email; you reply yourself.
- Track each family's status (contacted, assessed, enrolled…) in the downloaded spreadsheet or your usual system.
- If the form ever fails to save, parents are told clearly and offered Book a Call. Nothing is faked.
- Netlify stores the submissions (on servers that may be outside the UK). Mention Netlify in your privacy notice.

## Before you share the link with parents
- Fill in the privacy notice gaps in `src/config/site.ts` → `privacy` (legal name and address, where data is stored: "Netlify", retention period, sharing with Sikh Warrior Project) and set `isDraft: false`.
- Add your policy wording in `src/config/site.ts` → `policies` (cancellation, holidays, missed sessions, late joining, refunds).
Claude can make both edits for you once you send the wording.

## Optional, later: database + admin page
The code also supports Supabase with a password-protected `/admin` page for statuses and automatic emails (see README). It switches on automatically if `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set in Netlify. You don't need it to launch.
