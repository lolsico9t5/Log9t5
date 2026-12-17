import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, newToken, tokenDigest, validPassword } from "../lib/passwords.js";
test("new passwords accept twelve characters and retain support for longer passwords", () => {
  assert.equal(validPassword("a".repeat(11)), false);
  assert.equal(validPassword("a".repeat(12)), true);
  assert.equal(validPassword("a".repeat(128)), true);
  assert.equal(validPassword("a".repeat(129)), false);
});
test("password hashes have unique salts and reject incorrect passwords", async () => {
  const password = "a long sample password";
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("a different password", first), false);
  assert.equal(await verifyPassword(password, "malformed"), false);
  await assert.rejects(hashPassword("short"));
});
test("email tokens have independent random values and stable digests", () => {
  const token = newToken();
  assert.notEqual(token, newToken());
  assert.equal(token.length, 43);
  assert.equal(tokenDigest(token).length, 64);
  assert.equal(tokenDigest(token), tokenDigest(token));
});
