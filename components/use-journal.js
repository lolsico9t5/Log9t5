"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { blank } from "@/lib/journal";
import { readBackup } from "@/lib/journal-format";
import { mergeJournal } from "@/lib/journal-merge";

export function useJournal(user) {
  const [j, set] = useState(blank);
  const [mode, setMode] = useState("loading");
  const [legacy, setLegacy] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const version = useRef(0);
  const previous = useRef(0);
  const saveQueue = useRef(Promise.resolve(true));
  const journalRef = useRef(blank());

  const load = useCallback(() => {
    const run = saveQueue.current.catch(() => false).then(async () => {
      try {
        const response = await fetch("/api/journal", { cache: "no-store" });
        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }
        if (!response.ok) throw Error("Could not open your journal. Try again.");
        const data = await response.json();
        if (data.account !== user.userId) {
          window.location.reload();
          return;
        }
        version.current = data.revision;
        previous.current = data.legacyRevision ?? 0;
        const next = data.journal ? readBackup(data.journal) : blank();
        journalRef.current = next;
        set(next);
        setLegacy(data.legacy ?? null);
        setMode("account");
        setError("");
      } catch (err) {
        setError(err.message);
        setMode("error");
      }
    });
    saveQueue.current = run.then(() => true);
    return run;
  }, [user.userId]);
  // Load the authenticated record when the account changes.
  useEffect(() => {
    void load();
  }, [load]);

  async function commit(next, eraseProof) {
    const base = journalRef.current;
    const requested = next;
    const run = saveQueue.current.catch(() => false).then(async () => {
      if (mode !== "account") {
        setError("Your journal is not ready yet. Please try again.");
        return false;
      }
      setBusy(true);
      setError("");
      try {
        const merged = mergeJournal(base, journalRef.current, requested);
        const response = await fetch("/api/journal", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            account: user.userId,
            revision: version.current,
            legacyRevision: previous.current,
            journal: merged,
            eraseProof,
          }),
        });
        if (response.status === 401)
          throw Error("Session expired. Sign in again to save.");
        const data = await response.json();
        if (!response.ok)
          throw Error(data.error || "Could not save. Please retry.");
        version.current = data.revision;
        journalRef.current = merged;
        set(merged);
        setLegacy(null);
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      } finally {
        setBusy(false);
      }
    });
    saveQueue.current = run;
    return run;
  }
  return {
    j,
    mode,
    email: user.email,
    legacy,
    commit,
    load,
    error,
    busy,
  };
}
