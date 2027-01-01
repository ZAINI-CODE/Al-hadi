import { createHash, randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { put } from '@vercel/blob';
import { database, closeDatabase } from '../api/_lib/db.js';
import { readDirectory, writeDirectory } from '../api/_lib/directory.js';
import { validateDirectory } from '../api/_lib/venues.js';
import catalogue from '../data/lahore.json' with { type: 'json' };

const hosts = new Set([
  'venuehub.pk', 'pub-3308db9115814dc1934aaddf60c62033.r2.dev', 'sukhsarayefarm.com',
  'eventaffairs.pk', 'rungvillafarmhouse.com', 'd10gxw1e8w7mt0.cloudfront.net'
]);
const samples = new Set(['al-hadi', 'mango-grove', 'palm-house']);
const batch = 'lahore-01';

export async function readPhoto(photo) {
  const url = new URL(photo.url);
  if (url.protocol !== 'https:' || url.port || url.username || url.password || !hosts.has(url.hostname)) {
    throw new Error('Invalid image origin.');
  }
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!res.ok || !res.body) throw new Error('Image unavailable.');
  const chunks = [];
  let size = 0;
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new Error('Image too large.');
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (createHash('sha256').update(bytes).digest('hex') !== photo.sha) throw new Error('Source image changed.');
  return bytes;
}

async function upload(photo, bytes) {
  const file = await put(`venues/lahore-${photo.sha}.${photo.ext}`, bytes, {
    access: 'public', contentType: photo.ext === 'webp' ? 'image/webp' : 'image/jpeg',
    addRandomSuffix: false, allowOverwrite: true
  });
  return file.url;
}

async function processPhotos(photos, run, stage) {
  const result = new Map();
  const queue = [...photos];
  async function worker() {
    while (queue.length) {
      const photo = queue.shift();
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          result.set(photo.sha, await run(photo));
          break;
        } catch {
          if (attempt === 3) {
            queue.length = 0;
            throw new Error(stage + ' failed for image ' + photo.sha.slice(0, 12));
          }
          await delay(attempt * 1200);
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return result;
}

export function mergeCatalogue(current, urls) {
  const ids = new Set(current.farms.map(f => f.id));
  if (current.farms.length + catalogue.length > 100) throw new Error('Directory limit exceeded.');
  const farms = catalogue.map(({ source, photos, ...listing }) => {
    if (ids.has(listing.id) || !photos.length) throw new Error('Conflicting or incomplete venue.');
    return {
      ...listing, listed: true, example: false, videos: [],
      photos: photos.map(({ sha, caption }) => ({ src: urls.get(sha), caption }))
    };
  });
  // Pin IDs from the reviewed catalogue. The public settings API cannot supply arbitrary IDs.
  const added = validateDirectory({ ...current, farms }, { ...current, farms: farms.map(({ id }) => ({ id })) });
  const previous = current.farms.map(f => samples.has(f.id) && f.example ? { ...f, listed: false } : f);
  return { ...current, revision: randomUUID(), farms: [...added.farms, ...previous] };
}

export async function importLahore(sql, prepare) {
  await sql.begin(async tx => {
    await tx`CREATE TABLE IF NOT EXISTS farmhouse.imports (
      name text PRIMARY KEY, completed_at timestamptz NOT NULL DEFAULT now()
    )`;
    await tx`ALTER TABLE farmhouse.imports ENABLE ROW LEVEL SECURITY`;
  });
  if ((await sql`SELECT 1 FROM farmhouse.imports WHERE name = ${batch}`).length) return false;
  const before = await readDirectory(sql);
  // Fetch outside the database transaction. A stale revision cancels the entire publish.
  const next = mergeCatalogue(before, await prepare());
  return sql.begin(async tx => {
    const claimed = await tx`INSERT INTO farmhouse.imports (name) VALUES (${batch})
      ON CONFLICT DO NOTHING RETURNING name`;
    if (!claimed.length) return false;
    if (!await writeDirectory(tx, next, before)) throw new Error('Concurrent directory edit.');
    if (!isDeepStrictEqual(await readDirectory(tx), next)) throw new Error('Directory verification failed.');
    return true;
  });
}

async function main() {
  const env = process.env;
  if (env.VERCEL_ENV !== 'production' || env.VERCEL_GIT_COMMIT_REF !== 'main') return;
  const photos = catalogue.flatMap(f => f.photos);
  try {
    const changed = await importLahore(database(), async () => {
      if (!env.BLOB_READ_WRITE_TOKEN) throw new Error('Missing Blob configuration.');
      const bytes = await processPhotos(photos, readPhoto, 'Download');
      console.log('Verified Lahore photos:', bytes.size);
      return processPhotos(photos, photo => upload(photo, bytes.get(photo.sha)), 'Upload');
    });
    console.log(changed ? `Published ${catalogue.length} Lahore venues and ${photos.length} photos.` : 'Lahore batch already applied.');
  } finally {
    await closeDatabase();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    const safe = /^(Download|Upload) failed for image [0-9a-f]{12}$|^(Missing Blob configuration|Concurrent directory edit|Directory verification failed)\.$/;
    console.error('Lahore import stopped.', safe.test(error.message) ? error.message : 'Check storage and catalogue.');
    process.exitCode = 1;
  });
}
