import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { closeDatabase, database } from '../api/_lib/db.js';
import { readDirectory, writeDirectory } from '../api/_lib/directory.js';
import { insertFeedback, readBookings, readFeedback, replaceBookings } from '../api/_lib/records.js';
import { sourceSnapshot } from './legacy.js';

const byId = entries => entries.slice().sort((a, b) => a.id.localeCompare(b.id));
const rollback = new Error('Dry run complete.');

export async function migrate(sql, load, dryRun = true) {
  const schema = await readFile(new URL('../db/001-directory.sql', import.meta.url), 'utf8');
  let result;
  try {
    await sql.begin(async tx => {
      await tx`SET LOCAL lock_timeout = '15s'`;
      await tx`SELECT pg_advisory_xact_lock(67458101)`;
      const [state] = await tx`SELECT to_regclass('farmhouse.settings') IS NOT NULL AS ready`;
      if (state.ready) {
        await readDirectory(tx);
        await tx`SELECT 1 FROM farmhouse.bookings, farmhouse.feedback LIMIT 0`;
        result = 'Existing PostgreSQL directory verified. Redis import skipped.';
        return;
      }
      const now = Date.now();
      const { settings, bookings, feedback } = await load(now);
      // Static schema from this repository. Never interpolate external values into DDL.
      await tx.unsafe(schema).simple();
      await writeDirectory(tx, settings);
      await replaceBookings(tx, bookings);
      await insertFeedback(tx, feedback);
      if (!isDeepStrictEqual(settings, await readDirectory(tx)) ||
          !isDeepStrictEqual(byId(bookings), byId(await readBookings(tx))) ||
          !isDeepStrictEqual(byId(feedback), byId(await readFeedback(tx, 0, feedback.length + 1, now)))) {
        throw new Error('PostgreSQL verification failed.');
      }
      if (process.env.VERCEL_ENV === 'production' && process.env.SUPABASE_URL) {
        await tx`CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog`;
        await tx`SELECT cron.schedule('farmhouse-expiry', '10 2 * * *',
          'DELETE FROM farmhouse.feedback WHERE expires_at <= extract(epoch from now()) * 1000')`;
      }
      result = 'Verified migration of directory, bookings and feedback. Venues: ' + settings.farms.length;
      if (dryRun) throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
    result += ' (dry run rolled back)';
  }
  return result;
}

async function main() {
  const mode = process.argv[2];
  if (!['--check','--apply'].includes(mode)) throw new Error('Choose a migration mode.');
  if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
    console.log('Skipping production import in this environment.');
    return;
  }
  if (!process.env.VERCEL && !process.env.POSTGRES_URL) {
    console.log('Frontend only. No PostgreSQL connection configured.');
    return;
  }
  if (process.env.VERCEL && process.env.VERCEL_GIT_COMMIT_REF && process.env.VERCEL_GIT_COMMIT_REF !== 'main') {
    throw new Error('Production migrations require main.');
  }
  try {
    const result = await migrate(database(), async now => {
      const { redis } = await import('../api/_lib/kv.js');
      return sourceSnapshot(redis, now);
    }, mode === '--check');
    console.log(result);
  } finally {
    await closeDatabase();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    const code = /^[A-Z0-9_]{3,50}$/.test(error.code) ? error.code : 'CHECK_SOURCE_AND_DATABASE';
    console.error('Database migration stopped safely.', code);
    process.exitCode = 1;
  });
}
