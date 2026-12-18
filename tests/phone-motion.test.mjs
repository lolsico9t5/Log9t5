import test from "node:test";
import assert from "node:assert/strict";
import { supportsPhoneMotion } from "../lib/phone-motion.js";

test("live motion counting is limited to secure phone browsers with a sensor API", () => {
  assert.equal(
    supportsPhoneMotion({
      secureContext: true,
      deviceMotionEvent: function DeviceMotionEvent() {},
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
    }),
    true,
  );
  assert.equal(
    supportsPhoneMotion({
      secureContext: true,
      deviceMotionEvent: function DeviceMotionEvent() {},
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    }),
    false,
  );
  assert.equal(
    supportsPhoneMotion({
      secureContext: false,
      deviceMotionEvent: function DeviceMotionEvent() {},
      userAgent: "Mozilla/5.0 (Linux; Android 14; Mobile)",
    }),
    false,
  );
  assert.equal(
    supportsPhoneMotion({
      secureContext: true,
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
    }),
    false,
  );
});
