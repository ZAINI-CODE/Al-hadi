import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { closeDatabase, database } from '../api/_lib/db.js';
import { readDirectory } from '../api/_lib/directory.js';
import { slotPricing } from '../src/services/constants.js';
import catalogue from '../data/lahore.json' with { type: 'json' };

const batch = 'lahore-slots-01';
const ids = new Set(catalogue.map(farm => farm.id));

export async function setSlotRates(sql) {
  return sql.begin(async tx => {
    await tx`SELECT revision FROM farmhouse.settings WHERE singleton FOR UPDATE`;
    const claim = await tx`INSERT INTO farmhouse.imports (name) VALUES (${batch})
      ON CONFLICT DO NOTHING RETURNING name`;
    if (!claim.length) return 0;
    const before = await readDirectory(tx);
    const targets = before.farms.filter(f => ids.has(f.id) && !f.example);
    if (targets.length !== ids.size) throw new Error('Check venue IDs.');
    await tx`CREATE TABLE IF NOT EXISTS farmhouse.pricing_history (
      batch text NOT NULL, venue_id text NOT NULL REFERENCES farmhouse.venues(id),
      previous jsonb NOT NULL, changed_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (batch, venue_id)
    )`;
    await tx`ALTER TABLE farmhouse.pricing_history ENABLE ROW LEVEL SECURITY`;
    const keys = targets.map(f => f.id);
    await tx`INSERT INTO farmhouse.pricing_history (batch, venue_id, previous)
      SELECT ${batch}, id, pricing FROM farmhouse.venues WHERE id IN ${tx(keys)}`;
    const pricing = slotPricing();
    const revision = randomUUID();
    await tx`UPDATE farmhouse.venues SET pricing=${tx.json(pricing)} WHERE id IN ${tx(keys)}`;
    await tx`UPDATE farmhouse.settings SET revision=${revision} WHERE singleton`;
    const expected = { ...before, revision,
      farms: before.farms.map(f => ids.has(f.id) ? { ...f, pricing } : f) };
    if (!isDeepStrictEqual(expected, await readDirectory(tx))) throw new Error('Rate check failed.');
    return targets.length;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href &&
    process.env.VERCEL_ENV === 'production' && process.env.VERCEL_GIT_COMMIT_REF === 'main') {
  try {
    console.log('Lahore slot rates verified. Updated venues:', await setSlotRates(database()));
  } catch {
    console.error('Slot pricing migration failed. Check transaction and catalogue.');
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}
