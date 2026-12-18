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
  const persistedRef = useRef(blank());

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
        persistedRef.current = next;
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

  const refreshRemote = useCallback(() => {
    const run = saveQueue.current.catch(() => false).then(async () => {
      if (mode !== "account") return;
      try {
        const response = await fetch("/api/journal", { cache: "no-store" });
        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }
        if (!response.ok) throw Error("Could not check for journal updates.");
        const data = await response.json();
        if (data.account !== user.userId) {
          window.location.reload();
          return;
        }
        if (data.revision < version.current) return;
        if (
          data.revision === version.current &&
          JSON.stringify(journalRef.current) === JSON.stringify(persistedRef.current)
        )
          return;

        let remote = data.journal ? readBackup(data.journal) : blank();
        let merged = mergeJournal(persistedRef.current, remote, journalRef.current);
        version.current = data.revision;
        previous.current = data.legacyRevision ?? 0;
        persistedRef.current = remote;
        journalRef.current = merged;
        set(merged);
        setLegacy(data.legacy ?? null);

        if (JSON.stringify(merged) !== JSON.stringify(remote)) {
          setBusy(true);
          for (let attempt = 0; attempt < 2; attempt += 1) {
            const save = await fetch("/api/journal", {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                account: user.userId,
                revision: version.current,
                legacyRevision: previous.current,
                journal: merged,
              }),
            });
            if (save.status === 401) {
              window.location.replace("/login");
              return;
            }
            if (save.status !== 409) {
              const saved = await save.json();
              if (!save.ok) throw Error(saved.error || "Could not sync journal updates.");
              version.current = saved.revision;
              persistedRef.current = merged;
              setLegacy(null);
              break;
            }
            if (attempt === 1) throw Error("Journal updates are still changing. Try again.");
            const latestResponse = await fetch("/api/journal", { cache: "no-store" });
            if (latestResponse.status === 401) {
              window.location.replace("/login");
              return;
            }
            if (!latestResponse.ok) throw Error("Could not retrieve the latest journal updates.");
            const latestData = await latestResponse.json();
            if (latestData.account !== user.userId) {
              window.location.reload();
              return;
            }
            const previousRemote = remote;
            remote = latestData.journal ? readBackup(latestData.journal) : blank();
            merged = mergeJournal(previousRemote, remote, merged);
            version.current = latestData.revision;
            previous.current = latestData.legacyRevision ?? 0;
            persistedRef.current = remote;
            journalRef.current = merged;
            set(merged);
          }
        }
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    });
    saveQueue.current = run.then(() => true);
    return run;
  }, [mode, user.userId]);

  useEffect(() => {
    if (mode !== "account") return;
    const onFocus = () => void refreshRemote();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshRemote();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshRemote();
    }, 30000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mode, refreshRemote]);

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
        let merged = mergeJournal(base, journalRef.current, requested);
        let response = await fetch("/api/journal", {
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
        if (response.status === 409 && !eraseProof) {
          const latestResponse = await fetch("/api/journal", { cache: "no-store" });
          if (latestResponse.status === 401)
            throw Error("Session expired. Sign in again to save.");
          if (!latestResponse.ok) throw Error("Could not retrieve the latest journal updates.");
          const latest = await latestResponse.json();
          if (latest.account !== user.userId) {
            window.location.reload();
            return false;
          }
          const remote = latest.journal ? readBackup(latest.journal) : blank();
          merged = mergeJournal(base, remote, merged);
          version.current = latest.revision;
          previous.current = latest.legacyRevision ?? 0;
          persistedRef.current = remote;
          journalRef.current = merged;
          set(merged);
          response = await fetch("/api/journal", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              account: user.userId,
              revision: version.current,
              legacyRevision: previous.current,
              journal: merged,
            }),
          });
          if (response.status === 409)
            throw Error("Journal updates are still changing. Your changes are kept; retry saving.");
        }
        const data = await response.json();
        if (!response.ok)
          throw Error(data.error || "Could not save. Please retry.");
        version.current = data.revision;
        persistedRef.current = merged;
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
