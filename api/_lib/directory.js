// Read all parts of the directory from one consistent statement snapshot.
export async function readDirectory(sql, listedOnly = false) {
  const [row] = await sql`
    SELECT CASE WHEN ${listedOnly} THEN '{}'::jsonb ELSE s.details END AS details, s.revision, COALESCE((
      SELECT jsonb_agg(to_jsonb(v) - 'position' || jsonb_build_object(
        'capacity', COALESCE(to_jsonb(v.capacity), '""'::jsonb),
        'rooms', s.details->'roomCounts'->v.id,
        'facilities', COALESCE((
          SELECT jsonb_agg(label ORDER BY position)
          FROM farmhouse.facilities WHERE venue_id = v.id
        ), '[]'::jsonb),
        'photos', COALESCE(m.photos, '[]'::jsonb),
        'videos', COALESCE(m.videos, '[]'::jsonb)
      ) ORDER BY v.position)
      FROM farmhouse.venues v
      LEFT JOIN LATERAL (
        SELECT jsonb_agg(item ORDER BY position) FILTER (WHERE kind='photos') AS photos,
               jsonb_agg(item ORDER BY position) FILTER (WHERE kind='videos') AS videos
        FROM (
          SELECT kind, position, extra || jsonb_build_object('src',source,'caption',caption) AS item
          FROM farmhouse.media WHERE venue_id = v.id
        ) media_items
      ) m ON true
      WHERE (NOT ${listedOnly} OR v.listed)
    ), '[]'::jsonb) AS farms FROM farmhouse.settings s WHERE singleton`;
  if (!row) throw new Error('Missing directory. Check the database migration.');
  delete row.details.roomCounts;
  for (const farm of row.farms) if (farm.rooms == null) delete farm.rooms;
  return { ...row.details, revision: row.revision, farms: row.farms };
}

// Always called inside a transaction. Only changed listings need child row updates.
export async function writeDirectory(tx, next, previous = null) {
  const { farms, revision, ...details } = next;
  // Keep this optional extension in the transaction's existing JSONB settings.
  const rooms = farms.filter(f => f.rooms != null && f.rooms !== '');
  if (rooms.length) details.roomCounts = Object.fromEntries(rooms.map(f => [f.id, f.rooms]));
  if (previous === null) {
    await tx`INSERT INTO farmhouse.settings(revision,details) VALUES (${revision},${tx.json(details)})`;
  } else {
    const updated = await tx`UPDATE farmhouse.settings SET revision=${revision}, details=${tx.json(details)}
      WHERE singleton AND revision=${previous.revision} RETURNING revision`;
    if (!updated.length) return false;
  }
  const changed = farms.map((farm, position) => ({ ...farm, position }))
    .filter(({ position }) => JSON.stringify(farms[position]) !== JSON.stringify(previous?.farms[position]));
  if (!changed.length) return true;
  const ids = changed.map(f => f.id);
  await tx`INSERT INTO farmhouse.venues (id, position, name, area, capacity, description, listed, example, pricing)
    SELECT f->>'id', (f->>'position')::int, f->>'name', f->>'area', NULLIF(f->>'capacity','')::int,
      f->>'description', (f->>'listed')::boolean, (f->>'example')::boolean, f->'pricing'
    FROM jsonb_array_elements(${tx.json(changed)}::jsonb) f
    ON CONFLICT(id) DO UPDATE SET position=excluded.position, name=excluded.name, area=excluded.area,
      capacity=excluded.capacity, description=excluded.description, listed=excluded.listed,
      example=excluded.example, pricing=excluded.pricing`;
  await tx`DELETE FROM farmhouse.facilities WHERE venue_id IN ${tx(ids)}`;
  await tx`DELETE FROM farmhouse.media WHERE venue_id IN ${tx(ids)}`;
  const labels = changed.flatMap(f => f.facilities.map((label, position) => ({ id: f.id, position, label })));
  const files = changed.flatMap(f => ['photos','videos'].flatMap(kind =>
    f[kind].map(({ src, caption = '', ...extra }, position) => ({ id: f.id, kind, position, src, caption, extra }))));
  if (labels.length) await tx`INSERT INTO farmhouse.facilities
    SELECT id, position, label FROM jsonb_to_recordset(${tx.json(labels)}::jsonb) AS x(id text, position int, label text)`;
  if (files.length) await tx`INSERT INTO farmhouse.media
    SELECT id, kind, position, src, caption, extra FROM jsonb_to_recordset(${tx.json(files)}::jsonb)
      AS x(id text, kind text, position int, src text, caption text, extra jsonb)`;
  return true;
}
