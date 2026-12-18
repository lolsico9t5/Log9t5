import { randomUUID } from "node:crypto";
import { decryptJournal, encryptJournal } from "./account-storage.js";
import { blank } from "./journal.js";
import { readBackup } from "./journal-format.js";
import { mergeLinkedJournals } from "./account-link-merge.js";

const conflict = (message) => ({ ok: false, status: 409, message });

export async function linkPasswordAccount({ db, account, google, masterKey }) {
  if (account.email.toLowerCase() !== google.email.toLowerCase()) {
    return { ok: false, status: 403, message: "Sign in with the matching Google account before linking." };
  }
  if (account.journal_owner) {
    return account.journal_owner === google.userId
      ? { ok: true, message: "This password account is already linked to your Google journal." }
      : conflict("This password account is linked to another Google account.");
  }

  const [passwordRow, googleRow, passwordLegacy, googleLegacy] = await Promise.all([
    db.prepare("SELECT revision,document FROM account_journals WHERE owner=?").bind(account.id).first(),
    db.prepare("SELECT revision,document FROM account_journals WHERE owner=?").bind(google.userId).first(),
    db.prepare("SELECT owner FROM journals WHERE owner=?").bind(account.id).first(),
    db.prepare("SELECT owner FROM journals WHERE owner=?").bind(google.userId).first(),
  ]);
  if (passwordLegacy || googleLegacy) {
    return conflict("Migrate the older journal from each sign-in first, then link again.");
  }

  const read = (owner, row) =>
    row
      ? readBackup(decryptJournal(masterKey, owner, row.document))
      : blank();
  const googleJournal = read(google.userId, googleRow);
  const passwordJournal = read(account.id, passwordRow);
  const merged = mergeLinkedJournals(googleJournal, passwordJournal);
  const document = encryptJournal(masterKey, google.userId, merged);
  const googleRevision = googleRow?.revision ?? 0;
  const passwordRevision = passwordRow?.revision ?? 0;
  const linkedVersion = account.session_version + 1;
  const marker = "link:" + randomUUID();

  const updateAccount = db
    .prepare(
      "UPDATE password_accounts SET journal_owner=?,full_name=?,picture=?,session_version=session_version+1 WHERE id=? AND email=? AND session_version=? AND journal_owner IS NULL AND COALESCE((SELECT revision FROM account_journals WHERE owner=?),0)=? AND COALESCE((SELECT revision FROM account_journals WHERE owner=?),0)=? AND NOT EXISTS (SELECT 1 FROM journals WHERE owner IN (?,?))",
    )
    .bind(
      google.userId,
      marker,
      google.picture,
      account.id,
      account.email,
      account.session_version,
      account.id,
      passwordRevision,
      google.userId,
      googleRevision,
      account.id,
      google.userId,
    );
  const removePasswordJournal = db
    .prepare(
      "DELETE FROM account_journals WHERE owner=? AND revision=? AND EXISTS (SELECT 1 FROM password_accounts WHERE id=? AND journal_owner=? AND session_version=? AND full_name=?)",
    )
    .bind(
      account.id,
      passwordRevision,
      account.id,
      google.userId,
      linkedVersion,
      marker,
    );
  const saveGoogleJournal = googleRow
    ? db
        .prepare(
          "UPDATE account_journals SET revision=?,document=? WHERE owner=? AND revision=? AND EXISTS (SELECT 1 FROM password_accounts WHERE id=? AND journal_owner=? AND session_version=? AND full_name=?)",
        )
        .bind(
          googleRevision + 1,
          document,
          google.userId,
          googleRevision,
          account.id,
          google.userId,
          linkedVersion,
          marker,
        )
    : db
        .prepare(
          "INSERT INTO account_journals(owner,revision,document) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM password_accounts WHERE id=? AND journal_owner=? AND session_version=? AND full_name=?) AND NOT EXISTS (SELECT 1 FROM account_journals WHERE owner=?)",
        )
        .bind(
          google.userId,
          googleRevision + 1,
          document,
          account.id,
          google.userId,
          linkedVersion,
          marker,
          google.userId,
        );

  const finishLink = db
    .prepare(
      "UPDATE password_accounts SET full_name=? WHERE id=? AND journal_owner=? AND session_version=? AND full_name=? AND EXISTS (SELECT 1 FROM account_journals WHERE owner=? AND revision=?)",
    )
    .bind(
      google.fullName,
      account.id,
      google.userId,
      linkedVersion,
      marker,
      google.userId,
      googleRevision + 1,
    );
  const [linked, saved, removed, finished] = await db.batch([
    updateAccount,
    saveGoogleJournal,
    removePasswordJournal,
    finishLink,
  ]);
  if (
    linked.meta.changes !== 1 ||
    saved.meta.changes !== 1 ||
    finished.meta.changes !== 1
  ) {
    return conflict("The journals changed during linking. Refresh and try again.");
  }
  if (passwordRow && removed.meta.changes !== 1) {
    throw Error("Password journal changed during account linking.");
  }
  return {
    ok: true,
    message:
      "Both journals are combined. Your Google profile and settings were kept, and previous password sessions were signed out.",
  };
}
