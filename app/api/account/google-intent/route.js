import { accountOrigin } from "@/lib/account";
import { sameOrigin } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const origin = accountOrigin();
  if (!origin || new URL(request.url).origin !== origin || !sameOrigin(request)) {
    return Response.json({ error: "Request not allowed." }, { status: 403 });
  }
  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!["register", "login"].includes(body?.mode)) {
    return Response.json({ error: "Choose create account or log in." }, { status: 400 });
  }
  const secure = origin.startsWith("https:") ? "; Secure" : "";
  return Response.json({ ok: true }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Set-Cookie": `log95_google_intent=${body.mode}; Path=/; Max-Age=300; HttpOnly; SameSite=Lax${secure}`,
    },
  });
}
