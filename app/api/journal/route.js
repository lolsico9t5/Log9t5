import { env } from "cloudflare:workers";
import { getAccount } from "@/lib/account";
import { isEnvelope } from "@/lib/vault";
import { sameOrigin } from "@/lib/request-guard";
export const dynamic = "force-dynamic";
// Leave room for the other columns within D1’s 2 MB row limit.
const MAX_BYTES = 1_900_000;
const NO_STORE = { "Cache-Control": "private, no-store" };
export async function GET() {
  const user = await getAccount();
  if (!user) return Response.json({ mode: "local" }, { headers: NO_STORE });
  if (!env.DB)
    return Response.json(
      { error: "Journal database unavailable." },
      { status: 503 },
    );
  const row = await env.DB.prepare(
    "SELECT document,revision FROM journals WHERE owner=?",
  )
    .bind(user.userId)
    .first();
  let stored = null;
  try {
    stored = row ? JSON.parse(row.document) : null;
  } catch {
    return Response.json(
      { error: "Stored journal is unreadable." },
      { status: 500 },
    );
  }
  // The server never decrypts. A plaintext document can only be an older
  // journal saved before encryption existed; the browser encrypts it on first unlock.
  if (row && !isEnvelope(stored) && !Array.isArray(stored?.tasks))
    return Response.json({ error: "Stored journal is unreadable." }, { status: 500, headers: NO_STORE });
  return Response.json(
    {
      mode: "account",
      email: user.email,
      revision: row?.revision ?? 0,
      ...(isEnvelope(stored)
        ? { envelope: stored }
        : stored
          ? { legacy: stored }
          : {}),
    },
    { headers: NO_STORE },
  );
}
export async function PUT(req) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const user = await getAccount();
  if (!user || !env.DB) return new Response(null, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json"))
    return new Response(null, { status: 415 });
  const reader = req.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let bytes = 0;
  const chunks = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes <= MAX_BYTES) chunks.push(value);
  }
  if (bytes > MAX_BYTES) return new Response(null, { status: 413 });
  let body;
  try {
    body = JSON.parse(await new Blob(chunks).text());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!body || typeof body !== "object")
    return new Response(null, { status: 400 });
  const { revision, envelope } = body;
  if (
    typeof revision !== "number" ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !isEnvelope(envelope)
  )
    return new Response(null, { status: 400 });
  const document = JSON.stringify(envelope);
  const result =
    revision === 0
      ? await env.DB.prepare(
          "INSERT INTO journals(owner,revision,document) VALUES(?,1,?) ON CONFLICT(owner) DO NOTHING",
        )
          .bind(user.userId, document)
          .run()
      : await env.DB.prepare(
          "UPDATE journals SET revision=revision+1, document=? WHERE owner=? AND revision=?",
        )
          .bind(document, user.userId, revision)
          .run();
  return Response.json(
    { revision: revision + 1 },
    { status: result.meta.changes === 1 ? 200 : 409, headers: NO_STORE },
  );
}
