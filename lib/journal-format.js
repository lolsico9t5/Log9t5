import { z } from "zod";
const str = z.string();
const date = z.iso.date();
const numberField = z.union([str, z.number()]);
const record = (fields) => z.object(fields).passthrough();
const named = { id: str.min(1), name: str };
const schedule = record({
  kind: z.enum(["once", "daily", "weekdays", "weekly", "interval"]),
  days: z.array(z.number().int().min(0).max(6)),
  target: z.number().positive(),
});
const task = record({ ...named, date, schedule, subtasks: z.array(str) });
const habit = record({
  ...named,
  start: date,
  changes: z.array(record({ from: date, schedule })).min(1),
  pauses: z.array(record({ from: date })),
});
const completion = record({ id: str, date, occurrence: date });
const food = record({
  name: str,
  quantity: numberField,
  kcal: numberField,
  protein: numberField,
  carbs: numberField,
  fat: numberField,
});
const meal = record({ id: str, date, type: str, foods: z.array(food) });
const exercise = record({
  name: str,
  type: str,
  sets: z.array(
    record({ reps: numberField, weight: numberField, minutes: numberField }),
  ),
});
const workout = record({
  ...named,
  date,
  status: str,
  exercises: z.array(exercise),
});
export const journalSchema = record({
  tasks: z.array(task),
  habits: z.array(habit),
  checks: z.array(completion),
  ticks: z.array(completion),
  steps: z.array(str),
  workouts: z.array(workout),
  routines: z.array(workout),
  meals: z.array(meal),
  savedMeals: z.array(meal),
  water: z
    .array(record({ id: str, date, ml: z.number().positive() }))
    .default([]),
  walks: z
    .array(record({ id: str, date, count: z.number().nonnegative() }))
    .default([]),
  moods: z.array(record({ date, mood: str })).default([]),
  supplements: z
    .array(record({ ...named, start: date, taken: z.array(date) }))
    .default([]),
  prefs: record({
    categories: z.array(
      z.enum([
        "Tasks",
        "Habits",
        "Gym",
        "Food",
        "Water",
        "Steps",
        "Supplements",
      ]),
    ),
    unit: z.enum(["kg", "lb"]),
    calories: z.boolean(),
    displayName: str.max(80).optional(),
    profilePhoto: str.max(120000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/).optional(),
    onboardingDone: z.boolean().optional(),
    favorites: z.array(str).optional(),
  }),
});
export function readBackup(value) {
  if (value?.format === "log95") {
    if (value.version !== 1) throw Error("This backup version is unsupported.");
    value = value.journal;
  }
  const result = journalSchema.safeParse(value);
  if (!result.success)
    throw Error("This file does not contain a supported Log95 journal.");
  return result.data;
}
export function backup(journal) {
  return {
    format: "log95",
    version: 1,
    exportedAt: new Date().toISOString(),
    journal,
  };
}
