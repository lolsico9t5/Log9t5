"use client";
import { useState, useRef, useEffect } from "react";
import { blank } from "@/lib/journal";
import {
  createVault,
  isEnvelope,
  rewrapPassphrase,
  unlock as unlockVault,
  unlockWithRecovery,
  vaultSupported,
} from "@/lib/vault";
const key = "upa-journal-v1";
// Lock after this much inactivity, or sooner if the page has been in the background.
const IDLE_LOCK_MS = 10 * 60_000;
const HIDDEN_LOCK_MS = 3 * 60_000;
// Fills in fields that older saved journals did not have.
function normalize(input) {
  const saved = input ?? blank();
  if (
    !saved.walks &&
    saved.prefs.categories.length === 4 &&
    !saved.prefs.categories.includes("Steps")
  ) {
    saved.prefs = {
      ...saved.prefs,
      categories: [...saved.prefs.categories, "Steps"],
    };
  }
  const allPrevious = ["Tasks", "Habits", "Gym", "Food", "Steps"];
  if (
    !saved.water &&
    allPrevious.every((c) => saved.prefs.categories.includes(c))
  ) {
    saved.prefs = {
      ...saved.prefs,
      categories: [
        ...new Set([...saved.prefs.categories, "Water", "Supplements"]),
      ],
    };
  }
  return {
    ...saved,
    walks: saved.walks ?? [],
    water: saved.water ?? [],
    supplements: saved.supplements ?? [],
  };
}
export function useJournal() {
  const [j, set] = useState(blank),
    [mode, setMode] = useState("loading"),
    [email, setEmail] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [vaultState, setVaultState] = useState("loading"),
    [recoveryKey, setRecoveryKey] = useState(null),
    [vaultError, setVaultError] = useState(""),
    [hasLegacy, setHasLegacy] = useState(false);
  const revision = useRef(0),
    lock = useRef(false),
    modeRef = useRef("loading"),
    vault = useRef(null),
    envelope = useRef(null),
    legacy = useRef(null),
    activity = useRef(Date.now());
  async function load() {
    try {
      if (!vaultSupported())
        throw Error(
          window.isSecureContext
            ? "This browser does not provide the Web Crypto API required to encrypt your journal."
            : "Journal encryption requires a secure connection. Open Log95 over HTTPS (or localhost on this same device); a local network address such as 192.168.x.x over HTTP cannot securely encrypt your journal.",
        );
      const r = await fetch("/api/journal", { cache: "no-store" });
      if (!r.ok) throw Error();
      const data = await r.json();
      const doc =
        data.mode === "local"
          ? JSON.parse(localStorage.getItem(key) ?? "null")
          : data;
      const loadedRevision = doc?.revision ?? 0;
      const invalidLocalCopy = data.mode === "local" && doc !== null &&
        (!Number.isSafeInteger(doc?.revision ?? 0) || (doc?.revision ?? 0) < 0 ||
          (!doc?.envelope && !Array.isArray(doc?.journal?.tasks)));
      if (invalidLocalCopy || (doc?.envelope != null && !isEnvelope(doc.envelope)))
        throw Error("Your saved journal could not be read.");
      modeRef.current = data.mode;
      setEmail(data.mode === "account" ? (data.email ?? null) : null);
      setMode(data.mode);
      setError("");
      const stored = doc?.envelope;
      if (isEnvelope(stored)) {
        envelope.current = stored;
        legacy.current = null;
        if (vault.current) {
          // Already unlocked in this tab: refresh from the newer saved copy.
          try {
            const openedWith = vault.current;
            const saved = normalize(await openedWith.open(stored));
            if (vault.current !== openedWith || envelope.current !== stored) return;
            revision.current = loadedRevision;
            set(saved);
            setVaultState("open");
            return;
          } catch {
            vault.current = null;
          }
        }
        set(blank());
        revision.current = loadedRevision;
        setVaultState("locked");
      } else {
        revision.current = loadedRevision;
        envelope.current = null;
        vault.current = null;
        // An older plaintext journal is encrypted the first time a passphrase is set.
        legacy.current =
          (data.mode === "local" ? doc?.journal : doc?.legacy) ?? null;
        set(blank());
        setHasLegacy(!!legacy.current);
        setVaultState("setup");
      }
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Could not open your saved journal. Retry to load your records.",
      );
      setMode("error");
      setEmail(null);
    }
  }
  useEffect(() => {
    // Load the saved journal when this tab first mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const listener = (e) => {
      if (e.key === key) void load();
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  // Auto-lock: forget the key after inactivity or time in the background.
  useEffect(() => {
    if (vaultState !== "open") return;
    const touch = () => {
      activity.current = Date.now();
    };
    const events = ["pointerdown", "keydown", "touchstart", "scroll"];
    events.forEach((n) => window.addEventListener(n, touch, { passive: true }));
    let hiddenAt = null;
    const visibility = () => {
      if (document.hidden) hiddenAt = Date.now();
      else {
        if (hiddenAt && Date.now() - hiddenAt > HIDDEN_LOCK_MS) lockNow();
        hiddenAt = null;
        touch();
      }
    };
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(() => {
      if (!document.hidden && Date.now() - activity.current > IDLE_LOCK_MS)
        lockNow();
    }, 15_000);
    return () => {
      events.forEach((n) => window.removeEventListener(n, touch));
      document.removeEventListener("visibilitychange", visibility);
      window.clearInterval(timer);
    };
  }, [vaultState]);
  function lockNow() {
    vault.current = null;
    set(blank());
    setVaultError("");
    setVaultState(envelope.current ? "locked" : "setup");
  }
  // Writes an already-encrypted envelope. The server and localStorage only ever see ciphertext.
  async function write(next, expectedRevision) {
    if (modeRef.current === "local") {
      const saveLocal = () => {
        const previous = JSON.parse(localStorage.getItem(key) ?? "null");
        if ((previous?.revision ?? 0) !== expectedRevision)
          throw Error(
            "Your journal changed in another tab. Reload before saving.",
          );
        localStorage.setItem(
          key,
          JSON.stringify({ revision: expectedRevision + 1, envelope: next }),
        );
      };
      if (navigator.locks) await navigator.locks.request(key, saveLocal);
      else saveLocal();
    } else {
      const r = await fetch("/api/journal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: expectedRevision, envelope: next }),
      });
      if (r.status === 413) throw Error("Your journal is too large to save. Export a backup from Settings before reducing it.");
      if (r.status === 409)
        throw Error(
          "Another session changed this journal. Reload your records before saving.",
        );
      if (!r.ok)
        throw Error("Could not save. Your input is still here. Please retry.");
    }
    revision.current = expectedRevision + 1;
    envelope.current = next;
  }
  async function commit(next) {
    if (
      lock.current ||
      !["local", "account"].includes(modeRef.current) ||
      !vault.current
    )
      return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const expectedRevision = revision.current;
      await write(await vault.current.seal(next), expectedRevision);
      set(next);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Save failed. Please retry.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function setup(passphrase) {
    if (lock.current) return false;
    lock.current = true;
    setVaultError("");
    try {
      const start = normalize(legacy.current ?? blank());
      const expectedRevision = revision.current;
      const created = await createVault(passphrase, start);
      await write(created.envelope, expectedRevision);
      vault.current = created.vault;
      legacy.current = null;
      setHasLegacy(false);
      set(start);
      setRecoveryKey(created.recoveryKey);
      activity.current = Date.now();
      return true;
    } catch (err) {
      setVaultError(
        err instanceof Error
          ? err.message
          : "Could not protect the journal. Please retry.",
      );
      return false;
    } finally {
      lock.current = false;
    }
  }
  // Called once the person confirms they stored the recovery key.
  function finishSetup() {
    setRecoveryKey(null);
    setVaultState("open");
  }
  async function unlock(passphrase) {
    if (!envelope.current) return false;
    setVaultError("");
    try {
      const stored = envelope.current;
      const opened = await unlockVault(stored, passphrase);
      if (envelope.current !== stored) {
        setVaultError("Your journal changed in another tab. Unlock it again.");
        return false;
      }
      vault.current = opened.vault;
      set(normalize(opened.journal));
      activity.current = Date.now();
      setVaultState("open");
      return true;
    } catch {
      setVaultError("That passphrase did not unlock this journal.");
      return false;
    }
  }
  // Forgotten passphrase: the recovery key opens the journal and sets a new passphrase.
  async function recover(recovery, newPassphrase) {
    if (!envelope.current || lock.current) return false;
    lock.current = true;
    setVaultError("");
    try {
      const expectedRevision = revision.current;
      const opened = await unlockWithRecovery(envelope.current, recovery);
      const re = await rewrapPassphrase(
        envelope.current,
        recovery,
        newPassphrase,
        opened.journal,
      );
      await write(re.envelope, expectedRevision);
      vault.current = re.vault;
      set(normalize(opened.journal));
      activity.current = Date.now();
      setVaultState("open");
      return true;
    } catch (err) {
      setVaultError(
        err instanceof Error && /short|conflict|another|save/i.test(err.message)
          ? err.message
          : "That recovery key did not unlock this journal.",
      );
      return false;
    } finally {
      lock.current = false;
    }
  }
  return {
    j,
    mode,
    email,
    error,
    busy,
    commit,
    load,
    vaultState,
    recoveryKey,
    vaultError,
    hasLegacy,
    setup,
    finishSetup,
    unlock,
    recover,
    lockNow,
  };
}
