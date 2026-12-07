# Going live at play.obliqueconsult.com

**Launch day:** Tuesday 15 December 2026. **First prize month:** January 2027.

The code is ready. What is left can only be done by someone signed in to Oblique's own accounts. Allow about 90 minutes, plus waiting time for DNS. Do the steps in order; each later step needs the one before it.

The test copy at `web-production-ba5a5.up.railway.app` stays as it is. The live game is a second service with its own database, so test players never mix with real ones.

## Where this stands (7 December 2026)

Steps 1 to 4 are done. `https://play.obliqueconsult.com` works, with a valid security certificate. The first quiz opens by itself on 15 December 2026.

| Piece | State |
| --- | --- |
| Supabase project `oblique-play` (ref `inuejzgnxoifavzsitbd`, Mumbai) | Created. All 10 database files run. Sign-in settings and the email template match the test copy. |
| Sign-in emails | Sent through Resend from `play@obliqueintel.com`, 500 an hour. Tested: a code reached an outside address. The sender moves to `@obliqueconsult.com` later, when that domain is verified in Resend. |
| Railway project `oblique-play`, service `web` | Created from `main`, with the four variables. Healthy at `https://web-production-fe902dac.up.railway.app`. |
| `play.obliqueconsult.com` | Live. The two Hover records below are in place and must stay. |
| Tax tools link | On: `NEXT_PUBLIC_TAX_TOOLS_URL=https://tax.obliqueconsult.com`. |
| Privacy notice and terms | Approved by Wahaj on 7 December 2026. The "Draft for review" banner is off. The privacy notice now names Railway as the host. |
| Prizes | Not switched on yet: step 6. |

Hover, domain `obliqueconsult.com`, DNS tab:

| Type | Host | Value |
| --- | --- | --- |
| CNAME | `play` | `eajahjab.up.railway.app` |
| TXT | `_railway-verify.play` | `railway-verify=3e1510cd82c8d9070449b7a7fc053cb223d30361534af23e3ae3dadd4ca9c267` |

The database password was generated and not kept. If it is ever needed, reset it in Supabase under Project Settings, Database.

The steps below are kept as the record of how it was set up, and for rebuilding it.

## What you end up with

| Piece | Where | Cost (rough) |
| --- | --- | --- |
| The game (this repository) | Railway, new project `oblique-play`, service `web` | about USD 5 to 10 a month |
| Players, scores, sign-in | Supabase, new project `oblique-play` | USD 25 a month (Pro plan) |
| Sign-in emails | Resend, sending from `play@obliqueconsult.com` | free at this volume |
| The address | Hover: one `CNAME` record for `play` | nothing |

The main website stays on Framer and is not touched by any of this.

## Step 1. Supabase: the live database (20 minutes)

1. Supabase dashboard, organisation **Oblique Consult**, **New project**. Name `oblique-play`, region **Mumbai**, and save the database password in your password manager.
2. **SQL Editor:** open each file in `supabase/migrations/` in name order, paste it, and run it. There are 10. The last is `20261207000001_ten_question_rounds.sql`. Each should say "Success".
3. **Authentication, URL Configuration:** Site URL `https://play.obliqueconsult.com`. Redirect URLs: `https://play.obliqueconsult.com/**`.
4. **Authentication, Sign In / Providers, Email:** OTP length **6**, OTP expiry **3600** seconds.
5. **Authentication, Emails, Templates:** in both "Magic link" and "Confirm signup", paste the contents of `supabase/templates/sign-in.html`. Subject for both: `Your sign-in code for the UAE tax game`.
6. **Project Settings, API Keys:** keep this page open. Step 3 needs the project URL, the publishable key and a secret key.

## Step 2. Resend: sign-in emails from obliqueconsult.com (15 minutes, then waiting)

Supabase's built-in email only reaches your own team. Real players need this step.

1. Resend, **Domains, Add domain**, `obliqueconsult.com`.
2. In **Hover**, add exactly the records Resend shows: one `TXT` at `resend._domainkey`, and an `MX` and a `TXT` on the `send` subdomain. These do not affect Microsoft 365 mail.
3. When Resend shows the domain as verified, create an API key with **sending access**, limited to obliqueconsult.com.
4. Supabase, **Authentication, Emails, SMTP Settings:** turn on custom SMTP. Host `smtp.resend.com`, port `465`, username `resend`, password: the API key. Sender `play@obliqueconsult.com`, name `Oblique`.
5. Supabase, **Authentication, Rate Limits:** raise "emails sent per hour" to **500**.

## Step 3. Railway: the live game (15 minutes)

