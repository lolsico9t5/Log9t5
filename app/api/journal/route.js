import { randomBytes } from "node:crypto";
import { allowAccountRequest } from "@/lib/account-limits";
import { tokenDigest, verifyPassword } from "@/lib/passwords";
import { sendAccountEmail } from "@/lib/account-mail";
import { blank } from "@/lib/journal";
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

function eraseCodeKey(owner,revision,code) {
  return tokenDigest(JSON.stringify(["erase",owner,revision,code]));
}

export async function POST(req) {
  if (!sameOrigin(req)) return reply({},403);
  const user = await getAccount();
  if (user?.method !== "google") return reply({},403);
  try {
    if (!await allowAccountRequest(env.DB,"erase-mail:"+user.userId,1,60) ||
        !await allowAccountRequest(env.DB,"erase-mail-total",200,86400)) return reply({error:"Please wait before requesting another code."},429);
    const row = await env.DB.prepare("SELECT revision FROM account_journals WHERE owner=?").bind(user.userId).first();
    if (!row) return reply({error:"No saved journal to erase."},409);
    const code = randomBytes(8).toString("hex");
    await env.DB.prepare("INSERT INTO account_request_limits(key,count,expires_at) VALUES (?,1,?)").bind(eraseCodeKey(user.userId,row.revision,code),Date.now()+600000).run();
    await sendAccountEmail(env,user.email,"erase",code);
    return reply({ok:true});
  } catch {return unavailable();}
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
    const clearing = body.eraseProof !== undefined || (revision > 0 && !parsed.data.prefs.displayName &&
      Object.values(parsed.data).filter(Array.isArray).every(entries => !entries.length));
    if (clearing) {
      const proof = body.eraseProof;
      if (typeof proof !== "string" || !proof.length || proof.length > 128) return reply({error:"Confirm your identity to erase this journal."},403);
      if (!await allowAccountRequest(env.DB,"erase:"+user.userId,8,600)) return reply({error:"Too many attempts. Try again in ten minutes."},429);
      if (user.method === "password") {
        const row = await env.DB.prepare("SELECT password_hash FROM password_accounts WHERE id=? AND verified_at IS NOT NULL").bind(user.accountId).first();
        if (!await verifyPassword(proof,row?.password_hash)) return reply({error:"Incorrect Log95 password."},403);
      } else {
        const result = await env.DB.prepare("DELETE FROM account_request_limits WHERE key=? AND expires_at>?").bind(eraseCodeKey(user.userId,revision,proof),Date.now()).run();
        if (result.meta.changes !== 1) return reply({error:"Invalid or expired confirmation code."},403);
      }
    }
    const document = encryptJournal(
      env.JOURNAL_MASTER_KEY,
      user.userId,
      clearing ? journalSchema.parse(blank()) : parsed.data,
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
