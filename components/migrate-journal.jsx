"use client";
import { PasswordInput } from "./password-input";
import { useState } from "react";
import { isEnvelope, unlock, unlockWithRecovery } from "@/lib/vault";
import { readBackup } from "@/lib/journal-format";

export async function openOldJournal(value, pass, recovery) {
  if (!isEnvelope(value)) return readBackup(value);
  const opened = await (recovery ? unlockWithRecovery : unlock)(value, pass);
  return readBackup(opened.journal);
}
export function Migration({ value, onAccept, error, email }) {
  const [pass, setPass] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="entrySheet"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setProblem("");
        try {
          await onAccept(await openOldJournal(value, pass, recovery));
        } catch {
          setProblem(
            "Could not read this journal. Check your passphrase or recovery key.",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <h1>Move your journal</h1>
      <p>
        Move your entries to {email} for Google-only access. Log95 will be able
        to decrypt this copy. Your original journal stays protected by its
        existing settings.
      </p>
      {isEnvelope(value) && (
        <>
          <label className="field">
            <span>
              {recovery ? "Recovery key" : "Current journal passphrase"}
            </span>
            <PasswordInput
              required
              autoComplete="off"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setRecovery(!recovery);
              setPass("");
            }}
          >
            Use {recovery ? "passphrase" : "recovery key"}
          </button>
        </>
      )}
      <button disabled={busy} className="primary">
        {" "}
        {busy ? "Opening…" : "Continue with this account"}
      </button>
      {(problem || error) && <p role="alert">{problem || error}</p>}
    </form>
  );
}
