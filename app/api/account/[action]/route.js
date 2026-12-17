import { env } from "cloudflare:workers";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { accountOrigin, getGoogleAccount } from "@/lib/account";
import { sameOrigin } from "@/lib/request-guard";
import { verifyPassword, validPassword, tokenDigest } from "@/lib/passwords";
import { issueEmailToken, consumeEmailToken } from "@/lib/account-tokens";
import { allowAccountRequest } from "@/lib/account-limits";
import { sendAccountEmail } from "@/lib/account-mail";
import { finishAfterResponse } from "@/lib/connector-context";
import { createPasswordSession, sessionCookie, readSessionToken, revokePasswordSession } from "@/lib/password-sessions";

export const dynamic = "force-dynamic";
const reply = (data, status = 200, headers = {}) => Response.json(data, {
  status, headers: { "Cache-Control": "private, no-store", ...headers },
});
const emailSchema = z.email().max(254);
const dummyHash = "scrypt-v1$" + "0".repeat(32) + "$" + "0".repeat(64);

async function readBody(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw Error("body");
  const reader = request.body?.getReader();
  if (!reader) throw Error("body");
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw Error("body"); }
    chunks.push(value);
  }
  return JSON.parse(await new Blob(chunks).text());
}
export async function POST(request, context) {
  const origin = accountOrigin();
  if (!origin || new URL(request.url).origin !== origin || !sameOrigin(request)) return reply({}, 403);
  const { action } = await context.params;
  if (!["register", "reset", "verify", "set-password", "login", "logout", "link"].includes(action)) return reply({}, 404);
  let body;
  try { body = await readBody(request); } catch { return reply({error:"Please check the form and try again."},400); }
  if (!body || typeof body !== "object") return reply({},400);
  try {
    if (action === "logout") {
      await revokePasswordSession(env.DB, readSessionToken(request.headers.get("cookie") || "", origin));
      return reply({ok:true},200,{"Set-Cookie":sessionCookie(origin,"",0)});
    }
    if (!env.ACCOUNT_MAIL_GLOBAL || !env.ACCOUNT_MAIL_ADDRESS) {
      return reply({error:"The account service is temporarily unavailable."},503);
    }
    const ip = request.headers.get("cf-connecting-ip") || "local";
    if (!await allowAccountRequest(env.DB, "ip:" + ip, 15, 60)) {
      return reply({error:"Too many attempts. Wait a minute and try again."},429,{"Retry-After":"60"});
    }
    // Bound storage growth without touching current limit windows.
    await env.DB.prepare("DELETE FROM account_request_limits WHERE key IN (SELECT key FROM account_request_limits WHERE expires_at<? LIMIT 100)").bind(Date.now()-86400000).run();
    if (action === "verify" || action === "set-password") {
      if (!validPassword(body.password)) return reply({error:"Use a password between 15 and 128 characters."},400);
      const ok = await consumeEmailToken(env.DB,body.token,action === "verify" ? "verify" : "reset",body.password);
      return ok ? reply({ok:true,message:"Password saved. You can now log in."}) : reply({error:"This link has expired or has already been used. Request a new email."},400);
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!emailSchema.safeParse(email).success) return reply({error:"Enter a valid email address."},400);
    if (action === "register" || action === "reset") {
      if (!env.LOG95_SMTP_APP_PASSWORD) return reply({error:"Email delivery is temporarily unavailable."},503);
      const message = "If this address is eligible, an email will arrive shortly. Check your inbox and spam folder.";
      if (!(await env.ACCOUNT_MAIL_ADDRESS.limit({key:tokenDigest(email)})).success || !await allowAccountRequest(env.DB,"mail:"+email,1,60)) return reply({ok:true,message});
      if (!(await env.ACCOUNT_MAIL_GLOBAL.limit({key:"all"})).success || !await allowAccountRequest(env.DB,"mail-total",200,86400)) return reply({error:"Email delivery has reached its daily limit. Please try later."},503);
      if (action === "register") {
        await env.DB.prepare("INSERT INTO password_accounts(id,email,password_hash,created_at) VALUES (?,?,'pending',?) ON CONFLICT(email) DO NOTHING")
          .bind("account:"+randomUUID(),email,Date.now()).run();
      }
      const account = await env.DB.prepare("SELECT id,verified_at FROM password_accounts WHERE email=?").bind(email).first();
      if (account && ((action === "register" && account.verified_at === null) || (action === "reset" && account.verified_at !== null))) {
        const purpose = action === "register" ? "verify" : "reset";
        const token = await issueEmailToken(env.DB,account.id,purpose);
        finishAfterResponse(sendAccountEmail(env,email,purpose,token).catch(async () => {
          await env.DB.prepare("UPDATE account_email_tokens SET used_at=? WHERE digest=?").bind(Date.now(),tokenDigest(token)).run();
          console.error("Account email delivery failed.");
        }));
      }
      return reply({ok:true,message});
    }
    if (typeof body.password !== "string" || body.password.length > 128) return reply({error:"Email or password is incorrect."},401);
    if (!await allowAccountRequest(env.DB,"login:"+email,10,600)) return reply({error:"Too many attempts. Try again in ten minutes."},429,{"Retry-After":"600"});
    const account = await env.DB.prepare("SELECT * FROM password_accounts WHERE email=?").bind(email).first();
    const valid = await verifyPassword(body.password,account?.verified_at ? account.password_hash : dummyHash);
    if (!valid || !account?.verified_at) return reply({error:"Email or password is incorrect."},401);
    if (action === "login") {
      const token = await createPasswordSession(env.DB,account);
      return reply({ok:true},200,{"Set-Cookie":sessionCookie(origin,token)});
    }
    // Linking requires both a live Google session and the verified account's password.
    const google = await getGoogleAccount();
    const activePassword = readSessionToken(request.headers.get("cookie") || "", origin);
    if (activePassword) return reply({error:"Sign out and sign in with Google before linking."},403);
    if (!google || google.email.toLowerCase() !== email) return reply({error:"Sign in with the matching Google account before linking."},403);
    const result = await env.DB.prepare("UPDATE password_accounts SET journal_owner=?,full_name=?,picture=?,session_version=session_version+1 WHERE id=? AND session_version=? AND journal_owner IS NULL AND NOT EXISTS (SELECT 1 FROM account_journals WHERE owner=?) AND NOT EXISTS (SELECT 1 FROM journals WHERE owner=?)")
      .bind(google.userId,google.fullName,google.picture,account.id,account.session_version,account.id,account.id).run();
    if (!result.meta.changes) {
      const current = await env.DB.prepare("SELECT journal_owner FROM password_accounts WHERE id=?").bind(account.id).first();
      if (current?.journal_owner === google.userId) {
        return reply({ok:true,message:"This password account is linked to your Google journal."});
      }
      return reply({error:"This account has its own journal or is linked to another Google account. Export its entries before contacting support about combining accounts."},409);
    }
    return reply({ok:true,message:"Your password now opens this Google journal. Previous password sessions have been signed out."});
  } catch {
    return reply({error:"The account service is temporarily unavailable. Please try again later."},503);
  }
}
