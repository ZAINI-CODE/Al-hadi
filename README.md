# AL HADI FARMHOUSE — Booking Website & Admin

A public website for Al Hadi Farmhouse — photo gallery, facilities, location, and a **live availability checker** anyone can use — paired with a password-protected admin area for managing bookings. Built with React, Vite, and Tailwind CSS on the frontend, with small Vercel Serverless Functions and a Redis database (via Vercel's Marketplace/Upstash) on the backend.

## Why this isn't LocalStorage-only anymore

The previous version of this app kept all data in the browser's LocalStorage, which only that one browser can see. That's fine for an admin-only tool, but it can't power a *public* "is this date free?" checker — every visitor's browser has its own separate, empty LocalStorage. So bookings now live in a small shared Redis database, reachable through a few serverless API routes:

- **Public** visitors can only ever see `/api/availability` and `/api/settings` (GET) — which date+slot combinations are booked, plus business info like the logo, facilities, and gallery. **Never** names, phone numbers, or payment amounts.
- **Admin** routes (`/api/bookings`, `/api/backup`, and writing to `/api/settings`) require a valid login session and return/accept full booking detail.

## Features

### Public website
- **Home** — hero section, facilities preview, gallery preview, location teaser.
- **Gallery** — full photo grid (photos are uploaded by the admin in Settings).
- **Facilities** — everything included with a booking, with icons.
- **Location** — address, phone/WhatsApp, and a "Open in Google Maps" link built from the address.
- **Check Availability** — pick a date, see Morning / Evening / Night marked Free or Booked, then message the business on WhatsApp to lock it in. No payment or customer information is ever shown publicly.

### Admin (password-protected, under `/admin`)
- **Dashboard** — today's/upcoming bookings, total revenue, pending payments, recent activity, quick actions.
- **Booking calendar** in the sidebar — dot-marks any date with a booking, click to jump to a filtered list.
- **Full booking CRUD** — auto-generated Booking ID (`AHF-2026-001`), fixed time slots (Morning 10 AM–4 PM, Evening 5 PM–11 PM, Night 1 AM–6 AM) with automatic timing display, Event Type (Birthday, Family Gathering, Pool Party, etc. — there's no "Farm Name" field since this is a single-property business), search & filters.
- **Double-booking protection** — same date + slot can't be booked twice, checked both instantly in the UI and authoritatively on the server.
- **Booking slip** — premium dark single-page confirmation slip with Print / Download PDF / Share (WhatsApp/Email via the native share sheet).
- **Settings** — logo, business name, tagline, contact info, **Facilities list**, and **Gallery** (multi-photo upload — resized automatically before it's stored) — all of which feed the public site live.
- **Backup** — export/import a `bookings.json` file, or clear all data.
- **Installable PWA** — installing (via the browser's install prompt) opens straight to the admin dashboard.

## Technology Stack

- React 18 + Vite, Tailwind CSS, React Router v6, Framer Motion, React Icons
- html2pdf.js (PDF export, dynamically imported)
- **Vercel Serverless Functions** (`/api`) — plain Node, no Express, no separate backend process
- **Redis database** — via Vercel's Marketplace (Upstash), using `@upstash/redis`
- Cookie-based admin session (HMAC-signed, no third-party auth service)

## Project Structure

```
api/
  _lib/
    kv.js               The only file that talks to the database
    auth.js             Signed-cookie session helpers (login/logout/check)
    bookings-logic.js   Pure business logic (ID gen, conflict check, validation)
  login.js  logout.js  me.js       Auth endpoints
  bookings.js                      Admin CRUD (GET/POST/PUT/DELETE)
  backup.js                        Admin restore/clear
  settings.js                      GET public, PUT admin-only
  availability.js                  GET public — date+slot only, no PII
src/
  layouts/
    PublicLayout.jsx     Public site header/footer/nav
    AdminLayout.jsx       Admin sidebar/topbar shell
  pages/
    public/               Home, Gallery, Facilities, Location, Availability
    (admin pages at top level: Dashboard, Bookings, Settings, ...)
  components/            Reusable UI, including RequireAdmin (route guard)
  context/DataContext.jsx  App state — calls services/api.js, never fetch() directly
  services/
    api.js               The only file that calls the backend
    constants.js          Client-safe constants (time slots, event types, defaults)
  utils/                 Formatting, image resizing, facility-icon mapping
public/
  manifest.json  sw.js  icons/
```

## Environment Variables

Set these in your Vercel project (**Settings → Environment Variables**) — never commit them:

| Variable | Purpose |
|---|---|
| `ADMIN_PASSWORD` | The password for `/admin/login`. Pick something strong — this protects customer names, phone numbers, and payment amounts. |
| `ADMIN_SESSION_SECRET` | A long random string used to sign the login session cookie. Generate one with `openssl rand -hex 32` (or any long random string) — it doesn't need to be memorable, just secret. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Injected **automatically** when you connect a Redis database to the project (see below) — you don't set these by hand. |

## One-Time Setup: Database (Redis via Vercel Marketplace)

Vercel's standalone "KV" product has been folded into its Marketplace, provisioned through Upstash — same underlying Redis database, just a different button.

1. In your Vercel project, go to the **Storage** tab.
2. Click **Upstash** ("Serverless DB (Redis, Vector, Queue, Search)").
3. Choose **let Vercel manage it** (simplest — no separate Upstash account needed), then pick **Redis** as the product.
4. Name the database, pick a region, create it.
5. When asked which project to connect it to, select this project. Check all three environments (Production, Preview, Development). **Leave "Custom Prefix" blank** — the code expects the default `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` names exactly.
6. Redeploy (Deployments tab → ⋯ on the latest deployment → Redeploy) so the new environment variables take effect.

## Local Development

Requires Node.js 18+ and the [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel`).

**Important:** plain `npm run dev` (Vite) only serves the frontend — it can't run the `/api` serverless functions, so login, bookings, and availability won't work that way. For full local development:

```bash
npm install
vercel link        # first time only — connects this folder to your Vercel project
vercel env pull .env.local   # pulls ADMIN_PASSWORD, KV_* vars etc. from Vercel
vercel dev          # runs both the frontend AND the /api functions locally
```

If you just want to work on the public site's static layout/design without touching data, `npm run dev` (plain Vite) is fine — the public pages will simply show empty/placeholder state without a working `/api`.

## Production Build

```bash
npm run build
```

Outputs a static frontend to `dist/`. The `/api` functions aren't part of this build — Vercel deploys them separately as serverless functions.

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. In Vercel: **Add New → Project → Import** your repository.
3. Framework should auto-detect as **Vite**. Build command `npm run build`, output directory `dist` (already set in `vercel.json`).
4. Add the environment variables above (`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) before or after the first deploy.
5. Attach a Redis database as described above.
6. Deploy. The site is now live at your Vercel URL, always on — the public pages and availability checker work for any visitor, and `/admin` is behind your password.

`vercel.json` rewrites all non-`/api` routes to `index.html` (so React Router handles client-side navigation) while leaving `/api/*` alone so the serverless functions actually run.

## Uploading Real Photos & Facilities

Log in at `/admin/login`, go to **Settings**:
- **Logo** — used in the header, footer, admin sidebar, and booking slip.
- **Gallery** — upload as many real photos as you like (resized automatically to keep the database small); add an optional caption to each. They appear on the public Home and Gallery pages immediately after saving.
- **Facilities** — add/remove items freely; each gets a matching icon automatically based on its name (e.g. "Swimming Pool" gets a pool icon).

## How the Public Availability Checker Works

`/api/availability` returns only `{ date, slot }` pairs for every existing booking — built specifically to exclude names, phone numbers, and money (see `toPublicAvailability()` in `api/_lib/bookings-logic.js`, the one function allowed to shape that public view). The Availability page cross-references the selected date against that list to mark each of the three slots Free or Booked, then offers a WhatsApp link to actually make contact — the site itself never takes a booking or payment directly.

## How Admin Login Works

There's a single shared password (`ADMIN_PASSWORD`), not individual staff accounts — appropriate for a small, single-property business. On success, the server sets an HTTP-only, signed cookie valid for 7 days; every admin API route checks that cookie before returning or accepting any data. There's no way to view `/admin/bookings` or any customer/payment data without it.

## How to Install as a PWA on Mobile

**Android (Chrome):** Open `/admin`, tap the **Install** banner, or use the browser menu → **Install app**.

**iPhone (Safari):** Open `/admin` in Safari, tap **Share → Add to Home Screen**.

**Desktop (Chrome/Edge):** Click the install icon in the address bar.

Installing opens straight to the admin dashboard (after login) — the public site doesn't need installing, it's just a normal website.
