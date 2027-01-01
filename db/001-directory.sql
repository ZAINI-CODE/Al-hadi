-- Run once, inside the migration transaction. No public Data API grants.
CREATE SCHEMA farmhouse;
REVOKE ALL ON SCHEMA farmhouse FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA farmhouse REVOKE ALL ON TABLES FROM PUBLIC;

CREATE TABLE farmhouse.settings (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  revision text NOT NULL,
  details jsonb NOT NULL CHECK (jsonb_typeof(details) = 'object'),
  imported_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE farmhouse.venues (
  id text PRIMARY KEY,
  position integer NOT NULL CHECK (position >= 0),
  name text NOT NULL,
  area text NOT NULL,
  capacity integer CHECK (capacity > 0),
  description text NOT NULL,
  listed boolean NOT NULL,
  example boolean NOT NULL,
  pricing jsonb NOT NULL CHECK (jsonb_typeof(pricing) = 'object')
);

CREATE TABLE farmhouse.facilities (
  venue_id text NOT NULL REFERENCES farmhouse.venues(id),
  position int NOT NULL,
  label text NOT NULL,
  PRIMARY KEY (venue_id, position)
);

CREATE TABLE farmhouse.media (
  venue_id text NOT NULL REFERENCES farmhouse.venues(id),
  kind text NOT NULL CHECK (kind IN ('photos','videos')),
  position int NOT NULL,
  source text NOT NULL,
  caption text NOT NULL,
  extra jsonb NOT NULL DEFAULT '{}',
  PRIMARY KEY (venue_id, kind, position)
);

CREATE TABLE farmhouse.bookings (
  id text PRIMARY KEY,
  venue_id text NOT NULL REFERENCES farmhouse.venues(id),
  event_date date NOT NULL,
  slot text NOT NULL CHECK (slot IN ('Morning','Evening','Night','Custom')),
  details jsonb NOT NULL CHECK (jsonb_typeof(details) = 'object'),
  UNIQUE (venue_id, event_date, slot)
);
CREATE INDEX booking_calendar ON farmhouse.bookings(event_date,venue_id);

CREATE TABLE farmhouse.feedback (
  id uuid PRIMARY KEY,
  venue_id text NOT NULL REFERENCES farmhouse.venues(id),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  topic text NOT NULL,
  comment text NOT NULL,
  reviewed boolean NOT NULL DEFAULT false,
  created_at bigint NOT NULL,
  expires_at bigint NOT NULL CHECK (expires_at > created_at)
);
CREATE INDEX feedback_recent ON farmhouse.feedback(created_at DESC, id DESC);
CREATE INDEX feedback_expiry ON farmhouse.feedback(expires_at);

-- Only the server's owner role should access the tables, even if exposed by mistake.
ALTER TABLE farmhouse.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmhouse.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmhouse.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmhouse.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmhouse.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmhouse.feedback ENABLE ROW LEVEL SECURITY;
