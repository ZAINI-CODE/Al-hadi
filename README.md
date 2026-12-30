<p align="center">
  <img src="public/icons/icon-192.png" width="84" height="84" alt="Al Hadi Farmhouse monogram">
</p>

# Al Hadi Farmhouse

[Live website](https://al-hadi-seven.vercel.app) · [Check availability](https://al-hadi-seven.vercel.app/availability)

[![Project checks](https://github.com/ZAINI-CODE/Al-hadi/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ZAINI-CODE/Al-hadi/actions/workflows/ci.yml)

Al Hadi Farmhouse is a booking website for a single event venue. Guests can compare rates, see the facilities and check dates before contacting the team on WhatsApp. Staff confirm each reservation in a private dashboard, record payments and issue a printable confirmation slip.

[Set up the project](#set-up-the-project) · [Recover existing data](#recover-existing-data) · [Booking rules](#booking-rules) · [Deployment](#deployment)

## What the app does

| Area | What you can do |
| --- | --- |
| Public website | Explore the gallery, videos, facilities, location and PKR rates for mornings, weekdays and weekends. |
| Availability | Select a date, review occupied slots and start a WhatsApp inquiry. Staff confirm the booking separately. |
| Dashboard | See today's bookings, the next seven days, recent records, total booking value and pending payments. |
| Reservations | Search and filter bookings, assign a time slot, record the event and guest count, and track the advance and balance. |
| Confirmation slips | Print, download a PDF or share a file on supported devices. |
| Settings and backup | Update public information and media, export booking records, or restore a validated backup. |

The public site takes inquiries. It does not reserve a slot or charge a card. The dashboard's revenue figure adds up booking totals, including amounts still owed.

## Set up the project

Use **Node.js 24**, npm and Git. From an existing checkout, start with `npm ci`.

```sh
git clone https://github.com/ZAINI-CODE/Al-hadi.git
cd Al-hadi
npm ci
npm test
npm run build
```

The tests use sample records and require no Redis credentials. The production frontend goes to `dist/`. Run `npm run dev` for layout work or `npm run preview` to view the built frontend. Both commands serve the frontend only.

### Run the site and API together

1. In Vercel, select the existing project or configure a development project. Use a separate Upstash Redis database for development. Check which database is attached before changing any records.
2. Configure the **Development** variables below. [`.env.example`](.env.example) lists the names without credentials.
3. From the project directory, run the following commands. Choose the correct team and existing project when linking.

```sh
npx vercel login
npx vercel link
npx vercel dev
```

Open the local URL printed by the CLI. Visit `/availability` to check the public API and `/admin/login` to sign in. Use the [Vercel CLI guide](https://vercel.com/docs/cli/dev) for local development options.

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Strong, unique password for the shared staff login |
| `ADMIN_SESSION_SECRET` | Independent random secret used to sign the seven-day session cookie |
| `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL` | REST endpoint of the selected Redis database |
| `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_TOKEN` | Server-side token with read and write access |
| `VITE_ENABLE_ANALYTICS` | Optional public flag. Leave unset or `false` to disable analytics. |

The Vercel Marketplace integration supplies the `KV_REST_API_*` pair. A direct Upstash connection can use the `UPSTASH_REDIS_REST_*` pair instead. Use one matching pair per environment.

Generate a fresh session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Store it in the appropriate environment. Changing the signing secret invalidates existing sessions. Never put passwords, tokens or signing secrets in a `VITE_` variable.

### First sign-in with an empty database

1. Open `/admin/login` and enter the production `ADMIN_PASSWORD` from Vercel. Keep this shared password private.
2. In **Settings**, confirm the venue name and facilities, then add the phone, WhatsApp number with country code, address, rates and photos.
3. Check the public pages after the cache refreshes. An empty booking list displays free slots. Reconcile existing reservations before accepting inquiries.

## Recover existing data

**A Git checkout restores the application code.** The original database holds the operating data. If you are moving to a new computer, first identify the original Vercel project and Upstash database. A new empty database will show the default settings and no bookings.

| Where to look | What it contains |
| --- | --- |
| GitHub | Source, commit history, app icons, configuration templates and tests |
| Vercel | Project configuration, deployment history and environment variables |
| Redis key `al_hadi_bookings` | Guest details, dates, slots, payments and notes |
| Redis key `al_hadi_settings` | Venue details, pricing, logo, hero image, facilities and gallery media |
| Exported JSON | A snapshot of the booking list only |

To recover from a booking export, open **Admin → Backup**, export the current list first and keep the file private. Select a trusted JSON export and review the record count. **Replace bookings** overwrites the entire shared list. It does not merge records or restore settings. The server rejects empty files, duplicate IDs, repeated date and slot pairs, and malformed booking records. Use **Clear All Bookings** only when you intend to empty the database's booking list.

## Booking rules

| Slot | Local venue time |
| --- | --- |
| Morning | 10:00 AM – 4:00 PM |
| Evening | 5:00 PM – 11:00 PM |
| Night | 1:00 AM – 6:00 AM |
| Custom | Staff enter a start and end time |

Each booking has a yearly ID such as `AHF-2027-001`. The client and server check for a repeated date and slot. A custom booking generates a notice on the public calendar. Staff should check the actual hours against fixed slots, since the app compares slot names and allows only one Custom entry per date.

The server reads and writes the booking list as a whole. Coordinate simultaneous edits between staff to avoid overwriting changes. Public availability can briefly lag behind a save because the API uses a short shared cache.

## Architecture and privacy

The [React routes](src/App.jsx) load guest and staff pages on demand. [DataContext](src/context/DataContext.jsx) uses the [API client](src/services/api.js) to reach Vercel Functions. The [storage module](api/_lib/kv.js) connects those functions to Upstash Redis. Vite builds the frontend with Tailwind CSS, React Router and Framer Motion. PDF export loads `html2pdf.js` only when needed.

| API | Access and response |
| --- | --- |
| `GET /api/availability` | Public. Each entry contains only `date` and `slot`. |
| `GET /api/settings` | Public. Keep the business information, default slip note and uploaded media suitable for visitors. |
| `POST /api/login`, `GET /api/me`, `POST /api/logout` | Start, check or clear a signed, HTTP-only session. |
| `/api/bookings` | Staff only. Read, create, edit or delete reservations. |
| `PUT /api/settings` | Staff only. Publish updated venue information. |
| `POST /api/backup`, `DELETE /api/backup` | Staff only. Replace or clear the booking list. |

On Vercel, the login endpoint allows eight attempts per IP address per minute. Short-lived Redis counters use a keyed digest of the address. Login pauses if the counter is unavailable. Admin and API paths request no indexing.

The installable app opens at `/admin`. Its [service worker](public/sw.js) keeps static assets for repeat visits and skips API requests. Live data needs a connection. Booking exports and confirmation PDFs contain personal information. Store them outside the repository.

## Deployment

1. Connect the repository's `main` branch to a Vercel project using Node.js 24. [`vercel.json`](vercel.json) sets the build command, output folder and single-page routing. Vercel serves the `api/` functions separately.
2. Verify the Production environment variables and database connection. Keep preview and development writes isolated from production.
3. Deploy, then check the public pages and signed-out redirect at `/admin`. Test booking creation, PDF output and backup restore on a separate development database before using real records.
4. For optional [Vercel Web Analytics](https://vercel.com/docs/analytics/package), enable the service and set `VITE_ENABLE_ANALYTICS=true` before building. The [event filter](src/services/analytics.js) admits only known guest page views and removes query strings and fragments.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Login or availability returns HTML | Run `npx vercel dev` so that the API routes are available. |
| Empty dashboard on a new machine | Verify the selected Vercel project, environment and Redis database before importing anything. |
| Media changes fail to save | Keep individual clips under 3 MB and the entire settings document, including encoded images and videos, within 4.4 MB. |
| Vercel reports `DEPLOYMENT_NOT_FOUND` | Check the project's active deployment and assigned domain. Verify the URL before adding it to GitHub About. |

[Project checks](.github/workflows/ci.yml) run the [Node tests](tests), production build and dependency audit on pushes and pull requests to `main`. Run `npm test`, `npm run build` and `npm audit` locally before publishing changes.
