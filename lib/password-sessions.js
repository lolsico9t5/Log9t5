import { newToken, tokenDigest } from "./passwords.js";

export function sessionCookieName(origin) {
  return origin.startsWith("https:") ? "__Host-log95-session" : "log95-session";
}
export function sessionCookie(origin, token, maxAge = 30 * 86400) {
  return sessionCookieName(origin) + "=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + maxAge + (origin.startsWith("https:") ? "; Secure" : "");
}
export function readSessionToken(cookie, origin) {
  const prefix = sessionCookieName(origin) + "=";
  const value = cookie.split(";").map(part => part.trim()).find(part => part.startsWith(prefix));
  return value ? value.slice(prefix.length) : null;
}
export async function createPasswordSession(db, account) {
  const token = newToken();
  const result = await db.prepare("INSERT INTO password_sessions(digest,account_id,session_version,expires_at) SELECT ?,id,session_version,? FROM password_accounts WHERE id=? AND session_version=? AND verified_at IS NOT NULL")
    .bind(tokenDigest(token), Date.now() + 30 * 86400000, account.id, account.session_version).run();
  if (result.meta.changes !== 1) throw Error("Your account changed. Please sign in again.");
  return token;
}
export async function readPasswordSession(db, token) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token || "")) return null;
  const row = await db.prepare("SELECT a.id,a.email,a.journal_owner,a.full_name,a.picture FROM password_sessions s JOIN password_accounts a ON a.id=s.account_id AND a.session_version=s.session_version WHERE s.digest=? AND s.expires_at>? AND a.verified_at IS NOT NULL")
    .bind(tokenDigest(token), Date.now()).first();
  return row ? {
    userId: row.journal_owner || row.id, accountId: row.id, email: row.email,
    fullName: row.full_name, picture: row.picture, method: "password",
  } : null;
}
export async function revokePasswordSession(db, token) {
  if (token) await db.prepare("DELETE FROM password_sessions WHERE digest=?").bind(tokenDigest(token)).run();
}
