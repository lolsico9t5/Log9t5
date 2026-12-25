"use client";
import { PasswordInput } from "./password-input";
import { useState } from "react";
import { backup, readBackup } from "@/lib/journal-format";
import { createVault, isEnvelope, unlock } from "@/lib/vault";
import { Migration } from "./migrate-journal";

function download(value, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function JournalBackup({ j, commit, email, today }) {
  const [preview, setPreview] = useState(null),
    [device, setDevice] = useState(null);
  const [pass, setPass] = useState(""),
    [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  async function action(job) {
    setWorking(true);
    setMessage("");
    try {
      await job();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setWorking(false);
    }
  }
  return (
    <fieldset disabled={working} className="backupControls">
      <legend>Back up and restore</legend>
      <p>
        A readable export includes your private entries. For a protected backup,
        enter a separate backup password.
      </p>
      <button onClick={() => download(backup(j), "log95-" + today + ".json")}>
        Export readable JSON
      </button>
      <label className="field">
        <span>Backup password</span>
        <PasswordInput
          autoComplete="off"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />
      </label>
      <button
        disabled={pass.length < 10}
        onClick={() =>
          action(async () => {
            const { envelope } = await createVault(pass, backup(j));
            download(
              { format: "log95-encrypted", version: 1, envelope },
              "log95-private-" + today + ".json",
            );
            setPass("");
            setMessage("Backup downloaded.");
          })
        }
      >
        Download encrypted backup
      </button>
      <label className="field">
        <span>Preview a backup</span>
        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            setPreview(null);
            if (file)
              void action(async () => {
                if (file.size > 4000000)
                  throw Error("Choose a backup smaller than 4 MB.");
                let value;
                try {
                  value = JSON.parse(await file.text());
                } catch {
                  throw Error("This file is not a Log95 backup.");
                }
                if (value?.format === "log95-encrypted") {
                  if (value.version !== 1 || !isEnvelope(value.envelope))
                    throw Error("Unsupported encrypted backup.");
                  try {
                    value = (await unlock(value.envelope, pass)).journal;
                  } catch {
                    throw Error(
                      "Enter the backup password and select the file again.",
                    );
                  }
                }
                setPreview(readBackup(value));
                setPass("");
              });
          }}
        />
      </label>
      <button
        onClick={() =>
          action(async () => {
            const raw = localStorage.getItem("upa-journal-v1");
            if (!raw)
              throw Error("No earlier device journal found in this browser.");
            const old = JSON.parse(raw);
            setDevice(old.envelope ?? readBackup(old.journal));
          })
        }
      >
        Find earlier device journal
      </button>
      {device && (
        <Migration
          value={device}
          email={email}
          onAccept={async (data) => {
            setPreview(data);
            setDevice(null);
          }}
        />
      )}
      {preview && (
        <section>
          <h3>Restore to {email}</h3>
          <p>
            {preview.tasks.length} tasks · {preview.habits.length} habits ·{" "}
            {preview.meals.length} meals · {preview.workouts.length} workouts
          </p>
          <p>
            This replaces your journal, including preferences. Export your
            current copy above to keep it.
          </p>
          <button
            onClick={() =>
              action(async () => {
                if (await commit(preview)) {
                  setPreview(null);
                  setMessage("Journal restored.");
                }
              })
            }
          >
            Replace my journal
          </button>
          <button onClick={() => setPreview(null)}>Cancel</button>
        </section>
      )}
      <p role="status">{message}</p>
    </fieldset>
  );
}
