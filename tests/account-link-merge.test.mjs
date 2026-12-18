import test from "node:test";
import assert from "node:assert/strict";
import { blank } from "../lib/journal.js";
import { mergeLinkedJournals } from "../lib/account-link-merge.js";

test("linked journals combine records while retaining Google preferences", () => {
  const google = blank();
  google.prefs.displayName = "Google profile";
  google.prefs.unit = "kg";
  google.tasks.push({
    id: "google-task",
    name: "Google task",
    date: "2026-12-18",
    schedule: { kind: "once", days: [], target: 1 },
    subtasks: [],
  });
  const password = blank();
  password.prefs.displayName = "Password profile";
  password.prefs.unit = "lb";
  password.habits.push({
    id: "password-habit",
    name: "Password habit",
    start: "2026-12-17",
    archived: null,
    pauses: [],
    changes: [
      {
        from: "2026-12-17",
        schedule: { kind: "daily", days: [], target: 1 },
      },
    ],
  });

  const merged = mergeLinkedJournals(google, password);

  assert.deepEqual(merged.tasks, google.tasks);
  assert.deepEqual(merged.habits, password.habits);
  assert.equal(merged.prefs.displayName, "Google profile");
  assert.equal(merged.prefs.unit, "kg");
});

test("linking keeps entries from both journals with distinct IDs", () => {
  const google = blank();
  const password = blank();
  google.steps.push("walk-google");
  password.steps.push("walk-password");

  const merged = mergeLinkedJournals(google, password);

  assert.deepEqual(
    merged.steps,
    ["walk-google", "walk-password"],
  );
});
