-- QUEST POINTS (NFC Kids Point System v4) D1 Schema

CREATE TABLE IF NOT EXISTS kids (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  avatar TEXT NOT NULL DEFAULT '🐉',
  color TEXT NOT NULL DEFAULT 'emerald',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nfc_tags (
  nfc_id TEXT PRIMARY KEY,
  kid_id TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  default_points INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY (kid_id) REFERENCES kids(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rewards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🎁',
  cost INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS point_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kid_id TEXT NOT NULL,
  nfc_id TEXT,
  tag_name TEXT NOT NULL,
  points INTEGER NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('earn', 'redeem', 'adjust')),
  note TEXT NOT NULL DEFAULT '',
  reward_id TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  created_at TEXT NOT NULL,
  undone_at TEXT,
  FOREIGN KEY (kid_id) REFERENCES kids(id) ON DELETE CASCADE,
  FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_point_events_kid_created
  ON point_events(kid_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_point_events_active_id
  ON point_events(undone_at, id DESC);

CREATE INDEX IF NOT EXISTS idx_nfc_tags_kid
  ON nfc_tags(kid_id);
