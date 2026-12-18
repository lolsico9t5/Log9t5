CREATE TABLE IF NOT EXISTS google_identities (
  email TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  picture TEXT,
  created_at INTEGER NOT NULL
);
