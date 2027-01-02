# Website leads in Twenty CRM: setup guide

Puts every Sparsh Magic form submission and checkout into a self-hosted [Twenty](https://github.com/twentyhq/twenty) CRM, shown in Twenty's own tables, boards and record pages. Written against Twenty **v2.75.0**, updated 29 Dec 2026. It also covers the sales insights: campaign plans, the journey report, the pages under `/admin/insights` and Microsoft Clarity.

**Status:** tested against a real Twenty v2.75.0, built from source on a Windows PC (see [Running it locally](#running-it-locally-on-windows)). The website code and `scripts/crm-setup.mjs` work there. **Production has not been tried: not the VPS, not the hosting, and no real Clarity response.** See [What has not been tested](#what-has-not-been-tested).

Guides in this file: [staff guide](#staff-guide-one-page) · [go-live order](#go-live-order) · [Clarity](#10-microsoft-clarity).

## How it works

```
form or checkout ──> website API ──> website Postgres ──> Twenty REST API ──> Website Lead + Person
                                            ▲
                      cron on the VPS, every 5 minutes: sends whatever is still missing

Twenty ──(every 5 minutes: plans, leads, timeline)──> website: judges each lead's journey ──> Twenty (changed fields)
Clarity ──(once a day)──> website Postgres ──> /admin/insights/clarity, also framed inside the CRM
```

- **The website database comes first.** If the CRM is down, the visitor still sees success and the lead is sent later. So `DATABASE_URL` is required.
- **Twenty's source is not changed.** We add an object called **Website Lead** through Twenty's API, and Twenty draws its table, board, filters, search and record page itself. Upgrades stay simple.
- **One submission is one Website Lead.** Each is linked to a Person, matched by phone and then email, so repeat enquiries appear together on that Person.
- **Nothing is duplicated.** Each submission has a unique ID, so resending updates the same record. The sales team's Stage is never overwritten.

### What reaches the CRM

| On the website | Sent to | Form in the CRM |
|---|---|---|
| Contact page | `/api/lead`, `contact` | Contact form |
| Home page quiz | `/api/lead`, `contact` (message starts "Home quiz") | Contact form |
| Trial / plan request on the 4 solution pages | `/api/lead`, `trial` | Trial or plan request |
| Trial feedback, 4 pages | `/api/lead`, `feedback` | Trial feedback |
| AURA Scan | `/api/lead`, `aura` | AURA Scan |
| Career application | `/api/lead`, `career` | Career application |
| TeamXpert diagnostic | `/api/diagnostic` | Profit diagnostic |
| Buy a plan (Razorpay) | `/api/payments/order` | Payment checkout, with payment status |

The free-trial pop-up has no form of its own: it leads to the trial request form.

The code already in the repo (`lib/crm.ts`) writes People, Notes and Opportunities instead. It has no retry, skips checkouts and can add a second Person for a returning visitor with a non-Indian number. Step 5 replaces it.

## Running it locally on Windows

This is a test copy on one PC, built from Twenty's full source without Docker. It does not replace the VPS steps.

| What | Where |
|---|---|
| Twenty source (7 files patched for Windows) | `sparsh-magic\crm` |
| Node 26.15.1, Redis 8.12.2 (community Windows build), scripts, `windows.patch` | `sparsh-magic\crm-runtime` |
| Database (Postgres 18 on port 5433), passwords, API keys, logs | `%USERPROFILE%\sparsh-crm-data` |

Run these with **Git Bash**, from `sparsh-magic\crm-runtime`:

```bash
bash start-crm.sh     # CRM on http://localhost:3000. Keep the window open.
bash start-site.sh    # second window: website on http://localhost:3100, sending to the local CRM
```

`start-site.sh` also sets `ADMIN_PASSWORD` and `CLARITY_EMBED_KEY` (random, kept in `crm-local.json`) and blanks `CLARITY_API_TOKEN`. To update the local CRM, run step 4's script with `SITE_URL=http://localhost:3100`; it writes `127.0.0.1` in the frame's address, because Twenty refuses a host without a dot.

Sign in at `http://localhost:3000` with the email and password in `%USERPROFILE%\sparsh-crm-data\crm-local.json`.

Locally nothing runs the retry job on a schedule. To run it by hand: `node\node-v26.15.1-win-x64\node.exe verify.mjs cron` (`verify.mjs state` lists the leads; it uses the Setup key, which lasts one day).

Do not start the website from PowerShell with `$env:LEAD_WEBHOOK_URL=''`: that removes the variable, so `.env.local` supplies the real webhook and test leads are sent to it. `start-site.sh` avoids this.

**Rebuilding:** `git -C ../crm apply ../crm-runtime/windows.patch` on a fresh clone, then `bash build-server.sh` and `bash build-front.sh`. A new machine also needs the database, `crm/packages/twenty-server/.env`, and `bootstrap.mjs workspace`, then step 4, then `bootstrap.mjs website`.

**Where reality differed from what is documented**

- Twenty needs Node 26.5 or newer and a Redis server. It cannot run without Redis.
- Twenty supports Windows only through WSL. A native build needed the path fixes in `windows.patch`, and its `nx` targets do not run in Windows shells.
- Schema changes are refused while the worker applies the previous one; the setup script now retries.
- A new object made through the API opens in a table without its custom fields; the setup script now adds the columns.
- The first sign-in asks for your name and offers to invite teammates.

**Results of the step 7 tests, locally**

| Test | Result |
|---|---|
| Contact form, then trial form with the same phone | Two leads on one Person |
| Trial feedback, AURA Scan, career, diagnostic | One lead each |
| Retry endpoint | `"waiting":0`; wrong secret gets 401 |
| Submit while the CRM is stopped | Visitor saw success; the lead arrived once |
| Lead moved to Contacted, then resent | Stayed Contacted |
| `Website` key reading companies or deleting a lead | Refused (403) |
| Checkout | Simulated with a database row (Not completed, then Paid). **No Razorpay payment was made.** |

Forms were submitted by calling the website's API, not by typing into the pages. The pipeline board was created but not looked at on screen.

## Before you start

- A VPS with 4 GB RAM (Twenty's minimum is 2 GB), Ubuntu, Docker and Compose 2.24.4 or newer. If the VPS came with a Traefik template, stop Traefik: it holds ports 80 and 443.
- A DNS **A record** for `crm.sparshmagic.com` pointing at the VPS.
- A Postgres database for the website (Neon, Supabase, Railway and so on).
- Access to the website's hosting settings.

Generate two secrets with `openssl rand -hex 32` and keep them in a password manager: `CRON_SECRET`, and `TWENTY_SITE_KEY` (step 9 only).

## 1. Clone Twenty on the VPS

Only the Docker folder is needed, because the app itself comes as a ready-made image.

```bash
sudo mkdir -p /opt/twenty && sudo chown $USER /opt/twenty
git clone --depth 1 --branch twenty/v2.75.0 --filter=blob:none --sparse https://github.com/twentyhq/twenty.git /opt/twenty
cd /opt/twenty
git sparse-checkout set packages/twenty-docker
cd packages/twenty-docker
cp .env.example .env && chmod 600 .env
sed -i 's/^TAG=.*/TAG=v2.75.0/; s|^SERVER_URL=.*|SERVER_URL=https://crm.sparshmagic.com|' .env
echo "ENCRYPTION_KEY=$(openssl rand -base64 32)" >> .env
echo "PG_DATABASE_PASSWORD=$(openssl rand -hex 32)" >> .env
```

Copy `.env` somewhere safe. **Losing `ENCRYPTION_KEY` makes the secrets stored in Twenty unreadable.** Set the database password before the first start; changing it here later does not change it in the database.

## 2. Add HTTPS

Create both files in `/opt/twenty/packages/twenty-docker`.

`docker-compose.override.yml` (Compose picks it up automatically and stops publishing port 3000):

```yaml
services:
  server:
    ports: !reset []
  caddy:
    image: caddy:2
    ports: ["80:80", "443:443"]
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy-data:/data
    depends_on: [server]
    restart: always
volumes:
  caddy-data:
```

`Caddyfile` (Caddy gets the certificate by itself):

```
crm.sparshmagic.com {
	reverse_proxy server:3000
}
```

Then open the firewall and start:

```bash
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
docker compose up -d
docker compose ps          # server must become "healthy"; the first start takes a few minutes
```

If the server keeps restarting on a small VPS, check memory with `free -h` and add 2 GB of swap.

## 3. Create the workspace and two API keys

1. Open `https://crm.sparshmagic.com` **straight away** and sign up. The first account becomes the admin, and sign-up then closes.
2. **Settings → Developers → Create API key**: name `Setup`, role **Admin**, short expiry. Used once, in step 4.

The website's own key comes after step 4, because its role needs the new object to exist.

## 4. Set up the CRM

[`scripts/crm-setup.mjs`](scripts/crm-setup.mjs) creates everything the website needs in Twenty. It only creates what is missing, reads it all back and exits 1 if something is not there, so it is safe to run again. Twenty answers `500 … deferred schema operation(s) are still running` while its worker is applying the previous change; the script waits and retries, so **the worker must be running**.

| It creates | Notes |
|---|---|
| **Campaign Plan** and **Website Lead** objects, their fields and table columns | A column someone hid stays hidden |
| A default campaign plan, "assumed definition" | Contact within 24 working-day hours, qualify or close within 7 working days, at most 3 quiet days, Sunday off. Staff can edit it |
| Views: Leads by industry, Industry board, Follow-up needed, Lead pipeline | |
| Dashboard **Sales analytics**: Overview, Industries, Journey compliance, Website behaviour | Existing widgets are left as staff arranged them. `--rebuild-dashboard` destroys and recreates the tabs |
| Sidebar folder **Insights** | With `SITE_URL`, also links to Reports, Journey compliance and Website behaviour |
| The Clarity frame on the Website behaviour tab | Only when `SITE_URL` **and** `CLARITY_EMBED_KEY` are set. A frame that exists with another address is updated |
| Permissions of the `Website` role | Only if the role exists (below). Permissions added by hand on other objects are kept |

First make the role for the website's own key:

1. **Settings → Members → Roles → Create Role**, named `Website`. Under **All objects**, turn every action off. In the role's settings, turn on **Assignable to API Keys**.

Then run the script from the website folder, on any computer with Node 20 or newer:

```bash
TWENTY_API_URL=https://crm.sparshmagic.com TWENTY_ADMIN_KEY=<Setup key> \
SITE_URL=https://www.sparshmagic.com CLARITY_EMBED_KEY=<same value as on the website> \
node scripts/crm-setup.mjs
```

In PowerShell, set each with `$env:NAME='value'` first. `JOURNEY_START=YYYY-MM-DD` (optional) is the first day the default plan judges; without it, today.

The script gives the `Website` role exactly this:

| Object | See | Edit | Delete |
|---|---|---|---|
| People | yes | yes | no |
| Website Leads | yes | yes | no |
| Campaign Plans | yes | no | no |
| Timeline activities | yes | no | no |

Finally:

2. **Settings → Developers → Create API key**: name `Website`, role `Website`. Copy it: it is shown once. Note the expiry date, because leads stop arriving when it passes.
3. Delete the `Setup` key.

## 5. The website code

It is already in the repository; nothing needs pasting.

| File | What it does |
|---|---|
| [`db/schema.sql`](db/schema.sql) | All tables, applied by `npm run db:setup` |
| [`lib/crm.ts`](lib/crm.ts), [`lib/crm-sync.ts`](lib/crm-sync.ts) | Sends each submission to the CRM and retries |
| [`app/api/cron/crm-sync/route.ts`](app/api/cron/crm-sync/route.ts) | The retry job |
| [`lib/insights/`](lib/insights/) | Journey rules, reports, exports, Clarity |
| [`app/api/cron/insights/route.ts`](app/api/cron/insights/route.ts) | Judges every lead's journey |
| [`app/api/cron/clarity/route.ts`](app/api/cron/clarity/route.ts) | Reads Clarity once a day |
| [`app/admin/insights/`](app/admin/insights/) | The pages, behind `ADMIN_PASSWORD` |
| [`middleware.ts`](middleware.ts), [`lib/admin-auth.ts`](lib/admin-auth.ts) | The password, and its one exception (section 10) |
| [`.env.example`](.env.example) | Every variable, with a comment |

## 6. Connect and deploy

1. Set these on the website's hosting (and in `.env.local` to try it locally):

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | The website's Postgres |
   | `TWENTY_API_URL` | `https://crm.sparshmagic.com` |
   | `TWENTY_API_KEY` | The `Website` key from step 4 |
   | `CRON_SECRET` | Your generated secret |
   | `ADMIN_PASSWORD` | A long password for `/admin` (leads and insights; any username) |
   | `TWENTY_SITE_KEY` | Only with the locked CRM of step 9 |
   | `CLARITY_API_TOKEN` | Clarity → Settings → Data Export. Section 10 |
   | `CLARITY_EMBED_KEY` | `openssl rand -hex 32`. Only for the frame in the CRM. Section 10 |

   `SITE_URL` and `JOURNEY_START` are for the setup script only.

2. Update the production database: `npm run db:setup` with `DATABASE_URL` pointing at it. **Do this before deploying.**
3. Run `npx tsc --noEmit` and `npm run build`, then commit, push and deploy.
4. Call the journey job once by hand. Expect `"ok":true`:

   ```bash
   curl -sS -m 70 -H "Authorization: Bearer <CRON_SECRET>" https://www.sparshmagic.com/api/cron/insights
   ```
5. On the VPS, run `crontab -e` and add these lines with your secret and the live website address:

   ```
   */5 * * * *    curl -fsS -m 70 -H "Authorization: Bearer <CRON_SECRET>" https://www.sparshmagic.com/api/cron/crm-sync >/dev/null
   2-59/5 * * * * curl -fsS -m 70 -H "Authorization: Bearer <CRON_SECRET>" https://www.sparshmagic.com/api/cron/insights >/dev/null
   5 0 * * *      curl -fsS -m 70 -H "Authorization: Bearer <CRON_SECRET>" https://www.sparshmagic.com/api/cron/clarity >/dev/null
   ```

   The last line assumes the VPS clock is UTC (check with `timedatectl`). On India time write `35 5 * * *`. It must run between 00:00 and 03:00 UTC, or the day is not added to the totals.

Leads already in the website database are sent too, 20 every 5 minutes. Leads that only ever went to Formspree are not: export them from Formspree and import the CSV into Website Leads.

## 7. Test it

- [ ] Submit the contact form. A Website Lead appears within seconds, linked to a new Person.
- [ ] Submit the trial form with the same phone number. A second lead appears on the **same** Person.
- [ ] Submit each remaining form in the table above once.
- [ ] Run the cron command by hand without `>/dev/null`. Expect `{"ok":true,"processed":0,"waiting":0}`.
- [ ] Outage: `docker compose stop server`, submit a form (the visitor must see success), `docker compose start server`, wait 6 minutes. The lead appears once.
- [ ] Move a lead to **Contacted**. It stays there after the next cron run.
- [ ] With Razorpay test keys and a price set, start a checkout: status **Not completed**. Pay: it becomes **Paid** within 5 minutes. Prices are all empty in `lib/payments/catalog.ts` today, so checkout is off.
- [ ] Within 10 minutes a new lead has **Contact due** and **Journey status**. Drag it to Contacted: **First contacted** fills in.
- [ ] Open `/admin/insights` (password asked), then the Website behaviour tab of the dashboard (no password; Clarity figures only).
- [ ] Delete the test records.

## 8. Set up the screens

No code. The setup script has already made the views and the dashboard. **Website Leads** is in Twenty's sidebar, with every field as a column, and **Lead pipeline** is in its view menu.

- In the table, sort by **Submitted at**, newest first, and save the view.
- Useful extra views: *Today's leads*, *Trials* (Form is Trial or plan request), *Paid* (Payment status is Paid), *Careers* (Form is Career application).
- On the pipeline, filter out Career application and Trial feedback, which are not sales leads.
- Invite the team under **Settings → Members**.

## 9. Lock and look after the CRM

**Limit who can open it (recommended).** Twenty advises keeping the CRM off the public internet. If your team has a fixed office or VPN IP address, use this `Caddyfile`, which lets the website reach only the addresses it needs (without all of them the journey job gets 403):

```
crm.sparshmagic.com {
	@website {
		path /rest/people /rest/websiteLeads /rest/batch/websiteLeads /rest/campaignPlans /rest/timelineActivities /rest/workspaceMembers
		header X-Site-Key "<TWENTY_SITE_KEY>"
	}
	handle @website {
		reverse_proxy server:3000
	}
	@team remote_ip 203.0.113.10
	handle @team {
		reverse_proxy server:3000
	}
	handle {
		respond 403
	}
}
```

Replace the example IP, set `TWENTY_SITE_KEY` on the website's hosting and redeploy it, then run `docker compose restart caddy`. Without a fixed IP, leave the CRM on its login page, use strong passwords with two-factor sign-in, and install updates promptly.

**Back up daily.** Add to the VPS crontab after `sudo mkdir -p /backups && sudo chown $USER /backups`, and copy the files off the server:

```
0 2 * * * docker exec twenty-db-1 pg_dump -U postgres default | gzip > /backups/twenty_$(date +\%Y\%m\%d).sql.gz
```

**Upgrade** after taking a backup: change `TAG` in `.env`, then `docker compose pull && docker compose up -d`. Migrations run on start. Repeat the first two tests in step 7.

## 10. Microsoft Clarity

**Token.** In Clarity: **Settings → Data Export → Generate new API token** (project admins only). Set it as `CLARITY_API_TOKEN` on the website and redeploy. It is not the project ID (`NEXT_PUBLIC_CLARITY_ID`), which turns on recording.

**What happens.** `/api/cron/clarity` asks for the last 24 hours six times a day (totals, device, source, page, country, browser) and stores the raw answers. Clarity allows 10 requests a day; the job stops at 8, never asks again for something already stored, and stops on 401, 403 or 429. History starts on the day the token is added: a missed day stays a gap.

**What the page adds up.** Sessions and bot sessions of days read on schedule (00:00–03:00 UTC). A run at any other time is shown as "latest 24 hours" and left out of totals. Users and averages are shown for one day only.

**Sample figures.** With no token and nothing stored, the page shows invented figures, hatched and marked **SAMPLE DATA**; their exports are named `SAMPLE-…`. They are never stored. With a token and nothing stored yet, the page says the first figures arrive tomorrow.

**The frame in the CRM.** A browser does not ask for a password inside a frame, so the frame's address carries `CLARITY_EMBED_KEY`:

- It opens **only** `/admin/insights/clarity?embed=1&key=…`, for reading. That view has Clarity totals only: no lead data, no menu, no export. Every other `/admin` address still needs the password.
- Unset, or shorter than 32 characters, the exception is off.
- It is a read-only secret but not a strong one: anyone who can see the dashboard's settings can copy it, and hosting or proxy logs record addresses (`next dev` prints it too). To change it: set the new value on the website, redeploy, and run the setup script again with a new Admin key.

**The first real reading.** Compare one day with Clarity's own dashboard. Only the Traffic field names are documented; the others are guesses. Anything not recognised is shown as "received, format not recognised" with its raw names, to be added in [`lib/insights/clarity-parse.ts`](lib/insights/clarity-parse.ts). Also check whether Clarity's session count includes bots, which decides what "bot share" means.

## Staff guide (one page)

**The one rule: drag the card when you have contacted the lead.** The CRM records the time and who did it. If you do not move the card, the report says nobody contacted them.

Every day:

1. Open **Insights → Follow-up needed**. These leads have missed a deadline; start at the top.
2. Open **Lead pipeline**. New enquiries are in **New**.
3. Call or message the lead, then **drag the card to Contacted**.
4. Add a **note** (or a task) on the lead: what was said, and what happens next. Each note counts as a follow-up.
5. When you know more, drag it to **Qualified**, **Won** or **Lost**.

The deadlines (assumed until you confirm them; change them under **Campaign Plans**):

| What | By when |
|---|---|
| First contact | Within 24 hours, Sundays not counted |
| Qualified or closed | Within 7 working days |
| Never silent for more than | 3 working days, until it is closed |

Good to know:

- A note alone does not count as first contact. Move the card.
- Called earlier and forgot to move it? Type the real time into **First contacted** on the lead.
- New → Lost without contacting counts as not followed.
- The CRM updates the journey fields within about 10 minutes. Do not edit **Journey status**; it is overwritten.

## Go-live order

Keep this order. Until the CRM has the new fields, sends that include them fail with 400 and count as refusals.

1. Steps 1–3: the CRM server, HTTPS, the first account and a short-lived `Setup` (Admin) key.
2. Step 4: create the `Website` role, run `scripts/crm-setup.mjs`, create the `Website` key, delete the `Setup` key.
3. Set the website's variables (step 6).
4. `npm run db:setup` against the production database.
5. Deploy the website.
6. Call `/api/cron/insights` by hand.
7. Add the three cron lines.
8. Step 7 tests. Then invite the team and give them the staff guide.
9. After the first 00:05 UTC: compare Clarity's figures (section 10).

## What has not been tested

- Production: the VPS setup (steps 1, 2 and 9, including the Caddy path list), the hosting, the cron lines, and the frame between two real HTTPS domains.
- Clarity: no request has been made to Clarity, as there is no token. Fetching was tested with invented responses shaped like Microsoft's documentation. Field names other than Traffic, the units of engagement time and the meaning of bot sessions are unverified.
- The frame was checked in headless Chromium on one PC only; not Safari, Firefox or a phone.
- Razorpay: checkout was simulated; no payment was made.
- "Bad journey compliance" and the default plan are our assumptions until the client confirms them.
- No public holidays or office hours: a holiday can produce a false "late".
- The insights pages have one shared password, and no per-person logins.

## Adding a new form later

Post to `/api/lead` with `name`, `phone` and a `type`. Put any extra questions in `fields`; they appear under **Details** with no other change:

```ts
body: JSON.stringify({
  type: 'contact', name, phone, email, product: 'PBTaaS',
  message: 'Webinar sign-up',
  fields: { 'Team size': '20', 'Preferred date': '12 January' },
})
```

Using an existing `type` needs nothing else. For a type of its own, such as `webinar`, work in this order:

1. In Twenty: **Settings → Data model → Website Lead → Form**, add an option. Its API value must be `WEBINAR`.
2. `lib/crm-sync.ts`: add `'WEBINAR'` to `FORM_TYPES`.
3. `lib/lead-filter.ts`: add `webinar: 'Webinar sign-up'` to `KINDS`, for `/admin/leads`.
4. `app/api/lead/route.ts`: add `'webinar'` to `TYPES`. Until then the form gets a 422 error.
5. `scripts/crm-setup.mjs`: add the option, so a rebuilt CRM matches.

If you skip 1 and 2, leads still arrive, marked **Other** with the form's name in Details. Doing 2 without 1 makes Twenty refuse them. A new product works the same way through `SOLUTIONS` and `PRODUCTS`; until then it shows as General website.

## When something is wrong

Look for `[crm]` in the website's logs first.

| What you see | Cause |
|---|---|
| `responded 401` | API key wrong, deleted or expired |
| `responded 403` | The `Website` role lacks See or Edit, or the step 9 key does not match |
| `responded 400` naming a field or option | Step 4 was not run on this CRM, or a new form type is missing in Twenty |
| `responded 429` | Over 100 requests a minute. The cron catches up by itself |
| Cron returns 401 | `CRON_SECRET` differs between the VPS and the hosting |
| Cron returns 503 | `DATABASE_URL` or a `TWENTY_*` variable is not set |
| Frame in the CRM says "Password required" | `CLARITY_EMBED_KEY` differs between the website and the CRM frame, or is under 32 characters. Set it and run the setup script again |
| Website behaviour shows "The last reading from Clarity failed" | The message says why: wrong or expired token, or the daily limit |
| `waiting` never reaches 0 | Twenty refused some rows 5 times. Fix the cause, then run the SQL below |

```sql
UPDATE leads SET crm_refusals = 0 WHERE crm_synced_at IS NULL;
UPDATE payment_orders SET crm_refusals = 0 WHERE crm_status IS DISTINCT FROM status;
```

## References

[Docker Compose install](https://docs.twenty.com/developers/self-host/capabilities/docker-compose) · [Securing your instance](https://docs.twenty.com/developers/self-host/capabilities/security) · [APIs](https://docs.twenty.com/developers/extend/api) · [Permissions](https://docs.twenty.com/user-guide/permissions-access/capabilities/permissions) · [License](https://github.com/twentyhq/twenty/blob/main/LICENSE) (mostly AGPL-3.0; it matters if you change Twenty's own source)
