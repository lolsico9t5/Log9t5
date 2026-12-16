import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { issueEmailToken, consumeEmailToken } from "../lib/account-tokens.js";

test("email proof expires, is single-use, and invalidates earlier sessions", async () => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../drizzle/0002_password_accounts.sql", import.meta.url), "utf8"));
  sqlite.exec("INSERT INTO password_accounts(id,email,password_hash,created_at) VALUES ('account:one','one@example.test','pending',1)");
  const db = {
    prepare(sql) {
      return { bind(...args) {
        return {
          first: async () => sqlite.prepare(sql).get(...args),
          run: () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
        };
      } };
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const result = statements.map(statement => statement.run());
        sqlite.exec("COMMIT");
        return result;
      } catch (error) { sqlite.exec("ROLLBACK"); throw error; }
    },
  };
  try {
    const token = await issueEmailToken(db, "account:one", "verify", 100);
    assert.equal(await consumeEmailToken(db, token, "reset", "sample long password", 200), false);
    assert.equal(await consumeEmailToken(db, token, "verify", "sample long password", 200), true);
    assert.equal(await consumeEmailToken(db, token, "verify", "different long password", 201), false);
    assert.equal(sqlite.prepare("SELECT session_version FROM password_accounts").get().session_version, 2);
    const expired = await issueEmailToken(db, "account:one", "reset", 100);
    assert.equal(await consumeEmailToken(db, expired, "reset", "sample long password", 1800100), false);
  } finally { sqlite.close(); }
});
