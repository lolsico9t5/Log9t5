import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("account migration preserves journals and enforces account ownership references", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys = ON");
    for (const file of ["0000_brave_micromax.sql", "0001_account_journals.sql"]) {
      db.exec(readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"));
    }
    db.prepare("INSERT INTO journals VALUES (?,1,?)").run("google:original", "ciphertext");
    const migration = readFileSync(new URL("../drizzle/0002_password_accounts.sql", import.meta.url), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.equal(db.prepare("SELECT document FROM journals WHERE owner=?").get("google:original").document, "ciphertext");
    db.prepare("INSERT INTO password_accounts(id,email,password_hash,created_at) VALUES (?,?,?,?)")
      .run("account:one", "one@example.test", "hash", 1);
    assert.throws(() => db.prepare("INSERT INTO password_accounts(id,email,password_hash,created_at) VALUES (?,?,?,?)")
      .run("account:two", "one@example.test", "hash", 1));
    assert.throws(() => db.prepare("INSERT INTO password_sessions VALUES (?,?,?,?)").run("digest", "missing", 1, 100));
    db.prepare("INSERT INTO password_sessions VALUES (?,?,?,?)").run("digest", "account:one", 1, 100);
    db.prepare("DELETE FROM password_accounts WHERE id=?").run("account:one");
    assert.equal(db.prepare("SELECT count(*) AS total FROM password_sessions").get().total, 0);
  } finally { db.close(); }
});
