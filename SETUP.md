# Going live: step-by-step setup (about 15–20 minutes)

Everything is free to start. You only need a web browser. Keep this page open and work down it.
Keys you create are secret: paste them only into Netlify (step 4), never into chat or email.

## 1. GitHub (where the code lives)
1. Go to https://github.com/new
2. Repository name: `acceleratelearning`. Choose **Private**. Leave everything else unticked. Click **Create repository**.
3. Make sure Claude can access it: https://github.com/apps/claude/installations/select_target → your account → **Only select repositories** → add `acceleratelearning` → Save.
4. Tell Claude it's done. Claude uploads the code.

## 2. Supabase (the secure database that stores registrations)
1. Sign up at https://supabase.com (use "Continue with GitHub").
2. **New project**. Name: `accelerate-learning`. Set a strong database password (save it in your password manager). Region: **London (eu-west-2)**. Create.
3. When it's ready, open **SQL Editor** → **New query**. Open the file `supabase/schema.sql` from the GitHub repo, copy all of it, paste it in, click **Run**. You should see "Success".
4. Open **Project Settings → API** (or **Data API**). Keep this tab open: you need the **Project URL** and the **service_role** secret key in step 4.

## 3. Resend (sends the confirmation and alert emails), optional on day one
Registrations are saved even without this; emails just won't send until it's set up.
1. Sign up at https://resend.com.
2. **Domains → Add domain** → `accelerate-learning.co.uk`. Add the DNS records it shows at wherever your domain is managed, then click **Verify**.
3. **API Keys → Create API key** (Sending access). Copy it for step 4.

## 4. Netlify (puts the site on the internet, free plan allows business use)
1. Sign up at https://app.netlify.com/signup with **GitHub**.
2. **Add new project → Import an existing project → GitHub** → pick `acceleratelearning`. Netlify detects Next.js by itself; leave the build settings as they are.
3. Before deploying, click **Add environment variables** (or later: **Project configuration → Environment variables**) and add each of these (name on the left, value on the right):

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project URL from Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role (secret) key from Supabase |
| `ADMIN_PASSWORD` | a strong password you'll use to open the admin page |
| `ADMIN_SESSION_SECRET` | any long random text, at least 32 characters (a password manager can generate one) |
| `ADMIN_NOTIFICATION_EMAIL` | info@accelerate-learning.co.uk |
| `EMAIL_REPLY_TO` | info@accelerate-learning.co.uk |
| `RESEND_API_KEY` | from Resend (skip if not done yet) |
| `EMAIL_FROM` | `Accelerate Learning <programmes@accelerate-learning.co.uk>` (only after the domain is verified in Resend) |
| `SITE_URL` | your site address, e.g. `https://programmes.accelerate-learning.co.uk` (add after step 5 if unsure) |

4. Click **Deploy**. After a couple of minutes you get a link like `something.netlify.app`. You can rename it under **Project configuration → Change project name**.
5. If you add or change a variable later: **Deploys → Trigger deploy → Deploy project** so it takes effect.

## 5. Your own web address (optional)
In Netlify → **Domain management → Add a domain** → e.g. `programmes.accelerate-learning.co.uk`, and add the DNS record it shows where your domain is managed. Then set `SITE_URL` to that address and redeploy.

## 6. Check it works
1. Open the site, choose a programme, and submit a test registration.
2. Open `<your site>/admin`, sign in with `ADMIN_PASSWORD`, and check the test registration is there.
3. If Resend is set up, check the alert arrived at info@ and the confirmation at the test email.
4. Change the test registration's status to "Not proceeding" (or delete it in Supabase → Table Editor).

## Before you share the link with parents
- Fill in the privacy notice gaps in `src/config/site.ts` → `privacy` (legal name and address, data region: "UK (London)", retention period, sharing with Sikh Warrior Project) and set `isDraft: false`.
- Add your policy wording in `src/config/site.ts` → `policies` (cancellation, holidays, missed sessions, late joining, refunds).
Claude can make both edits for you once you send the wording.
