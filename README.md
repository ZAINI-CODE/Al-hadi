<p align="center">
  <img src="public/mark.svg" width="74" alt="Fun_Farmhouses garden arch">
</p>

# Fun_Farmhouses

[Explore the directory](https://fun-farmhouses.vercel.app)

[![Project checks](https://github.com/ZAINI-CODE/MultiVenue-Booking/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ZAINI-CODE/MultiVenue-Booking/actions/workflows/ci.yml)

MultiVenue-Booking powers the Fun_Farmhouses directory and the private VenueHub dashboard. The Vercel project is named `venuehub`. Guests compare venues, browse photos and video tours, and contact one WhatsApp number. Staff confirm dates and prices. Live availability, booking records and guest messages stay private.

The Lahore launch included **21 Bedian Road venues and 5 Barki Road venues**. The three illustrated examples remain hidden in the dashboard. Ask the team to confirm current rates, group size, facilities and the exact location before travelling.

## Explore the directory

- Swipe through Bedian Road and Barki Road collections. Open the menu for Garden, Terracotta or Midnight. Motion follows the device’s reduced-motion setting.
- Tap a heart to add a venue to [Saved places](https://fun-farmhouses.vercel.app/saved). Favourites and the selected theme stay in this browser. No guest account is required.
- Search by farmhouse or area. Filter by category, group size, maximum starting rate in PKR and a combination of facilities. Sort by lowest price or largest capacity.
- Tap a farmhouse photo to open its gallery, facilities, prices and WhatsApp enquiry. Farmhouse names are plain text. Guests can ask the team for directions privately on WhatsApp.
- On phones, swipe farmhouse photos and tap to open the full gallery. On desktop, select a tile and browse with the arrow keys. Each gallery has a direct link. Use **Share** on a listing to copy its link or send it through WhatsApp.
- Tap **Enquire**, choose a date, then choose a time or **Ask about all slots**. Add a guest count if known. Review and send the WhatsApp draft. The calendar uses Lahore time and disables past start times. Live availability is private. An enquiry does not create a booking.
- Visit the [Help centre](https://fun-farmhouses.vercel.app/help) for searchable questions, booking instructions, changes and privacy. [Contact support](https://fun-farmhouses.vercel.app/contact) prepares a WhatsApp or email draft for the guest to review and send. The support address is [funfarmhousedeals@gmail.com](mailto:funfarmhousedeals@gmail.com).
- Gallery, enquiry, share, menu and search each open as a page. The shared footer links to [How to book](https://fun-farmhouses.vercel.app/booking-guide), [About us](https://fun-farmhouses.vercel.app/about) and [Guest safety](https://fun-farmhouses.vercel.app/safety).
- Send a private rating and comment about that farmhouse. Messages are visible to the admin for up to 180 days and can be deleted earlier.

## Guest assistant

Open [Ask us](https://fun-farmhouses.vercel.app/assistant) from a listing to ask about that farmhouse. Try “Barki mein 70k tak pool wala farm”, then “Compare the first two” or “یہاں کتنے کمرے ہیں؟”. Staff can add room counts in the farmhouse editor. Leave an unknown count blank. The assistant shows up to three matches and carries the guest count into the existing enquiry calendar. Only the team can confirm a booking.

Each question runs a fresh listed-only PostgreSQL query. The server uses the same guest projection as the directory, with no access through the model to private records, exact street addresses or write operations. Filters check published prices, capacity, rooms and facilities. A small lexical retrieval index reuses unchanged public documents and drops removed ones on the next query. Links, images and slot rates come from the site. Question history stays in the public layout for up to eight exchanges. Only the current question, selected public names and short source excerpts can reach inference.

Add new guest guides in [publicContent.js](src/services/publicContent.js). The router, help page and assistant use this registry. Register any other new guest route there with a safe public summary. Deploy content changes with the site. Listing edits are picked up on the next question without a rebuild or training. Do not put private directions or guest data in public descriptions, captions or media.

### Inference and cost controls

- With no credentials, multilingual rules and retrieved public information serve the same cards and links. The model can suggest one of ten predefined actions. Its text is never rendered as a factual answer. Unsupported wording may need a simpler question or the support team.
- For local use install [Ollama](https://ollama.com/download), run `npm ci`, then `node scripts/ollama.mjs`. In another terminal run `node scripts/guest-dev.mjs` and open http://127.0.0.1:5180/assistant. Use `--light` on both commands for Qwen3 1.7B. The default is Qwen3 4B Instruct 2507 Q4_K_M. On low-memory machines run `ollama ps` and `ollama stop MODEL_NAME` before changing models. The preview uses the public site's read-only catalogue, requires internet for listings and never forwards chat to production. Use the regular development setup below for staff workflows.
- For hosted inference add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as server-only Vercel Production secrets on an account that stays on [Workers Free](https://developers.cloudflare.com/workers-ai/platform/pricing/). Grant only Workers AI inference access, leave `AI_PROVIDER` unset and redeploy. The selected model is [Gemma 4](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/). Never prefix credentials with `VITE_`. Set `AI_PROVIDER=off` to disable inference. No paid upgrade or custom endpoint is provisioned by the app.
- The API accepts 420 characters per question, with 12 requests per client per minute. A separate Redis counter caps hosted attempts at 70 daily across all visitors. The app limit is independent of Cloudflare's account-wide allowance. A failed quota check, invalid output or 3.5-second hosted timeout uses local rules immediately. Missing rate-limit storage or PostgreSQL fails closed with a support link.
- For the private dataset, free GPU experiment, evaluation criteria and future adapter integration, see [training notes](training/README.md). The running app has no dependency on Kaggle.

## Six-hour slots

| Slot | Lahore time | Initial rate |
| --- | --- | ---: |
| Morning | 10 AM to 4 PM | PKR 65,000 |
| Evening | 5 PM to 11 PM | PKR 65,000 |
| Night | Midnight to 6 AM | PKR 70,000 |

Midnight starts the date selected in the calendar. For the night after Saturday evening, select Sunday. The displayed night price includes the PKR 5,000 surcharge.

The [pricing migration](scripts/slot-rates.js) archived the previous prices of the 26 launch venues in `farmhouse.pricing_history` and changed only their rates and directory revision. The build no longer runs this update. Booking amounts remain independent of future rate changes.

## Manage farmhouses

1. Use your staff bookmark to sign in. Open **Farmhouses** to add a hidden draft or edit a listing. A fresh database starts with VenueHub Farmhouse, Mango Grove and Palm House as examples.
2. Enter the name, private address, public description and capacity. Include Bedian Road or Barki Road in the address for road searches. Only the road and city appear in guest data. The full address appears on staff-generated confirmation slips. Check the slip before sharing it and keep directions out of public text and images. Set the morning and evening base price. The night rate updates automatically. Older listings can be switched to slot rates. Select facilities or add a custom label with an emoji.
3. Find the farmhouse by name or road and select **Edit → Photos & cover → Upload photos**. Wait for uploads to finish, add captions, choose **Make cover** if needed and select **Save farmhouse**. Remove illustrated media and untick **Example listing** only after verifying the details. Select **Show in directory**, then save.
4. Use **Hide** to remove a venue from guest pages while keeping its bookings and messages. Reload after a stale save warning to see the latest edit.
5. In **Settings**, set the shared WhatsApp number with country code, logo, slip phone and default booking note. **Social profiles** accepts a handle or profile URL for Instagram, Facebook and X. The initial handle is `@fun_farmhouses`. Clear an individual field and save to remove that icon. **Guest feedback** lets staff filter by venue, mark messages reviewed or delete them.
6. Assign each booking to a farmhouse, record payments, print or share a confirmation slip and export private backups.

### Lahore directory

The [launch catalogue](data/lahore.json) records the source page and photo checksums for each venue. Numbered titles are the original listing references. Search accepts both Barki and Burki. Venues without a confirmed capacity appear when the guest count is blank.

The [one-time import](scripts/import-lahore.js) verified 72 photos, uploaded them to Vercel Blob and saved the directory and completion record together in PostgreSQL. The production build no longer runs this import. Edit live listings in **Farmhouses**. Changes appear on the next directory refresh without a deployment. A new checkout or redeploy leaves the saved listings in place.

### Media

Each listing accepts 25 JPG, PNG or WebP photos up to 12 MB each before resizing and four MP4 or WebM videos up to 50 MB each. Photos are resized on the device. The server authorizes direct uploads to a public Vercel Blob store. The directory stores URLs and captions in PostgreSQL. Open guest pages check the directory version every minute and when the tab becomes visible.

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

1. In Vercel, select the existing project or configure a development project. Use separate PostgreSQL, Upstash Redis and Blob stores for development. Check which database is attached before changing any records.
2. Configure the **Development** variables below. [`.env.example`](.env.example) lists the names without credentials.
3. From the project directory, run the following commands. Choose the correct team and existing project when linking.

```sh
npx vercel login
npx vercel link
npx vercel dev
```

Open the local URL printed by the CLI. Visit `/api/settings` to check the public API. Use the [Vercel CLI guide](https://vercel.com/docs/cli/dev) for local development options.

| Variable | Purpose |
| --- | --- |
| `POSTGRES_URL` | Private pooled PostgreSQL connection URL. Supabase supplies this through Vercel. |
| `ADMIN_PASSWORD` | Strong, unique password for the shared staff login |
| `ADMIN_SESSION_SECRET` | Independent random secret used to sign the seven-day session cookie |
| `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL` | REST endpoint of the selected Redis database |
| `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_TOKEN` | Server-side token with read and write access |
| `BLOB_READ_WRITE_TOKEN` | Server-only token for a public Vercel Blob store. Use a separate store for development. |
| `VITE_ENABLE_ANALYTICS` | Optional public flag. Leave unset or `false` to disable analytics. |

The Vercel Marketplace integration supplies the `KV_REST_API_*` pair. A direct Upstash connection can use the `UPSTASH_REDIS_REST_*` pair instead. Use one matching pair per environment.

Generate a fresh session secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Store it in the appropriate environment. Changing the signing secret invalidates existing sessions. Never put passwords, tokens or signing secrets in a `VITE_` variable.


To change the admin password, edit `ADMIN_PASSWORD` in the Vercel project’s Production environment and redeploy. Rotate `ADMIN_SESSION_SECRET` too if all existing sessions should end.

## Database and recovery

The source repository has no live customer records. Production uses a dedicated Supabase PostgreSQL database. Tables live in the private `farmhouse` schema with row-level security enabled. Keep the server connection in Production only. Never copy production variables into pull requests.

| Store | Records |
| --- | --- |
| PostgreSQL settings, venues, facilities and media | Shared details, revisions, prices, amenities and ordered image or video links |
| PostgreSQL pricing history | Previous rates from the one-time slot update |
| PostgreSQL imports | Completed catalogue batches to prevent repeat imports |
| PostgreSQL bookings | Venue, date, slot, private guest details, amounts and notes |
| PostgreSQL feedback | Private messages with review status and expiry. Reads exclude expired messages, and Supabase Cron purges them daily. |
| Upstash Redis | Login, submission and duplicate limits. Original directory and booking keys are retained as a historical copy only. |
| Vercel Blob | Public media files |
| Booking export | Private snapshot of bookings only |

### Moving from Redis

1. Back up PostgreSQL and Redis before changing the database connection. Stop legacy writers or deploy the migration guard first. Keep a separate backup of the public media.
2. With matching source and destination credentials, run `node scripts/migrate.js --check`. It verifies an import and rolls it back when the schema is new. Check the selected databases before proceeding.
3. Run `node scripts/migrate.js --apply` once to initialize a local development database. The production build runs this after the frontend succeeds. Verify the import in the deployment log. A transaction preserves IDs, media order, amounts and original feedback timestamps. Any comparison failure aborts the transaction.
4. Existing installations are checked without reimporting Redis. After cutover, restore from a current PostgreSQL backup if needed. Returning to an old Redis release can lose later changes.

To run the database integration test on Linux, create an empty disposable PostgreSQL database named `farmhouse_test` accessible to the current user via a local Unix socket. Run `TEST_PG_DATABASE=farmhouse_test npm test`. Use a fresh database for each run. Without the variable the suite skips the database test.

To recover from a booking export, open **Admin → Backup**, export the current list first and keep the file private. Select a trusted JSON export and review the record count. **Replace bookings** overwrites the entire shared list. It does not merge records or restore settings. The server rejects empty files, duplicate IDs, repeated farmhouse, date and slot combinations, and malformed booking records. Use **Clear All Bookings** only when you intend to empty the database's booking list.

## Booking rules

| Slot | Local venue time |
| --- | --- |
| Morning | 10:00 AM – 4:00 PM |
| Evening | 5:00 PM – 11:00 PM |
| Night | 1:00 AM – 6:00 AM |
| Custom | Staff enter a start and end time |


Older bookings without a farmhouse ID belong to `al-hadi`. Restore the original directory before importing a backup with other IDs. The server checks for duplicate slots by farmhouse and date. Different farmhouses can host events at the same time. Staff must check any custom hours against fixed bookings. A unique database constraint prevents duplicate slots during simultaneous requests. Backup restores run inside a transaction.

## Architecture and privacy

React Router loads guest pages and private staff tools separately. Vite and Tailwind build the interface. Vercel Functions access PostgreSQL, use Upstash Redis for abuse prevention and authorize Blob uploads. The service worker skips all API requests. Live data requires an internet connection.

| API | Access |
| --- | --- |
| `GET /api/settings` | Listed farmhouses, brand, logo, public social profiles and central WhatsApp number |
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
3. Deploy, then check the public pages and the signed-out dashboard redirect. Test booking creation, PDF output and backup restore on a separate development database before using real records.
4. For optional [Vercel Web Analytics](https://vercel.com/docs/analytics/package), enable the service and set `VITE_ENABLE_ANALYTICS=true` before building. The [event filter](src/services/analytics.js) admits only known guest page views and removes query strings and fragments.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Login or directory returns HTML | Run `npx vercel dev` so that the API routes are available. |
| Empty dashboard on a new machine | Verify the selected Vercel project, environment and PostgreSQL connection before importing anything. |
| Media changes fail to save | Check the public Blob connection and file limits. Keep the directory under 4.4 MB. |
| Vercel reports `DEPLOYMENT_NOT_FOUND` | Check the project's active deployment and assigned domain. Verify the URL before adding it to GitHub About. |

[Project checks](.github/workflows/ci.yml) run the [Node tests](tests), production build and dependency audit on pushes and pull requests to `main`. Run `npm test`, `npm run build` and `npm audit` locally before publishing changes.
