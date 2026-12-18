import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { encryptJournal, decryptJournal } from "../lib/account-storage.js";
import { blank } from "../lib/journal.js";
import { linkPasswordAccount } from "../lib/account-link.js";

function testDatabase() {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of [
    "0000_brave_micromax.sql",
    "0001_account_journals.sql",
    "0002_password_accounts.sql",
    "0003_google_identities.sql",
  ]) {
    sqlite.exec(
      readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"),
    );
  }
  const db = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            first() {
              return sqlite.prepare(sql).get(...args) ?? null;
            },
            run() {
              const result = sqlite.prepare(sql).run(...args);
              return { meta: { changes: Number(result.changes) } };
            },
          };
        },
      };
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return { db, sqlite };
}

test("link merges both encrypted journals, keeps Google preferences, and invalidates password sessions", async () => {
  const { db, sqlite } = testDatabase();
  const masterKey = randomBytes(32).toString("base64");
  const password = blank();
  password.tasks.push({
    id: "password-task",
    name: "Password task",
    date: "2026-12-18",
    schedule: { kind: "once", days: [], target: 1 },
    subtasks: [],
  });
  const google = blank();
  google.prefs.displayName = "Google name";
  google.prefs.unit = "kg";
  google.habits.push({
    id: "google-habit",
    name: "Google habit",
    start: "2026-12-18",
    archived: null,
    pauses: [],
    changes: [
      {
        from: "2026-12-18",
        schedule: { kind: "daily", days: [], target: 1 },
      },
    ],
  });
  const passwordRow = {
    id: "account:password",
    email: "same@example.test",
    session_version: 3,
    journal_owner: null,
  };
  const googleUser = {
    userId: "google:subject",
    email: "same@example.test",
    fullName: "Google Name",
    picture: null,
  };
  sqlite
    .prepare(
      "INSERT INTO password_accounts(id,email,password_hash,verified_at,session_version,created_at) VALUES (?,?,?,1,?,1)",
    )
    .run(passwordRow.id, passwordRow.email, "hash", passwordRow.session_version);
  sqlite
    .prepare("INSERT INTO password_sessions VALUES (?,?,?,?)")
    .run("session-digest", passwordRow.id, passwordRow.session_version, 9999999999999);
  sqlite
    .prepare("INSERT INTO account_journals VALUES (?,?,?)")
    .run(
      passwordRow.id,
      2,
      encryptJournal(masterKey, passwordRow.id, password),
    );
  sqlite
    .prepare("INSERT INTO account_journals VALUES (?,?,?)")
    .run(
      googleUser.userId,
      4,
      encryptJournal(masterKey, googleUser.userId, google),
    );

  const result = await linkPasswordAccount({
    db,
    account: passwordRow,
    google: googleUser,
    masterKey,
  });

  assert.equal(result.ok, true);
  const account = sqlite
    .prepare("SELECT journal_owner,session_version,full_name FROM password_accounts WHERE id=?")
    .get(passwordRow.id);
  assert.deepEqual({ ...account }, {
    journal_owner: googleUser.userId,
    session_version: 4,
    full_name: "Google Name",
  });
  assert.equal(
    sqlite.prepare("SELECT count(*) AS total FROM password_sessions").get().total,
    1,
  );
  assert.equal(
    sqlite
      .prepare("SELECT count(*) AS total FROM account_journals WHERE owner=?")
      .get(passwordRow.id).total,
    0,
  );
  const target = sqlite
    .prepare("SELECT revision,document FROM account_journals WHERE owner=?")
    .get(googleUser.userId);
  const merged = decryptJournal(masterKey, googleUser.userId, target.document);
  assert.equal(target.revision, 5);
  assert.deepEqual(merged.tasks, password.tasks);
  assert.deepEqual(merged.habits, google.habits);
  assert.equal(merged.prefs.displayName, "Google name");
  assert.equal(merged.prefs.unit, "kg");
  sqlite.close();
});

test("link refuses mismatched emails without changing either account", async () => {
  const { db, sqlite } = testDatabase();
  sqlite
    .prepare(
      "INSERT INTO password_accounts(id,email,password_hash,verified_at,created_at) VALUES (?,?,?,1,1)",
    )
    .run("account:password", "password@example.test", "hash");
  const result = await linkPasswordAccount({
    db,
    account: {
      id: "account:password",
      email: "password@example.test",
      session_version: 1,
      journal_owner: null,
    },
    google: {
      userId: "google:subject",
      email: "different@example.test",
      fullName: "",
      picture: null,
    },
    masterKey: randomBytes(32).toString("base64"),
  });
  assert.equal(result.status, 403);
  assert.equal(
    sqlite
      .prepare("SELECT journal_owner FROM password_accounts WHERE id=?")
      .get("account:password").journal_owner,
    null,
  );
  sqlite.close();
});

test("link refuses legacy journals instead of discarding them", async () => {
  const { db, sqlite } = testDatabase();
  sqlite
    .prepare(
      "INSERT INTO password_accounts(id,email,password_hash,verified_at,created_at) VALUES (?,?,?,1,1)",
    )
    .run("account:password", "same@example.test", "hash");
  sqlite
    .prepare("INSERT INTO journals VALUES (?,1,?)")
    .run("account:password", JSON.stringify(blank()));
  const result = await linkPasswordAccount({
    db,
    account: {
      id: "account:password",
      email: "same@example.test",
      session_version: 1,
      journal_owner: null,
    },
    google: {
      userId: "google:subject",
      email: "same@example.test",
      fullName: "",
      picture: null,
    },
    masterKey: randomBytes(32).toString("base64"),
  });
  assert.equal(result.status, 409);
  assert.equal(
    sqlite
      .prepare("SELECT journal_owner FROM password_accounts WHERE id=?")
      .get("account:password").journal_owner,
    null,
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) AS total FROM journals").get().total,
    1,
  );
  sqlite.close();
});
