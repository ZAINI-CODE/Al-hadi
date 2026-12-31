<p align="center">
  <img src="public/mark.svg" width="74" alt="Fun_Farmhouses garden arch">
</p>

# Fun_Farmhouses

[Explore the directory](https://fun-farmhouses.vercel.app) · [Staff sign-in](https://fun-farmhouses.vercel.app/admin/login)

[![Project checks](https://github.com/ZAINI-CODE/MultiVenue-Booking/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ZAINI-CODE/MultiVenue-Booking/actions/workflows/ci.yml)

MultiVenue-Booking powers a farmhouse directory and one private booking dashboard. Guests compare venues, browse photos and video tours, and contact one WhatsApp number. Staff confirm dates and prices. Live availability, booking records and guest messages stay private.

> **Example listings** use illustrated photos and video slideshows. Prices, locations, capacities and facilities are for demonstration. Replace them with verified details before offering a property.

## Explore the directory

- Browse rotating highlights or pause them. Choose Garden, Terracotta or Midnight. The banner respects reduced-motion preferences.
- Search by farmhouse or area. Filter by group size, starting rate in PKR and facility. Sort by lowest price or largest capacity.
- Open a farmhouse to see its gallery, emoji facilities, morning and evening rates, directions for real listings and a prefilled WhatsApp enquiry.
- Send a private rating and comment about that farmhouse. Messages are visible to the admin for up to 180 days and can be deleted earlier.

## Manage farmhouses

1. Sign in at `/admin/login`. Open **Farmhouses** to add a hidden draft or edit a listing. A fresh database starts with Al Hadi Farmhouse, Mango Grove and Palm House as examples.
2. Enter the name, area, description, capacity and prices. Leave an unknown price blank for **On request**. Select facilities or add a custom label with an emoji.
3. Add photos and tours. Set the first photo as the cover and write captions. Remove illustrated media and untick **Example listing** only after verifying the details. Select **Show in directory**, then save.
4. Use **Hide** to remove a venue from guest pages while keeping its bookings and messages. Reload after a stale save warning to see the latest edit.
5. In **Settings**, set the shared WhatsApp number with country code, logo, slip phone and default booking note. **Guest feedback** lets staff filter by venue, mark messages reviewed or delete them.
6. Assign each booking to a farmhouse, record payments, print or share a confirmation slip and export private backups.

### Media

Each listing accepts 25 JPG, PNG or WebP photos up to 12 MB each before resizing and four MP4 or WebM videos up to 50 MB each. Photos are resized on the device. The server authorizes direct uploads to a public Vercel Blob store. The directory stores URLs and captions in Redis.

Upload only material that may be publicly accessible. Unsaved or removed uploads can still be accessed by URL. Remove unwanted files separately in Vercel Blob after checking that no listing uses them.

## Set up the project

Use **Node.js 24**, npm and Git. From an existing checkout, start with `npm ci`.

```sh
git clone https://github.com/ZAINI-CODE/MultiVenue-Booking.git
cd MultiVenue-Booking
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

Open the local URL printed by the CLI. Visit `/api/settings` to check the public API and `/admin/login` to sign in. Use the [Vercel CLI guide](https://vercel.com/docs/cli/dev) for local development options.

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Strong, unique password for the shared staff login |
| `ADMIN_SESSION_SECRET` | Independent random secret used to sign the seven-day session cookie |
| `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL` | REST endpoint of the selected Redis database |
| `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_TOKEN` | Server-side token with read and write access |
| `BLOB_READ_WRITE_TOKEN` | Server-only token for a public Vercel Blob store. Use a separate store for development. |
| `VITE_ENABLE_ANALYTICS` | Optional public flag. Leave unset or `false` to disable analytics. |

The Vercel Marketplace integration supplies the `KV_REST_API_*` pair. A direct Upstash connection can use the `UPSTASH_REDIS_REST_*` pair instead. Use one matching pair per environment.

Generate a fresh session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Store it in the appropriate environment. Changing the signing secret invalidates existing sessions. Never put passwords, tokens or signing secrets in a `VITE_` variable.


To change the admin password, edit `ADMIN_PASSWORD` in the Vercel project’s Production environment and redeploy. Rotate `ADMIN_SESSION_SECRET` too if all existing sessions should end.

## Recover existing data

**A Git checkout restores the application code.** The original database holds the operating data. If you are moving to a new computer, first identify the original Vercel project and Upstash database. A new empty database will show the default settings and no bookings.

| Where to look | What it contains |
| --- | --- |
| GitHub | Source, commit history, app icons, configuration templates and tests |
| Vercel | Project configuration, deployment history and environment variables |
| Redis key `al_hadi_bookings` | Guest details, dates, slots, payments and notes |
| Redis key `al_hadi_settings` | Original settings used until the first directory save |
| Redis key `ff:directory:v1` | Farmhouses, rates, facilities, media references and shared settings |
| Redis keys `ff:message:*` | Private feedback with automatic expiry |
| Public Blob store | Uploaded photos, videos and logos |
| Exported JSON | A snapshot of the booking list only |

To recover from a booking export, open **Admin → Backup**, export the current list first and keep the file private. Select a trusted JSON export and review the record count. **Replace bookings** overwrites the entire shared list. It does not merge records or restore settings. The server rejects empty files, duplicate IDs, repeated farmhouse, date and slot combinations, and malformed booking records. Use **Clear All Bookings** only when you intend to empty the database's booking list.

## Booking rules

| Slot | Local venue time |
| --- | --- |
| Morning | 10:00 AM – 4:00 PM |
| Evening | 5:00 PM – 11:00 PM |
| Night | 1:00 AM – 6:00 AM |
| Custom | Staff enter a start and end time |


Older bookings without a farmhouse ID belong to `al-hadi`. Restore the original directory before importing a backup with other IDs. The server checks for duplicate slots by farmhouse and date. Different farmhouses can host events at the same time. Staff must check any custom hours against fixed bookings. Coordinate edits because each booking save writes the entire booking list.

## Architecture and privacy

React Router loads guest pages and private staff tools separately. Vite and Tailwind build the interface. Vercel Functions connect to Upstash Redis and authorize Blob uploads. The service worker skips all API requests. Live data requires an internet connection.

| API | Access |
| --- | --- |
| `GET /api/settings` | Listed farmhouses, brand, logo and central WhatsApp number |
| `GET /api/settings?scope=admin`, `PUT /api/settings` | Staff only, including drafts and slip settings |
| `GET /api/availability` | Retired with HTTP 410, no dates or bookings |
| `POST /api/feedback` | Validated guest form for a published farmhouse, with rate and duplicate limits |
| `GET`, `PATCH`, `DELETE /api/feedback` | Private staff inbox |
| `POST /api/media` | Authenticated, short-lived upload authorization |
| `/api/login`, `/api/me`, `/api/logout` | Password login and signed HTTP-only session cookie |
| `/api/bookings`, `/api/backup` | Staff only |

## Deployment

1. Connect the repository's `main` branch to a Vercel project using Node.js 24. [`vercel.json`](vercel.json) sets the build command, output folder and single-page routing. Vercel serves the `api/` functions separately.
2. Verify the Production environment variables and database connection. Keep preview and development writes isolated from production.
3. Deploy, then check the public pages and signed-out redirect at `/admin`. Test booking creation, PDF output and backup restore on a separate development database before using real records.
4. For optional [Vercel Web Analytics](https://vercel.com/docs/analytics/package), enable the service and set `VITE_ENABLE_ANALYTICS=true` before building. The [event filter](src/services/analytics.js) admits only known guest page views and removes query strings and fragments.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Login or directory returns HTML | Run `npx vercel dev` so that the API routes are available. |
| Empty dashboard on a new machine | Verify the selected Vercel project, environment and Redis database before importing anything. |
| Media changes fail to save | Check the public Blob connection and file limits. Keep the directory under 4.4 MB. |
| Vercel reports `DEPLOYMENT_NOT_FOUND` | Check the project's active deployment and assigned domain. Verify the URL before adding it to GitHub About. |

[Project checks](.github/workflows/ci.yml) run the [Node tests](tests), production build and dependency audit on pushes and pull requests to `main`. Run `npm test`, `npm run build` and `npm audit` locally before publishing changes.
