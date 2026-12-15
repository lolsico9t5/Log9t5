import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import { Buffer } from "node:buffer";

function accountKey(secret, owner) {
  const master = Buffer.from(secret || "", "base64");
  if (master.length !== 32) throw Error("Journal storage key unavailable");
  return hkdfSync("sha256", master, "Log95 account journals v1", owner, 32);
}

export function encryptJournal(secret, owner, journal) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", accountKey(secret, owner), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(journal), "utf8"),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), ciphertext]
    .map((part) => part.toString("base64"))
    .join(".");
}

export function decryptJournal(secret, owner, document) {
  const [iv, tag, ciphertext] = document
    .split(".")
    .map((part) => Buffer.from(part, "base64"));
  const cipher = createDecipheriv("aes-256-gcm", accountKey(secret, owner), iv);
  cipher.setAuthTag(tag);
  return JSON.parse(
    Buffer.concat([cipher.update(ciphertext), cipher.final()]).toString("utf8"),
  );
}
