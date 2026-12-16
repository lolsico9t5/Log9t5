import { tokenDigest } from "./passwords.js";

// Each increment is a single conditional write, including across Worker instances.
export async function allowAccountRequest(db, key, maximum, seconds, now = Date.now()) {
  const window = Math.floor(now / (seconds * 1000));
  const result = await db.prepare("INSERT INTO account_request_limits(key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count<?")
    .bind(tokenDigest(key + ":" + window), (window + 1) * seconds * 1000, maximum).run();
  return result.meta.changes === 1;
}
