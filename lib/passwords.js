import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
export function validPassword(value) {
  return typeof value === "string" && value.length >= 15 && value.length <= 128;
}
export async function hashPassword(password) {
  if (!validPassword(password)) throw Error("Use a password between 15 and 128 characters.");
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 32, options);
  return "scrypt-v1$" + salt + "$" + key.toString("hex");
}
export async function verifyPassword(password, encoded) {
  if (typeof password !== "string" || password.length > 128) return false;
  const [version, salt, digest] = String(encoded).split("$");
  if (version !== "scrypt-v1" || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{64}$/.test(digest)) return false;
  const actual = await derive(password, salt, 32, options);
  return timingSafeEqual(actual, Buffer.from(digest, "hex"));
}
export function newToken() { return randomBytes(32).toString("base64url"); }
export function tokenDigest(token) { return createHash("sha256").update(token).digest("hex"); }
