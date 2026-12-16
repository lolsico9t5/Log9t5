import { newToken, tokenDigest, hashPassword } from "./passwords.js";

export async function issueEmailToken(db, accountId, purpose, now = Date.now()) {
  if (!["verify", "reset"].includes(purpose)) throw Error("Invalid token purpose.");
  const token = newToken();
  await db.batch([
    db.prepare("UPDATE account_email_tokens SET used_at=? WHERE account_id=? AND purpose=? AND used_at IS NULL")
      .bind(now, accountId, purpose),
    db.prepare("INSERT INTO account_email_tokens(digest,account_id,purpose,expires_at,session_version) SELECT ?,id,?,?,session_version FROM password_accounts WHERE id=?")
      .bind(tokenDigest(token), purpose, now + 30 * 60 * 1000, accountId),
  ]);
  return token;
}

// The password is chosen while proving email ownership. This prevents a
// pre-registration attempt from leaving an attacker's password on an account.
export async function consumeEmailToken(db, token, purpose, password, now = Date.now()) {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token) || !["verify", "reset"].includes(purpose)) return false;
  const digest = tokenDigest(token);
  const condition = "SELECT t.account_id FROM account_email_tokens t JOIN password_accounts a ON a.id=t.account_id AND a.session_version=t.session_version WHERE t.digest=? AND t.purpose=? AND t.used_at IS NULL AND t.expires_at>?";
  const valid = await db.prepare(condition).bind(digest, purpose, now).first();
  if (!valid) return false;
  const passwordHash = await hashPassword(password);
  const result = await db.batch([
    db.prepare("UPDATE password_accounts SET password_hash=?, verified_at=COALESCE(verified_at,?), session_version=session_version+1 WHERE id=(" + condition + ")")
      .bind(passwordHash, now, digest, purpose, now),
    db.prepare("UPDATE account_email_tokens SET used_at=? WHERE digest=? AND purpose=? AND used_at IS NULL")
      .bind(now, digest, purpose),
  ]);
  return result[0].meta.changes === 1;
}
