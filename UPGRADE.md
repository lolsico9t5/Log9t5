# Google sign-in and account journals

This release changes who can decrypt a journal. Log95 can decrypt an account journal after Google sign-in. The original passphrase is needed once for an older encrypted journal. A recovery key also works. Keep a private copy of your recovery information until you have checked your entries on a second device.

## Before merging into main

1. Test this branch against a separate database and Google web client first. A merge into main triggers production deployment.
2. Back up the production D1 database to private storage. Record the current Worker version and the D1 recovery bookmark. Treat exports as private even if they contain ciphertext. Older records may include readable entries.
3. Create a dedicated secret named `JOURNAL_MASTER_KEY` in the existing Worker. Generate 32 random bytes in a password manager or with Node and encode them as standard Base64. Keep a recovery copy in a password manager. Changing or losing this key prevents the service from reading existing account journals. Keep it separate from `AUTH_SECRET`. Use a different key in development.
4. Build locally with `npm ci` and `npm run build`. The build runs lint and tests first. Confirm the generated configuration names the Worker log95 and the D1 binding DB. Configure the two food rate-limit bindings through the generated Worker configuration.
5. Apply the additive SQL below to production after the backup. The existing `journals` table must already exist. A fresh test database needs both SQL files in order.
6. Merge the tested branch and watch the deployment. The existing Google callback and other four Worker settings still apply. Keep preview environments separate.

```powershell
npx wrangler d1 execute DB --remote --config dist/server/wrangler.json --file drizzle/0001_account_journals.sql
```

For local development, use the local D1 flag and your normal local persistence directory. Set the five development variables in an ignored .dev.vars. Keep secrets out of build logs, GitHub and screenshots.

## How data moves

The new account_journals table uses the same verified Google account identifier as the original table. New writes use AES-256-GCM with a fresh random IV and a per-account key derived with HKDF from the master secret. HTTPS protects entries while they travel between the browser and the Worker. Account sessions last up to 30 days. Signing out clears the session.

Existing account journals open a consent screen. The browser unlocks the old copy and sends the journal over HTTPS. The server validates it, encrypts it and checks that it decrypts correctly. A conditional insert compares the original revision and prevents concurrent migration from replacing another copy. The original record is retained. If a response is interrupted, reopen Today to load whichever version was saved.

For an earlier browser-only journal, use Settings → Find earlier device journal in the original browser. Confirm the destination email, unlock, inspect the preview and export the current account journal before replacing it. Downloads use either readable JSON or password-protected backups. The backup password is separate from Google and cannot be reset.

## Verify the release

Use two test accounts. Check sign-in, sign-out, a refresh and a second browser. Create and restore a small journal, then verify its tasks, counts, recorded dates and preferences. Make a concurrent edit and check that the older save shows a conflict. Check a light and dark phone layout. Confirm food search and local scanning before enabling paid photo analysis. The optional cloud analyzer limits requests per user at the Cloudflare location handling the request. Set provider spending limits as well.

## Recovery

If rollout fails, stop publishing changes and retain both tables and the master key. Switching back to the former Worker makes the old journal visible and hides newer account edits. Before accepting writes after a rollback, reconcile both sets of records and take a fresh backup. Keep the original encrypted record until migration and retention decisions are complete. Clearing the current journal in Settings does not remove this historical copy. For full erasure, verify the account owner and remove their rows from both tables under your retention policy.
