import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { encryptJournal, decryptJournal } from "../lib/account-storage.js";
import { blank } from "../lib/journal.js";
import { readBackup, backup } from "../lib/journal-format.js";
import { createVault, unlock, unlockWithRecovery } from "../lib/vault.js";

test("profile photos accept bounded JPEG data and reject active or external content", () => {
  const journal = blank();
  journal.prefs.profilePhoto = "data:image/jpeg;base64,/9j/AA==";
  assert.equal(readBackup(journal).prefs.profilePhoto, journal.prefs.profilePhoto);
  for (const value of ["javascript:alert(1)", "data:image/svg+xml;base64,PHN2Zz4=", "https://example.test/avatar", "data:image/jpeg;base64," + "A".repeat(120000)]) {
    journal.prefs.profilePhoto = value;
    assert.throws(() => readBackup(journal));
  }
});

test("account journals authenticate the owner and ciphertext", () => {
  const key = randomBytes(32).toString("base64"),
    journal = blank();
  const sealed = encryptJournal(key, "one", journal);
  assert.deepEqual(decryptJournal(key, "one", sealed), journal);
  assert.throws(() => decryptJournal(key, "two", sealed));
  assert.throws(() => decryptJournal(key, "one", sealed.slice(0, -6)));
  assert.throws(() => encryptJournal("", "one", journal));
  assert.notEqual(encryptJournal(key, "one", journal), sealed);
});
test("legacy unlock and protected backup round trip preserve journal entries", async () => {
  const journal = readBackup(blank());
  journal.water.push({ id: "test", date: "2026-12-15", ml: 250 });
  const old = await createVault("example password", journal);
  assert.deepEqual(
    readBackup(
      (await unlockWithRecovery(old.envelope, old.recoveryKey)).journal,
    ),
    journal,
  );
  const file = await createVault("other password", backup(journal));
  assert.deepEqual(
    readBackup((await unlock(file.envelope, "other password")).journal),
    journal,
  );
});
test("restore refuses malformed and unknown backups", () => {
  assert.throws(() =>
    readBackup({ format: "log95", version: 2, journal: blank() }),
  );
  assert.throws(() => readBackup({ ...blank(), habits: [{ name: "broken" }] }));
});
