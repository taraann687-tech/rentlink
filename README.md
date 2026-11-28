# RentLink Kenya 🏘️

**Your next home is closer than you think.**

RentLink Kenya is a production-ready rental property marketplace that connects tenants
directly with landlords — no agents, no inflated fees, no ghost listings. Tenants search
verified homes, save favourites, message landlords securely and book viewings. Landlords
publish listings in minutes, respond to inquiries and manage viewings. Administrators
moderate every listing before it goes live.

Built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui-style
components + Prisma + Leaflet/OpenStreetMap**, with a pluggable path to
**Supabase Storage** and **M-Pesa Daraja** payments.

---

## Table of contents

1. [Feature overview](#feature-overview)
2. [Tech stack](#tech-stack)
3. [Quick start (local development)](#quick-start-local-development)
4. [Environment variables](#environment-variables)
5. [Database setup](#database-setup)
6. [Demo accounts](#demo-accounts)
7. [Installation & build](#installation--build)
8. [Testing walkthrough](#testing-walkthrough)
9. [Deployment](#deployment)
10. [Monetisation & M-Pesa](#monetisation--m-pesa)
11. [Storage drivers (local / Supabase)](#storage-drivers-local--supabase)
12. [Switching from SQLite to PostgreSQL](#switching-from-sqlite-to-postgresql)
13. [Security notes](#security-notes)
14. [Project structure](#project-structure)
15. [Scripts reference](#scripts-reference)

---

## Feature overview

### Tenants
- Register / log in, manage profile with budget & preferred towns
- Search with filters: town, estate, type, rent range, bedrooms, amenities, verified
  landlord, free-text query — plus **grid / list / map** view switching (Leaflet)
- Property detail pages with photo gallery, amenity list, landlord profile,
  verification badge and a permanent safety notice
- Save favourites, send inquiries (property-anchored conversations), schedule viewings
- Report suspicious listings; notification inbox

### Landlords
- Publish listings with photos (multiple upload with drag-and-drop reorder), features,
  utilities (water/electricity/parking/security), KES rent, deposit, availability
- Manage status: Available / Viewing scheduled / Reserved / Rented / Unavailable
- Inconspicuous exact-location option (town-centre pin used until you opt in)
- Respond to inquiries, accept / reject viewing requests, mark completed
- Listing performance (views, averages), plans page, verification requests

### Administrators (`/admin`)
- Platform statistics (users, landlords, tenants, listings, availability, pending
  approvals, reports, recent registrations)
- Listing approval queue — approve / reject with reason
- User management — search, suspend / reactivate accounts
- Report triage — resolve or dismiss with notes, action the underlying listing
- Category management (property types shown on forms and search)
- Verification queue for landlord documents

### Platform
- Internal messaging with unread counts, per-property threads, secure access
- Viewing appointment lifecycle (PENDING → ACCEPTED/REJECTED → COMPLETED/CANCELLED)
- In-app notifications for messages, viewings, moderation and verification —
  **plus optional email** (Resend) on the moments that matter (new inquiry, viewing
  confirmed, listing approved, landlord verified)
- **Saved-search alerts** — tenants save any filter set and get notified (daily cron)
  when new listings match
- **Public contact form** with rate limiting → admin contact inbox
- **Admin audit-log viewer** for every sensitive action
- **Landlord verification** — upload ID/title-deed photos to a private bucket → admin review
  queue (`/admin/verifications`) with signed-URL previews → verified badge granted on approval
- **Tenant reviews of landlords** — one per tenant, gated on having actually messaged the
  landlord; public landlord profiles at `/landlords/[id]` with ratings, listings and reviews,
  plus **public landlord replies** to reviews
- **Referral program** — every account gets a code; `/register?ref=CODE` links new signups,
  notifies the inviter and shows totals in Account settings
- **SEO guides** at `/guides` — three long-form articles targeting Kenyan rental searches,
  with Article structured data and sitemap entries
- **Location landing pages** at `/rent/<town>` — unique local copy, live listings, rent bands,
  landmarks and structured data for all ten towns (plus a `/rent` index)
- **WhatsApp share** on every listing (Kenyans share rentals in WhatsApp groups) with copy-link fallback
- **Real response-time signals** — computed from each landlord's actual message history
  ("Usually replies within 2 hours"), shown on listings and profiles
- **Landlord onboarding checklist** — a 4-step progress card (contact, listing, photos, verification)
- **Real-time messaging** — SSE stream: replies in an open conversation appear without a page refresh
- **Web push notifications** — PWA push for messages, viewings and saved-search matches (opt-in)
- **Landlord trust score** (0–100) — transparent composite of verification, real response speed,
  reviews and report history; shown on listings and profiles
- **Listing health score** — per-listing completeness/staleness grade with fix suggestions
- **Landlord analytics** — daily view tallies and a 14-day trend chart
- **Bulk CSV import** — up to 100 listings per file, with template download
- **WebP-compressed uploads** (sharp: resize to 1600px, ~70% lighter images)
- **JSON-LD structured data** on listings for Google rich results
- **PWA** — installable to home screen with manifest + offline service worker
- **Kiswahili toggle** — cookie-based EN/SW switcher on the header
- Security hardening: bcrypt, HTTP-only session cookies with rotating tokens,
  server-side RBAC, Zod validation everywhere, rate limiting (in-memory locally,
  **Upstash Redis** in production), magic-byte image validation, security headers
- SEO: per-listing metadata, canonical URLs, `sitemap.xml`, `robots.txt`, slug URLs
  (`/properties/<slug>`)

---

## Tech stack

| Layer      | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Frontend   | Next.js 15 (App Router), React 19, TypeScript                |
| Styling    | Tailwind CSS, shadcn/ui-style components, lucide-react icons |
| Backend    | Next.js server actions + one API route (payment webhook)     |
| Database   | SQLite (dev) / PostgreSQL (production) — same schema         |
| ORM        | Prisma                                                       |
| Auth       | Custom sessions (bcrypt password hashing, HTTP-only cookies) |
| Maps       | Leaflet + OpenStreetMap tiles (no API key required)          |
| Images     | Local disk (dev) or Supabase Storage (production)            |
| Payments   | M-Pesa Daraja (structured, disabled until credentials exist) |

---

## Quick start (local development)

Prerequisites: **Node.js 18.18+ or 20+** (tested on Node 22 & 26) and npm. No external
database server is needed — development uses an embedded SQLite file.

```powershell
# 1. Install dependencies
npm install

# 2. Create your env file
Copy-Item .env.example .env   # (bash: cp .env.example .env)

# 3. Create the database, generate the client and seed demo data
npm run setup

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000** and sign in with a demo account below.

> On Windows, if `node` is not on PATH but installed at
> `C:\Program Files\nodejs`, either add that folder to PATH or prefix commands:
> `$env:Path += ";C:\Program Files\nodejs"`.
>
> If `prisma generate` reports an `EPERM … query_engine-windows.dll.node` error,
> a dev server is holding the engine DLL — stop it, rerun, restart.

---

## Environment variables

All configuration lives in `.env` (local) / your host's dashboard (production).
See `.env.example` for the annotated list. The essentials:

| Variable                | Required | Purpose                                                                 |
| ----------------------- | -------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`          | ✅       | `file:./dev.db` (dev) or PostgreSQL connection string (production)      |
| `AUTH_SECRET`           | ✅       | Pepper for session-token hashing. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `NEXT_PUBLIC_SITE_URL`  | ✅       | Public URL — canonical links, sitemap, M-Pesa callback                  |
| `STORAGE_DRIVER`        | –        | `local` (default) or `supabase`                                         |
| `SUPABASE_*`            | –        | Supabase URL / service-role key / bucket when driver is supabase        |
| `MPESA_*`               | –        | Daraja credentials — leave blank to keep payments disabled              |
| `RESEND_API_KEY` / `RESEND_FROM` | – | Optional transactional email (new inquiry, viewing, moderation)        |
| `CONTACT_TO`            | –        | Inbox email for contact-form submissions                                |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | – | Optional distributed rate limiting                      |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` | – | Optional error monitoring                                    |
| `CRON_SECRET`           | –        | Protects `/api/cron/*` scheduled jobs                                   |
| `SEED_ADMIN_*`          | –        | Credentials for the seeded admin account                                |

The service-role key and all `MPESA_*` secrets are **server-only** — they are read in
`src/server/**` and are never referenced by client components.

---

## Database setup

The schema lives in [`prisma/schema.prisma`](prisma/schema.prisma) and is
provider-agnostic — identical models run on SQLite and PostgreSQL (no native enums or
scalar lists are used deliberately, to keep the two providers in lock-step).

```bash
npm run db:generate   # regenerate the typed client after schema edits
npm run db:push       # push schema changes to the database (dev workflow)
npm run db:migrate    # create a real migration (production workflow)
npm run db:seed       # load demo accounts + 15 realistic Kenyan listings
npm run setup         # all three at once for a fresh checkout
npm run db:studio     # browse the data in Prisma Studio
```

Data model at a glance (21 models): `User`, `Profile` (tenant), `LandlordProfile`,
`Property`, `PropertyImage`, `PropertyAmenity`, `Category`, `Favorite`, `Conversation`,
`Message`, `Viewing`, `Report`, `VerificationRequest`, `Notification`, `Subscription`,
`Session`, `AuditLog` — all with foreign keys, indexes, timestamps and soft-delete on
listings (`deletedAt`).

---

## Demo accounts (development only)

Created by `npm run db:seed` **in your local SQLite database**. Password for every
seeded account: **`RentLink@2026`**

| Role      | Email                          | Notes                                            |
| --------- | ------------------------------ | ------------------------------------------------ |
| Admin     | `admin@rentlink.co.ke`         | Moderation dashboards, overrides `SEED_ADMIN_*`  |
| Landlord  | `landlord@rentlink.co.ke`      | 6 listings, verified badge, WhatsApp enabled     |
| Landlord  | `grace@rentlink.co.ke`         | 3 listings                                       |
| Landlord  | `peter@rentlink.co.ke`         | 2 listings, pending verification request         |
| Landlord  | `amina@rentlink.co.ke`         | 2 listings                                       |
| Tenant    | `tenant@rentlink.co.ke`        | Favourites, a conversation, a viewing booked     |
| Tenant    | `wanjiru@rentlink.co.ke`       | Clean slate                                      |

> **Production note:** the live deployment's demo passwords have been rotated and the
> seeded admin account is suspended. Only the project owner's account holds ADMIN on
> production. Never reuse the seed password in production.

---

## Installation & build

```bash
npm install          # install dependencies
npm run dev          # hot-reloading dev server at :3000
npm run build        # production build (runs prisma generate first)
npm start            # serve the production build (use PORT=3000 node next start equivalent)
npm run typecheck    # strict TypeScript, no emit
```

`npm run build` compiles 27 routes. Deployment platforms that run `next build` will
need `DATABASE_URL` present at build time.

---

## Testing walkthrough

A 10-minute manual end-to-end pass, using two browser profiles (or one normal +
one incognito window):

**Tenant journey** — sign in as `tenant@rentlink.co.ke`
1. `/properties` — filter by town **Ruiru**, rent 15 000–25 000, type **2 Bedrooms**;
   switch **grid → list → map** and confirm markers update; sort by **Lowest rent**.
2. Open any listing → save the heart (favourite), send an inquiry, request a viewing
   (pick tomorrow + any morning slot). Confirm the toast and the safety banner.
3. `/dashboard/favorites` — the saved listing appears; unfavourite it.
4. `/dashboard/messages` — your inquiry thread; send a follow-up.
5. `/dashboard/viewings` — the booked viewing shows **Pending**; cancel another one.

**Landlord journey** — sign in as `landlord@rentlink.co.ke` in the second window
6. Answer the tenant inquiry (watch the tenant window get an unread badge).
7. Accept the viewing request (tenant window flips to **Accepted**).
8. `/landlord/properties/new` — publish a listing with photos → confirm it lands
   **PENDING** and is not visible in public search yet.

**Admin journey** — sign in as `admin@rentlink.co.ke`
9. `/admin` — all top metrics reflect the activity above.
10. `/admin/listings` — **Approve** the new listing → it appears in public search.
11. `/admin/reports` — resolve the seeded open report. `/admin/users` — search,
    suspend and reactivate the demo agent account (their login then shows a
    suspension message).

Edge cases worth checking: visiting `/landlord` as a tenant (blocked), favourite +
inquiry while signed out (redirects to login), past-date viewing (rejected by Zod),
`.exe` renamed to `.jpg` on upload (rejected by magic-byte check).

Automated checks: `npm run typecheck` (strict) and `npm run build` (both must pass).

---

## Deployment

> **Auto-deploys from GitHub** — every push to `main` ships to
> https://rentlink-kenya.vercel.app automatically (Vercel Git integration).

A complete, step-by-step production guide — **Vercel + Supabase (Postgres + Storage),
including exact env values, DB switch commands and post-launch hardening** — lives in
**[`DEPLOY.md`](DEPLOY.md)**. Summary:

1. `git push` the repo to GitHub.
2. Create a Supabase project (region **Frankfurt**), copy the pooler URL, create the
   `property-images` bucket.
3. `npm run db:cloud` (flips the Prisma provider to PostgreSQL), then `npx prisma db push`
   against the hosted DB.
4. Import the repo in Vercel (region fra1), set the env vars from `.env.example`,
   deploy, verify.

### Vercel (recommended)

1. Push this repo to GitHub and import it in Vercel.
2. Provision PostgreSQL (Vercel Postgres, Supabase Postgres or Neon) and set:
   - `DATABASE_URL = "postgresql://…&sslmode=require"`
   - `AUTH_SECRET` (long random string)
   - `NEXT_PUBLIC_SITE_URL = https://<your-domain>`
   - `STORAGE_DRIVER = supabase` + the three Supabase variables
3. `npm run db:cloud` (switches `prisma/schema.prisma` to `postgresql`), then
   `npx prisma db push` against the hosted database.
4. Deploy. Run the seed once against production **only if** you want demo listings.

### Any Node host (Railway, Render, Fly, VPS)

- Build command: `npm run build`; start command: `npm start` honouring `$PORT`
  (`next start -p $PORT`).
- Apply the same environment variables; keep SQLite only for throwaway instances.

---

## Monetisation & M-Pesa

The architecture is implemented; **no payments are collected until you configure
Daraja credentials** — the plans page keeps purchase buttons disabled and the plans
API returns a clean 503 instead of touching Safaricom.

**Structure already in place**

- `src/server/payments/mpesa.ts` — Daraja OAuth token cache (`getAccessToken`),
  Kenyan phone normalisation (07xx / 2547xx / +2547xx → `2547XXXXXXXX`), and
  `expressStkPush()` implementing **Lipa na M-Pesa Online** STK push end-to-end.
- `src/server/payments/subscriptions.ts` — plan registry bridge
  (`FEATURED_LISTING`, `PREMIUM_LANDLORD`, `VERIFIED_BADGE`), pending-row creation,
  and `activateSubscription()` which atomically marks the subscription ACTIVE and
  grants its entitlement (featured placement or verified badge), posting a
  notification to the landlord.
- `src/app/api/payments/mpesa/callback/route.ts` — the Daraja webhook. Validates the
  STK callback envelope, locates the subscription by `checkoutRequestId`, activates
  on success (ResultCode 0) or records the failure reason, and always ACKs with
  `{ ResultCode: 0 }` so Safaricom stops retrying.
- `prisma.Subscription` stores plan, amount (KES), status, provider, receipt
  reference, period and the Daraja `checkoutRequestId`.

**To switch payments on**

1. Create an app on the [Safaricom Daraja portal](https://developer.safaricom.co.ke)
   and obtain consumer key/secret, the Paybill/Till shortcode and the Lipa na
   M-Pesa Online passkey (sandbox first, then go-live keys).
2. Set in your environment:
   ```
   MPESA_ENVIRONMENT=sandbox            # then production
   MPESA_CONSUMER_KEY=...
   MPESA_CONSUMER_SECRET=...
   MPESA_SHORTCODE=174379               # sandbox test shortcode
   MPESA_PASSKEY=...
   NEXT_PUBLIC_SITE_URL=https://your-domain
   MPESA_CALLBACK_URL=https://your-domain/api/payments/mpesa/callback
   ```
3. Build the checkout server action for the plans page:
   call `createPendingSubscription()`, then `expressStkPush()` with
   `reference: sub_<subscriptionId>`, and store the returned
   `CheckoutRequestID` on the subscription row. The webhook above then completes
   activation. Template logic lives in the two payment modules — the plans page
   currently drives discovery only.
4. Optional admin tooling: an "Approve subscription" button on
   `/admin` can call `activateSubscription()` for manual reconciliation.

Revenue model notes: **tenants are never charged** (policy), landlords get optional
featured placement / premium membership / verification — all priced in KES
(`SUBSCRIPTION_PLANS` in `src/lib/constants.ts`).

---

## Storage drivers (local / Supabase)

`src/lib/storage.ts` abstracts uploads behind one interface and validates every
upload by magic bytes (JPEG/PNG/WebP only) and 5 MB size before anything is written.

- **local** (default) — stores under `public/uploads/…`, served by Next.js.
  Zero-config for development and small self-hosted deployments.
- **supabase** — set `STORAGE_DRIVER="supabase"` plus:
  ```
  SUPABASE_URL=https://<project>.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=<server-side key, keep secret>
  SUPABASE_STORAGE_BUCKET=property-images
  ```
  Create a **private** bucket named `property-images`; the app requests signed
  uploads server-side. The service-role key must only ever exist on the server —
  it bypasses row-level security by design.

`.env.example` documents every variable; nothing secret is prefixed
`NEXT_PUBLIC_`.

---

## Switching from SQLite to PostgreSQL

1. In `prisma/schema.prisma`: `provider = "postgresql"`.
2. Point `DATABASE_URL` at your Postgres instance.
3. `npm run db:push` (first sync) then `npm run db:seed` (optional).
4. Nothing else changes — all Prisma queries are portable.

---

## Security notes

- Passwords: bcrypt with per-hash salt; plain text never touches the database.
- Sessions: 128-bit random tokens stored only as HMAC hashes (`AUTH_SECRET`),
  HTTP-only + SameSite=Lax cookies, 30-day sliding expiry, server-side revocation.
- Authorisation: every server action re-checks `requireRole()`/ownership **server-side**;
  layout guards are UX, not the security boundary.
- Validation: Zod schemas on every action; string lengths, KES bounds, enum whitelist.
- Injection: Prisma parameterises all SQL; no raw queries.
- XSS: React escaping + no `dangerouslySetInnerHTML`; user content is text-only.
- Uploads: magic-byte sniffing (rejects renamed executables), 5 MB cap, random file names.
- Rate limiting: login, registration, reporting, uploads via `src/lib/rate-limit.ts`.
- Headers: `nosniff`, `X-Frame-Options`, referral policy and permissions policy set in
  `next.config.mjs`; run behind HTTPS in production.
- Secrets: server-only modules (`src/server/**`), never `NEXT_PUBLIC_*`; `.env` is
  git-ignored; `.env.example` is the committed template.
- Moderation: default listing status is `PENDING` — nothing is public before an
  administrator approves it; admin actions append to `AuditLog`.

---

## Project structure

```
rentlink-kenya/
├─ prisma/                  schema, seed script, dev.db
├─ scripts/                 helpers (seed, db-statistics, sample photo fetch)
├─ public/
│  ├─ uploads/              local-storage images (git-ignored)
│  └─ samples/              seeded demo photography
└─ src/
   ├─ app/
   │  ├─ (marketing)/       home, search, listing detail, about, contact, privacy, terms
   │  ├─ (auth)/            login, register
   │  ├─ (app)/             dashboards: tenant, landlord, admin, messaging, viewings,
   │  │                     favourites, notifications, plans, account, new/edit listing
   │  ├─ api/payments/      M-Pesa webhook route
   │  ├─ sitemap.ts robots.ts not-found.tsx error.tsx layout.tsx
   ├─ components/           UI kit (shadcn-style), property cards, filters, maps,
   │                        forms, message views, gallery, headers/footers
   ├─ lib/                  prisma client, auth & RBAC, queries, validators, constants,
   │                        geo, messaging, notifications, rate-limit, storage, utils
   └─ server/
      ├─ actions/           server actions: auth, properties, messages, viewings,
      │                     favorites, reports, admin, account
      └─ payments/          M-Pesa Daraja client + subscription lifecycle
```

---

## Engineering practices

- **CI gate** — `.github/workflows/ci.yml` runs typecheck, the Vitest unit suite, the production
  build and the Playwright E2E suite on every push/PR. Turn on *Settings → Branches → Protect
  `main` → Require status checks* in GitHub to stop red code from reaching production. To let CI
  deploy, add a `VERCEL_TOKEN` repository secret; otherwise Vercel's Git integration deploys.
- **Versioned migrations** — production schema changes live in `prisma/migrations/` and are
  applied automatically with `prisma migrate deploy` during the Vercel build. The baseline is
  idempotent, so it could be adopted on top of the original `db push` database. Local
  development keeps using `db push` against SQLite; regenerate the baseline with
  `node scripts/make-baseline-migration.mjs` only if the schema is reset from scratch.
- **Data rights** — Account settings → *Your data & privacy* lets users download a JSON copy of
  their data and permanently delete their account (password re-authentication required), as
  promised in the privacy policy (Kenya DPA, 2019).
- **Tests** — `npm test` (unit) and `npm run test:e2e` (Playwright, needs a seeded database:
  `npm run setup` then `npm run build`).

---

## Scripts reference

| npm script        | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `dev`             | Next dev server (http://localhost:3000)                            |
| `build`           | `prisma generate` + production build                               |
| `start`           | Serve the production build                                         |
| `lint`            | ESLint                                                             |
| `typecheck`       | `tsc --noEmit`                                                     |
| `test`            | Vitest unit suite (validation, tokens, CSV, formatting)            |
| `test:e2e`        | Playwright E2E (public journeys + auth, needs a seeded DB)         |
| `db:generate`     | Regenerate Prisma client                                           |
| `db:push`         | Push schema to the database without migrations                     |
| `db:local`        | Switch Prisma provider to SQLite + regenerate (dev default)       |
| `db:cloud`        | Switch Prisma provider to PostgreSQL + regenerate (before deploy) |
| `db:migrate`      | Create/apply a migration (`prisma migrate dev`)                    |
| `db:seed`         | Load demo accounts + listings                                      |
| `db:studio`       | Prisma Studio data browser                                         |
| `setup`           | generate + push + seed in one go                                   |

Standalone helpers (run with `npx tsx <file>`): `scripts/db-stats.mjs` (row census),
`scripts/generate-icons.mjs` (regenerate PWA icons with sharp),
`scripts/fetch-samples.ps1` (re-download demo photos — Windows PowerShell).

---

Ready to list your first house?
**Find a home:** `/properties` · **Become a landlord:** `/register?role=landlord`
