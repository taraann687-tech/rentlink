# Deploying RentLink Kenya to production

Reference guide for shipping the app on **Vercel + Supabase** (free tiers cover a
small launch). Total time: ~45 minutes if you have a GitHub account.

> Already running locally? Skip to [Step 1](#step-1-push-the-code).

---

## Architecture in production

| Component            | Service            | Free-tier note                            |
| -------------------- | ------------------ | ----------------------------------------- |
| Web app (Next.js)    | Vercel             | 100 GB bandwidth / mo                     |
| Database (PostgreSQL)| Supabase Postgres  | 500 MB, 3 projects free                   |
| Image storage        | Supabase Storage   | 1 GB, 50k requests free                   |
| Auth                 | Built-in sessions  | No third-party cost                       |
| Maps                 | OpenStreetMap      | No API key, free                          |
| Email                | (optional) Resend  | 3 000 emails / mo free                    |
| Payments             | M-Pesa Daraja      | Live only after you get credentials       |

Pick the **Frankfurt (eu-central-1)** region for both Supabase and Vercel —
nearest cluster for Kenyan traffic, and the shortest hop between app and database.

---

## Step 0 — prerequisites

- [GitHub](https://github.com) account, **git** installed (this machine has it).
- [Vercel](https://vercel.com) account.
- [Supabase](https://supabase.com) account.
- Optional but recommended: a `.co.ke` domain (Vercel supports it as a CNAME).

---

## Step 1 — push the code

The project is already git-initialised and `.env` / `dev.db` are correctly
ignored (nothing secret ships). From the project folder:

```powershell
# create the repo at https://github.com/new first (name: rentlink-kenya), then:
git add -A
git commit -m "RentLink Kenya v1 — rental marketplace"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/rentlink-kenya.git
git push -u origin main
```

Your commits are authored as `ElitebooK` / `elitebook@users.noreply.github.com`
(local config) — change anytime with
`git config user.name "…"` and `git config user.email "…"`.

---

## Step 2 — create the Supabase project (database + storage)

1. **supabase.com → New project**, name `rentlink`, choose region
   **Frankfurt (eu-central-1)**. Record the database password.
2. Copy the **connection pooler** string — **transaction mode**:
   Dashboard → Project Settings → Database → *Connection pooling* →
   transaction mode, port **6543**:
   `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres`
   > **Important — Prisma/Supabase gotcha (both are required):** append
   > `?sslmode=require&pgbouncer=true&connection_limit=1`. `pgbouncer=true`
   > disables Prisma's prepared statements (transaction pooling drops them),
   > and `connection_limit=1` keeps one connection per serverless instance
   > below the pooler cap. Using session mode instead works for prepared
   > statements but exhausts the 15-connection pool on warm serverless
   > instances.
3. Paste the full string into the env below.
4. Create the storage buckets: **Storage → New bucket** →
   - **`property-images`** — **Public** bucket (listing photos are shown to everyone)
   - **`verification-docs`** — **Private** bucket (landlord ID/title-deed documents; admins
     view them through short-lived signed URLs)
   The app expects exactly these names.

---

## Step 3 — switch the ORM to PostgreSQL (one command)

The schema supports both providers; flip it to Postgres and regenerate the client:

```powershell
npm run db:cloud      # flips prisma/schema.prisma → postgresql + prisma generate
```

> **Windows engine-lock note:** if you see
> `EPERM … query_engine-windows.dll.node` during this step, stop any running
> `npm run dev`/`next start` first, run `npx prisma generate`, then restart.
> (`npm run db:local` switches back to SQLite the same way.)

Create the tables on the hosted database and load optional demo data:

```powershell
$env:DATABASE_URL="postgresql://postgres.<ref>:<PASSWORD>@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require"
npx prisma db push
npx tsx prisma/seed.ts    # OPTIONAL — only if you want demo listings in prod
```

---

## Step 4 — deploy on Vercel

1. **vercel.com → Add New → Project → Import** the `rentlink-kenya` repo.
2. Framework preset **Next.js** is auto-detected. Build `node scripts/use-db.mjs postgresql && prisma migrate deploy && prisma generate && next build`
   is set by the repo's `vercel.json` (it flips the Prisma provider to PostgreSQL, applies versioned
   migrations, then builds), Output `Next.js`. Region: **Frankfurt (fra1)** — also
   set in `vercel.json`. If your Supabase project is in a different region (e.g. Ireland), change
   `regions` to the closest Vercel region or leave the default.

   > **Migration safety:** `prisma/migrations/0001_baseline` is idempotent, so it applied cleanly on
   > top of the original `db push` database and is recorded as applied. Future schema changes go in
   > new migration folders (generate with `prisma migrate diff` against a Postgres URL).
3. Add these **Environment Variables** (both Preview and Production):

   ```
   DATABASE_URL=postgresql://postgres.<ref>:<PASSWORD>@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require
   AUTH_SECRET=<48+ random chars — generate: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))">
   NEXT_PUBLIC_SITE_URL=https://<your-app>.vercel.app
   STORAGE_DRIVER=supabase
   SUPABASE_URL=https://<ref>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<project → Settings → API → service_role — KEEP SERVER-ONLY>
   SUPABASE_STORAGE_BUCKET=property-images
   # Leave the MPESA_* block EMPTY until you hold Daraja credentials.
   # Optional, add when you have the free keys:
   # RESEND_API_KEY + RESEND_FROM        → transactional email (new inquiry, viewing, moderation)
   # CONTACT_TO                          → team inbox for contact-form messages
   # UPSTASH_REDIS_REST_URL/TOKEN        → distributed rate limiting
   # SENTRY_DSN + NEXT_PUBLIC_SENTRY_DSN → error monitoring
   # CRON_SECRET                         → protects /api/cron/* (used by the two Vercel Crons below)
   ```

   `next.config.mjs` already whitelists `*.supabase.co` images and raises the
   server-action body limit for photo uploads.
4. **Deploy.** First build takes ~2 minutes.

---

## Step 5 — verify the live site

| Check | URL / action | Passes when |
| ----- | ------------ | ----------- |
| Home | `/` | hero + featured listings load |
| Legal | `/privacy`, `/terms` | 200, styled |
| Search | `/properties?town=Ruiru&minRent=10000&maxRent=25000` | filtered results |
| Listing | open any card | slug URL, gallery, landlord block |
| Sitemap | `/sitemap.xml` | lists live listings |
| Webhook | `POST /api/payments/mpesa/callback` with empty body | `503` (payments off) |
| Cron guard | `GET /api/cron/cleanup` without token | `403` |
| Contact | `/contact` → submit the form | lands in `/admin/inbox` as NEW |
| Audit | `/admin/audit` | lists actions, searchable |
| Saved search | search page → *Save this search* | appears on tenant dashboard |
| Login | seeded `admin@rentlink.co.ke` | admin dashboard renders |
| Upload | landlord → Add property → upload 2–3 photos | files land in `property-images` |

---

## Step 6 — custom domain

Vercel → project → **Settings → Domains → Add** `rentlink.co.ke` (or subdomain
like `app.rentlink.co.ke`). Update the DNS CNAME at your registrar to point at
`cname.vercel-dns.com`. Update `NEXT_PUBLIC_SITE_URL` and redeploy.

---

## Step 7 — post-launch hardening checklist

- [x] **Rotated production secrets**: fresh `AUTH_SECRET` + `CRON_SECRET`; seeded demo
      passwords rotated and the seeded admin suspended (owner account holds ADMIN).
- [ ] **CI gate**: in GitHub → Settings → Branches, protect `main` and require the `CI` checks.
      Add a `VERCEL_TOKEN` repository secret if you want CI to deploy (otherwise Vercel's Git
      integration deploys on push).
- [ ] Add the free keys to activate what is already wired: `RESEND_API_KEY`/`RESEND_FROM`
      (email), `UPSTASH_REDIS_REST_URL`/`TOKEN` (distributed rate limits), `SENTRY_DSN` (monitoring).
- [ ] Confirm the two Vercel Crons (`/api/cron/cleanup` 03:00, `/api/cron/alerts` 09:00) run —
      check the Cron tab under project settings.
- [ ] When you receive **Daraja credentials**: set `MPESA_*` env vars and the plans
      page checkout goes live (see README → Monetisation & M-Pesa).

---

## Troubleshooting

| Symptom | Cause & fix |
| ------- | ----------- |
| `P1001 Can't reach database server` at build/deploy | Check the pooler URL (port 6543) and `sslmode=require`; verify the password has no URL-unsafe chars (escape `@`, `#`, `:`). |
| Images broken after deploying | `STORAGE_DRIVER=supabase` must be set — the local driver writes to disk, which is ephemeral/read-only on serverless. |
| Upload fails with 413 | Default Next action limit is 1 MB; this repo raises it to 8 MB — ensure `next.config.mjs` from the repo is in effect. |
| `EPERM … .dll.node` on `npm run db:local` | A dev server is running — stop it, regenerate, restart. |
| Function cold-start slow | Region mismatch between Vercel (fra1) and Supabase — both should be Frankfurt. |
| Demo login says suspended | You’re using `agent@rentlink.co.ke` — that account is deliberately suspended in the seed to demonstrate the guard. |
