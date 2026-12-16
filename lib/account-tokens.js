import { newToken, tokenDigest, hashPassword } from "./passwords.js";

export async function issueEmailToken(db, accountId, purpose, now = Date.now()) {
  if (!["verify", "reset"].includes(purpose)) throw Error("Invalid token purpose.");
  const token = newToken();
  await db.batch([
    db.prepare("UPDATE account_email_tokens SET used_at=? WHERE account_id=? AND purpose=? AND used_at IS NULL")
      .bind(now, accountId, purpose),
    db.prepare("INSERT INTO account_email_tokens(digest,account_id,purpose,expires_at) VALUES (?,?,?,?)")
      .bind(tokenDigest(token), accountId, purpose, now + 30 * 60 * 1000),
  ]);
  return token;
}

// The password is chosen while proving email ownership. This prevents a
// pre-registration attempt from leaving an attacker's password on an account.
export async function consumeEmailToken(db, token, purpose, password, now = Date.now()) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || !["verify", "reset"].includes(purpose)) return false;
  const digest = tokenDigest(token);
  const valid = await db.prepare("SELECT account_id FROM account_email_tokens WHERE digest=? AND purpose=? AND used_at IS NULL AND expires_at>?")
    .bind(digest, purpose, now).first();
  if (!valid) return false;
  const passwordHash = await hashPassword(password);
  const result = await db.batch([
    db.prepare("UPDATE password_accounts SET password_hash=?, verified_at=COALESCE(verified_at,?), session_version=session_version+1 WHERE id=(SELECT account_id FROM account_email_tokens WHERE digest=? AND purpose=? AND used_at IS NULL AND expires_at>?)")
      .bind(passwordHash, now, digest, purpose, now),
    db.prepare("UPDATE account_email_tokens SET used_at=? WHERE digest=? AND purpose=? AND used_at IS NULL")
      .bind(now, digest, purpose),
  ]);
  return result[0].meta.changes === 1;
}
