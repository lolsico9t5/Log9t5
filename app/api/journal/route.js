import { env } from "cloudflare:workers";
import { getAccount } from "@/lib/account";
import { sameOrigin } from "@/lib/request-guard";
import { encryptJournal, decryptJournal } from "@/lib/account-storage";
import { journalSchema } from "@/lib/journal-format";

export const dynamic = "force-dynamic";
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const unavailable = () =>
  reply({ error: "Journal storage is unavailable. Please retry later." }, 503);
const conflict = () =>
  reply(
    { error: "Another session updated your journal. Reload before saving." },
    409,
  );

export async function GET() {
  const user = await getAccount();
  if (!user) return reply({ error: "Sign in to open your journal." }, 401);
  try {
    const current = await env.DB.prepare(
      "SELECT revision,document FROM account_journals WHERE owner=?",
    )
      .bind(user.userId)
      .first();
    if (current)
      return reply({
        account: user.userId,
        revision: current.revision,
        journal: decryptJournal(
          env.JOURNAL_MASTER_KEY,
          user.userId,
          current.document,
        ),
      });
    const legacy = await env.DB.prepare(
      "SELECT revision,document FROM journals WHERE owner=?",
    )
      .bind(user.userId)
      .first();
    return reply({
      account: user.userId,
      revision: 0,
      legacy: legacy ? JSON.parse(legacy.document) : null,
      legacyRevision: legacy?.revision ?? 0,
    });
  } catch {
    return unavailable();
  }
}

export async function PUT(req) {
  if (!sameOrigin(req)) return reply({}, 403);
  const user = await getAccount();
  if (!user) return reply({}, 401);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return reply({}, 415);
  const reader = req.body?.getReader();
  if (!reader) return reply({}, 400);
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 1450000) {
      await reader.cancel();
      return reply({ error: "Journal too large. Export a backup first." }, 413);
    }
    chunks.push(value);
  }
  let body;
  try {
    body = JSON.parse(await new Blob(chunks).text());
  } catch {
    return reply({}, 400);
  }
  if (!body || body.account !== user.userId)
    return reply({ error: "Your account changed. Reopen Log95." }, 403);
  const { revision, legacyRevision = 0 } = body;
  if (
    ![revision, legacyRevision].every((n) => Number.isSafeInteger(n) && n >= 0)
  )
    return reply({}, 400);
  const parsed = journalSchema.safeParse(body.journal);
  if (!parsed.success)
    return reply(
      {
        error:
          "Some journal fields could not be read. Your saved copy is safe.",
      },
      422,
    );
  try {
    const document = encryptJournal(
      env.JOURNAL_MASTER_KEY,
      user.userId,
      parsed.data,
    );
    if (
      revision === 0 &&
      JSON.stringify(
        decryptJournal(env.JOURNAL_MASTER_KEY, user.userId, document),
      ) !== JSON.stringify(parsed.data)
    )
      return unavailable();
    const result =
      revision === 0
        ? await env.DB.prepare(
            "INSERT INTO account_journals(owner,revision,document) SELECT ?,1,? WHERE COALESCE((SELECT revision FROM journals WHERE owner=?),0)=? AND NOT EXISTS (SELECT 1 FROM password_accounts WHERE id=? AND journal_owner IS NOT NULL) ON CONFLICT(owner) DO NOTHING",
          )
            .bind(user.userId, document, user.userId, legacyRevision, user.userId)
            .run()
        : await env.DB.prepare(
            "UPDATE account_journals SET revision=revision+1,document=? WHERE owner=? AND revision=?",
          )
            .bind(document, user.userId, revision)
            .run();
    return result.meta.changes === 1
      ? reply({ revision: revision + 1 })
      : conflict();
  } catch {
    return unavailable();
  }
}
