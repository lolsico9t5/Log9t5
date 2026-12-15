CREATE TABLE IF NOT EXISTS account_journals (
  owner TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL,
  document TEXT NOT NULL
);
