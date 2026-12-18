import test from "node:test";
import assert from "node:assert/strict";
import { blank } from "../lib/journal.js";
import { mergeJournal } from "../lib/journal-merge.js";

test("queued journal saves keep independent habit and task additions", () => {
  const base = blank();
  const latest = structuredClone(base);
  const requested = structuredClone(base);
  latest.habits.push({ id: "habit-1", name: "Walk", start: "2026-12-17" });
  requested.tasks.push({ id: "task-1", name: "Read", date: "2026-12-18" });

  const merged = mergeJournal(base, latest, requested);

  assert.deepEqual(merged.habits, latest.habits);
  assert.deepEqual(merged.tasks, requested.tasks);
});

test("queued edits to a record retain changes to distinct fields and list entries", () => {
  const base = blank();
  base.tasks = [
    { id: "task-1", name: "Read", notes: "", subtasks: ["first", "second"] },
  ];
  const latest = structuredClone(base);
  const requested = structuredClone(base);
  latest.tasks[0].name = "Read daily";
  latest.tasks[0].subtasks[0] = "first done";
  requested.tasks[0].notes = "Before bed";
  requested.tasks[0].subtasks[1] = "second done";

  const merged = mergeJournal(base, latest, requested);

  assert.deepEqual(merged.tasks, [
    {
      id: "task-1",
      name: "Read daily",
      notes: "Before bed",
      subtasks: ["first done", "second done"],
    },
  ]);
});

test("a queued removal is not undone by an earlier save's later fields", () => {
  const base = blank();
  base.habits = [{ id: "habit-1", name: "Walk", notes: "" }];
  const latest = structuredClone(base);
  const requested = structuredClone(base);
  latest.habits[0].notes = "Outside";
  requested.habits = [];

  const merged = mergeJournal(base, latest, requested);

  assert.deepEqual(merged.habits, []);
});

test("cross-device conflicts preserve concurrent additions and local edits", () => {
  const base = blank();
  const remote = structuredClone(base);
  const local = structuredClone(base);
  remote.tasks.push({ id: "remote-task", name: "Remote", date: "2026-12-18" });
  local.habits.push({ id: "local-habit", name: "Local", start: "2026-12-18" });
  local.prefs.unit = "lb";

  const merged = mergeJournal(base, remote, local);

  assert.deepEqual(merged.tasks, remote.tasks);
  assert.deepEqual(merged.habits, local.habits);
  assert.equal(merged.prefs.unit, "lb");
});
