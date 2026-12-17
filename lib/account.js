import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { getToken } from "@auth/core/jwt";
import { readSessionToken, readPasswordSession } from "./password-sessions.js";
import Google from "@auth/core/providers/google";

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
      signIn({ profile }) { return profile?.email_verified === true && !!profile.sub; },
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

export async function getAccount() {
  const origin = accountOrigin();
  if (!origin) return null;
  const cookie = (await headers()).get("cookie") ?? "";
  const token = readSessionToken(cookie, origin);
  if (token !== null) return readPasswordSession(env.DB, token);
  return getGoogleAccount();
}