1. Railway, **New Project, Deploy from GitHub repo**, choose `wahajsid/oblique-play`, branch `main`. Name the project `oblique-play`.
2. Open the service, **Variables**, and add:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://play.obliqueconsult.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | the live project's URL, from step 1.6 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | a secret key (`sb_secret_...`). Never share this one. |
| `NEXT_PUBLIC_TAX_TOOLS_URL` | `https://tax.obliqueconsult.com`, once that site is live. Leave it out until then: the game shows links to the calculators only when it is set. |
| `NEXT_PUBLIC_POSTHOG_KEY` | optional: the PostHog project key, for visitor numbers |

   Do **not** set `PREVIEW_TODAY`, `LAUNCH_PREVIEW` or `NOINDEX` here. Those are for the test copy only. Leave `PRIZES_ENABLED` out for now (step 6).
3. Wait for the deployment to turn green (about 4 minutes).
4. **Settings, Networking, Custom Domain:** add `play.obliqueconsult.com`. Railway shows a `CNAME` target ending in `.up.railway.app`. It may also show a `TXT` record to prove ownership.

## Step 4. Hover: the address (5 minutes, then waiting)

1. Hover, `obliqueconsult.com`, **DNS**, **Add a record**: type `CNAME`, host `play`, value: the target Railway showed. Add the `TXT` record too if Railway asked for one.
2. Wait until Railway shows the domain as active. This usually takes minutes and can take an hour. Railway issues the security certificate by itself.

## Step 5. Check it (10 minutes)

1. Open `https://play.obliqueconsult.com/api/health`. It should show `"ok":true`, `"signIn":true` and `"database":true`.
2. Before 15 December the quiz page says the first quiz arrives on 15 Dec 2026, and the boxes for the website say the same. That is correct. The document shifts and the sample questions can already be played.
3. On your phone, open the site, tap **Sign in**, and sign in with an email address that is **not** on the Supabase team, for example a personal one. The code should arrive within a minute. If it does not, step 2 is not finished.
4. To play before launch day, use the test copy, which is pinned to launch day.
5. Point a free uptime monitor, for example UptimeRobot, at `https://play.obliqueconsult.com/api/health` every 5 minutes. Add a second check for the text `"scheduleLow":true`, which appears when fewer than 7 days of questions are scheduled.

## Step 6. Before 1 January: prizes

Prizes stay hidden until all of this is done.

1. **Legal check.** Ask a UAE lawyer, or the Department of Economy and Tourism, whether a free, skill-based prize competition needs a permit in Oblique's emirate.
2. **Fill in the rules** at `src/app/prizes/rules/page.tsx`: Oblique's full legal name, licence number and emirate, the permit number if one is needed, and the power bank's brand and capacity. These are marked with square brackets.
3. **Approve the privacy notice and terms.** Done on 7 December 2026. For the record: when they are approved, change `LEGAL_APPROVED` to `true` in `src/components/LegalPage.tsx`. Until then both pages carry a "Draft for review" banner, which should not be on a live site for long.
4. **Exclude reviewers** who play with a personal email address (`docs/PRIZES.md`, step 3). Addresses at `@obliqueconsult.com` are excluded automatically.
5. In Railway, set `PRIZES_ENABLED=true`.

## Step 7. Tell the website and the calculators

1. Give the designer `docs/FRAMER.md`: the links and the two boxes for obliqueconsult.com.
2. In the tax calculators' Railway service, set `GAME_LIVE=true`. Their menu, home page and calculator pages then show the links to the game.

## Keeping it running

| When | What |
| --- | --- |
| Every push to `main` | Railway rebuilds both the live game and the test copy. GitHub runs all the checks first; look for the green tick. |
| A push adds a file to `supabase/migrations/` | Run that file in the SQL Editor of the live project and the test project. |
| By mid January | The question schedule ends on 31 Jan 2027. Approve the 160 draft questions: send `review/oblique-play-review-ct.xlsx` to Ashta and Pranay and `review/oblique-play-review-vat.xlsx` to Aidarous and Arslan, ask them to filter the Status column to "draft", then run `npm run review:import -- <returned file>` for each, `npm run quiz:schedule -- --days 28`, and push. A second blind check on 7 Dec 2026 agreed with the answer key on all 160; its 16 side points are in the "Notes for reviewer" column. Nine older questions are on hold and need a reviewer's fix before they can be used. If nobody does, the game replays earlier days instead of stopping. |
| 1st of each month from February | Close the prize month: `docs/PRIZES.md`. |
| Weekly | `npm run reports` for problems players reported; `npm run weekly:email` for the most-missed questions. |

## If something is wrong

| What you see | What to do |
| --- | --- |
| `/api/health` shows `"signIn":false` | The three Supabase variables in step 3 are missing or misspelt. |
| `/api/health` shows `"database":false` | The secret key is wrong, or the migrations in step 1.2 were not all run. |
| Sign-in code never arrives | Step 2. Check Resend's **Logs** for the message. |
| "Too many requests" for one office | The limit is 300 actions a minute for one internet address. Raise it in `src/middleware.ts`. |
| The domain does not open | The `CNAME` in Hover does not match Railway's target, or DNS has not caught up yet. |
