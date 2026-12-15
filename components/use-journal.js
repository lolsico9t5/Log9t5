"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { blank } from "@/lib/journal";
import { readBackup } from "@/lib/journal-format";

export function useJournal(user) {
  const [j, set] = useState(blank);
  const [mode, setMode] = useState("loading");
  const [legacy, setLegacy] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const version = useRef(0);
  const previous = useRef(0);
  const writing = useRef(false);

  const load = useCallback(async () => {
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
      set(data.journal ? readBackup(data.journal) : blank());
      setLegacy(data.legacy ?? null);
      setMode("account");
      setError("");
    } catch (err) {
      setError(err.message);
      setMode("error");
    }
  }, [user.userId]);
  // Load the authenticated record when the account changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function commit(next) {
    if (writing.current || mode !== "account") return false;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/journal", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          account: user.userId,
          revision: version.current,
          legacyRevision: previous.current,
          journal: next,
        }),
      });
      if (response.status === 401)
        throw Error("Session expired. Sign in again to save.");
      const data = await response.json();
      if (!response.ok)
        throw Error(data.error || "Could not save. Please retry.");
      version.current = data.revision;
      set(next);
      setLegacy(null);
      setSavedAt(new Date());
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
    }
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
    savedAt,
  };
}
