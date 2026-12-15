// Client-side end-to-end encryption for the journal.
//
// Design
//  - A random 256-bit data key (DEK) encrypts the journal with AES-256-GCM.
//  - The DEK is stored only in wrapped form: once under a key derived from the
//    user's passphrase (PBKDF2-SHA256), once under a random recovery key.
//  - The server only ever sees the envelope below: ciphertext plus wrapped keys.
//  - The unlocked DEK is a non-extractable CryptoKey that lives in memory only.
//
// Nothing here runs on the server. Passphrases and keys never leave the browser.
export const PBKDF2_ITERATIONS = 600_000; // OWASP 2023 guidance for PBKDF2-SHA256
export const MIN_PASSPHRASE = 10;
const te = new TextEncoder();
const td = new TextDecoder();
const AAD_PASS = te.encode("upa:dek:pass:v1");
const AAD_REC = te.encode("upa:dek:rec:v1");
const AAD_DOC = te.encode("upa:journal:v1");
function bytes(n) {
  return crypto.getRandomValues(new Uint8Array(n));
}
function toB64(buf) {
  const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < a.length; i += 8192)
    s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
}
function fromB64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function isEnvelope(x) {
  const e = x;
  function encoded(value, bytes) {
    if (typeof value !== "string" || !value.length || value.length % 4 !== 0) return false;
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
    const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
    const size = value.length / 4 * 3 - padding;
    return bytes === undefined ? size >= 16 : size === bytes;
  }
  function wrapped(value) {
    return value && Object.keys(value).length === 2 && encoded(value.iv, 12) && encoded(value.ct, 48);
  }
  return (
    !!e &&
    typeof e === "object" &&
    e.v === 1 &&
    e.kdf?.name === "PBKDF2-SHA256" &&
    Number.isSafeInteger(e.kdf.iter) &&
    e.kdf.iter >= 100_000 &&
    e.kdf.iter <= 5_000_000 &&
    Object.keys(e).length === 6 &&
    Object.keys(e.kdf).length === 3 &&
    encoded(e.kdf.salt, 16) &&
    wrapped(e.pass) && wrapped(e.rec) &&
    encoded(e.iv, 12) && encoded(e.ct)
  );
}
async function passphraseKey(pass, salt, iter) {
  const base = await crypto.subtle.importKey(
    "raw",
    te.encode(pass.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: iter },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function wrap(kek, raw, aad) {
  const iv = bytes(12);
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    kek,
    raw,
  );
  return { iv: toB64(iv), ct: toB64(ct) };
}
async function unwrap(kek, w, aad) {
  return new Uint8Array(
    await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromB64(w.iv), additionalData: aad },
      kek,
      fromB64(w.ct),
    ),
  );
}
function importDek(raw) {
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}
async function seal(dek, base, journal) {
  const iv = bytes(12);
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: AAD_DOC },
    dek,
    te.encode(JSON.stringify(journal)),
  );
  return { ...base, iv: toB64(iv), ct: toB64(ct) };
}
function vaultFor(dek, base) {
  return {
    seal: (journal) => seal(dek, base, journal),
    open: async (envelope) => (await open(envelope, dek)).journal,
  };
}
// ---- Crockford base32 recovery key (256 bits shown as 13 groups of 4) ----
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function encodeRecovery(raw) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of raw) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out.match(/.{1,4}/g).join("-");
}
function decodeRecovery(text) {
  const clean = text
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");
  if (clean.length !== 52) throw new Error("bad recovery key");
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    const i = ALPHABET.indexOf(ch);
    if (i < 0) throw new Error("bad recovery key");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out.slice(0, 32));
}
function recoveryKekFromRaw(raw) {
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}
// ---- Public API ----
export function vaultSupported() {
  return typeof crypto !== "undefined" && !!crypto.subtle;
}
/** Create a new vault. Returns the first sealed envelope and a one-time recovery key. */
export async function createVault(passphrase, journal) {
  if (passphrase.length < MIN_PASSPHRASE)
    throw new Error("Passphrase is too short.");
  const salt = bytes(16);
  const rawDek = bytes(32);
  const recoveryRaw = bytes(32);
  const kek = await passphraseKey(passphrase, salt, PBKDF2_ITERATIONS);
  const pass = await wrap(kek, rawDek, AAD_PASS);
  const rec = await wrap(
    await recoveryKekFromRaw(recoveryRaw),
    rawDek,
    AAD_REC,
  );
  const dek = await importDek(rawDek);
  const base = {
    v: 1,
    kdf: { name: "PBKDF2-SHA256", iter: PBKDF2_ITERATIONS, salt: toB64(salt) },
    pass,
    rec,
    iv: "",
    ct: "",
  };
  const envelope = await seal(dek, base, journal);
  rawDek.fill(0);
  const recoveryKey = encodeRecovery(recoveryRaw);
  recoveryRaw.fill(0);
  return { envelope, vault: vaultFor(dek, base), recoveryKey };
}
async function open(envelope, dek) {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64(envelope.iv), additionalData: AAD_DOC },
    dek,
    fromB64(envelope.ct),
  );
  return {
    journal: JSON.parse(td.decode(plain)),
    vault: vaultFor(dek, envelope),
  };
}
/** Unlock with the passphrase. Throws if the passphrase is wrong. */
export async function unlock(envelope, passphrase) {
  const kek = await passphraseKey(
    passphrase,
    fromB64(envelope.kdf.salt),
    envelope.kdf.iter,
  );
  const rawDek = await unwrap(kek, envelope.pass, AAD_PASS);
  const dek = await importDek(rawDek);
  rawDek.fill(0);
  return open(envelope, dek);
}
/** Unlock with the recovery key shown at setup. Throws if it is wrong. */
export async function unlockWithRecovery(envelope, recoveryKey) {
  const raw = decodeRecovery(recoveryKey);
  const rawDek = await unwrap(
    await recoveryKekFromRaw(raw),
    envelope.rec,
    AAD_REC,
  );
  raw.fill(0);
  const dek = await importDek(rawDek);
  rawDek.fill(0);
  return open(envelope, dek);
}
/**
 * Replace the passphrase after a recovery unlock (or any unlock).
 * Re-wraps the same data key, so the recovery key keeps working.
 */
export async function rewrapPassphrase(
  envelope,
  recoveryKey,
  newPassphrase,
  journal,
) {
  if (newPassphrase.length < MIN_PASSPHRASE)
    throw new Error("Passphrase is too short.");
  const raw = decodeRecovery(recoveryKey);
  const rawDek = await unwrap(
    await recoveryKekFromRaw(raw),
    envelope.rec,
    AAD_REC,
  );
  raw.fill(0);
  const salt = bytes(16);
  const kek = await passphraseKey(newPassphrase, salt, PBKDF2_ITERATIONS);
  const pass = await wrap(kek, rawDek, AAD_PASS);
  const dek = await importDek(rawDek);
  rawDek.fill(0);
  const base = {
    ...envelope,
    kdf: { name: "PBKDF2-SHA256", iter: PBKDF2_ITERATIONS, salt: toB64(salt) },
    pass,
  };
  return {
    envelope: await seal(dek, base, journal),
    vault: vaultFor(dek, base),
  };
}
