import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { getToken } from "@auth/core/jwt";
import Google from "@auth/core/providers/google";
import { linkPasswordAccount } from "./account-link.js";

export function accountOrigin() {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !(env.AUTH_SECRET?.length >= 32)) return null;
  try {
    const url = new URL(env.AUTH_URL);
    if (url.protocol === "https:" ||
        (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return url.origin;
  } catch {
    // Account sign-in stays off until the public address is configured.
  }
  return null;
}

async function rememberGoogleIdentity(profile) {
  if (profile?.email_verified !== true || !profile.sub || !profile.email) return false;
  const email = profile.email.trim().toLowerCase();
  const google = {
    userId: "google:" + profile.sub,
    email,
    fullName: typeof profile.name === "string" ? profile.name : "",
    picture: typeof profile.picture === "string" && /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(profile.picture) ? profile.picture : null,
  };
  try {
    await env.DB.prepare(
      "INSERT INTO google_identities(email,user_id,full_name,picture,created_at) VALUES (?,?,?,?,?) ON CONFLICT(email) DO NOTHING",
    ).bind(google.email, google.userId, google.fullName, google.picture, Date.now()).run();
    const identity = await env.DB.prepare("SELECT user_id FROM google_identities WHERE email=?").bind(email).first();
    if (!identity || identity.user_id !== google.userId) return false;

    // Migrate any existing verified password account into this Google-owned
    // identity once, preserving its journal before password login is retired.
    const passwordAccount = await env.DB.prepare(
      "SELECT * FROM password_accounts WHERE email=? AND verified_at IS NOT NULL",
    ).bind(email).first();
    if (passwordAccount) {
      const linked = await linkPasswordAccount({
        db: env.DB,
        account: passwordAccount,
        google,
        masterKey: env.JOURNAL_MASTER_KEY,
      });
      if (!linked.ok) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function accountConfig() {
  return {
    basePath: "/api/auth",
    trustHost: true,
    secret: env.AUTH_SECRET,
    session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
    providers: [Google({ clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account" } },
      checks: ["state", "pkce", "nonce"] })],
    pages: { signIn: "/login", error: "/login" },
    callbacks: {
      async signIn({ profile }) { return rememberGoogleIdentity(profile); },
      jwt({ token, account }) {
        if (account) token.owner = "google:" + account.providerAccountId;
        return token;
      },
    },
  };
}

export async function getGoogleAccount() {
  const origin = accountOrigin();
  if (!origin) return null;
  const cookie = (await headers()).get("cookie") ?? "";
  const token = await getToken({
    req: { headers: { cookie } },
    secret: env.AUTH_SECRET,
    secureCookie: origin.startsWith("https:"),
  });
  if (!token?.owner?.startsWith("google:") || !token.email) return null;
  return { method: "google", userId: token.owner, email: token.email, fullName: token.name ?? "", picture: typeof token.picture === "string" && /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(token.picture) ? token.picture : null };
}

// Google is the only supported sign-in method. Legacy password sessions are
// intentionally no longer accepted; verified Google sign-in migrates matching
// legacy accounts and their journal data in rememberGoogleIdentity().
export async function getAccount() {
  return getGoogleAccount();
}
