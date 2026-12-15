export const categories = [
  "Tasks",
  "Habits",
  "Gym",
  "Food",
  "Steps",
  "Water",
  "Supplements",
];
export const waterTotal = (j, day) =>
  (j.water ?? []).reduce(
    (sum, entry) => (entry.date === day ? sum + entry.ml : sum),
    0,
  );
export const supplementOn = (item, day) =>
  item.taken.includes(day) ||
  (item.start <= day && (!item.retired || day < item.retired));
export const blank = () => ({
  water: [],
  moods: [],
  supplements: [],
  tasks: [],
  checks: [],
  steps: [],
  habits: [],
  ticks: [],
  workouts: [],
  routines: [],
  meals: [],
  savedMeals: [],
  prefs: { unit: "kg", calories: true, categories: [...categories] },
});
export const id = () => crypto.randomUUID();
export const schedule = (kind = "once") => ({
  kind,
  days: [1, 3, 5],
  target: 3,
});
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function asDate(s) {
  return new Date(s + "T12:00:00");
}
export function shift(s, days) {
  let d = asDate(s);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}
export function monday(s) {
  return shift(s, -((asDate(s).getDay() + 6) % 7));
}
export function label(s, full = false) {
  return asDate(s).toLocaleDateString(
    undefined,
    full
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : { day: "numeric", month: "short", year: "numeric" },
  );
}
export function dates(start, end) {
  let out = [];
  for (let d = start; d <= end; d = shift(d, 1)) out.push(d);
  return out;
}
export function scheduled(s, start, day) {
  if (day < start) return false;
  switch (s.kind) {
    case "once":
      return day === start;
    case "weekdays":
      return s.days.includes(asDate(day).getDay());
    case "interval":
      return (
        Math.round(
          (asDate(day).getTime() - asDate(start).getTime()) / 86400000,
        ) %
          s.target ===
        0
      );
    default:
      return true;
  }
}
export function habitSchedule(h, d) {
  return (
    h.changes.filter((x) => x.from <= d).at(-1)?.schedule ??
    h.changes[0].schedule
  );
}
export function available(h, d) {
  return (
    d >= h.start &&
    (!h.archived || h.archived > d) &&
    !h.pauses.some((p) => p.from <= d && (!p.until || d < p.until))
  );
}
export function habitDue(h, d) {
  return available(h, d) && scheduled(habitSchedule(h, d), h.start, d);
}
export function completions(j, kind) {
  const events = new Map();
  const list = kind === "tasks" ? j.checks : j.ticks;
  for (const e of list) events.set(e.id + "/" + e.occurrence, e);
  for (const w of j.workouts) {
    const link = kind === "tasks" ? w.task : w.habit;
    if (w.status === "complete" && link && !events.has(link + "/" + w.date))
      events.set(link + "/" + w.date, {
        id: link,
        date: w.date,
        at: w.date,
        occurrence: w.date,
      });
  }
  return [...events.values()];
}
export function activity(j) {
  const map = new Map();
  function add(d, c, key, name) {
    const day = map.get(d) ?? {
      Tasks: [],
      Habits: [],
      Gym: [],
      Food: [],
      Steps: [],
      Water: [],
      Supplements: [],
    };
    day[c].push({ id: key, name });
    map.set(d, day);
  }
  for (const [kind, cat] of [
    ["tasks", "Tasks"],
    ["habits", "Habits"],
  ]) {
    const names = new Map(j[kind].map((x) => [x.id, x.name]));
    for (const e of completions(j, kind)) {
      const name = names.get(e.id);
      if (name) add(e.date, cat, e.id, name);
    }
  }
  j.workouts
    .filter((w) => w.status === "complete")
    .forEach((w) => add(w.date, "Gym", w.id, w.name));
  j.meals.forEach((m) =>
    add(
      m.date,
      "Food",
      m.id,
      m.type + " · " + m.foods.map((f) => f.name).join(", "),
    ),
  );
  for (const walk of j.walks ?? [])
    add(
      walk.date,
      "Steps",
      walk.id,
      walk.count.toLocaleString() +
        " steps · " +
        (walk.source === "phone" ? "Phone estimate" : "Manual entry"),
    );
  for (const entry of j.water ?? [])
    add(
      entry.date,
      "Water",
      entry.id,
      entry.ml.toLocaleString() + " mL of water",
    );
  for (const item of j.supplements ?? []) {
    for (const date of item.taken) add(date, "Supplements", item.id, item.name);
  }
  return map;
}
export function streak(h, done, today = dateKey()) {
  let current = 0,
    longest = 0,
    period = "",
    hits = 0,
    eligible = 0,
    target = 0;
  function closeWeek(open = false) {
    if (eligible && target) {
      if (hits >= target) current++;
      else if (!open) current = 0;
      longest = Math.max(longest, current);
    }
    hits = 0;
    eligible = 0;
    target = 0;
  }
  for (const d of dates(h.start, today)) {
    const wk = monday(d);
    if (period && wk !== period) closeWeek();
    period = wk;
    if (!habitDue(h, d)) continue;
    const s = habitSchedule(h, d);
    if (s.kind === "weekly") {
      eligible++;
      hits += Number(done.has(d));
      target = s.target;
      continue;
    }
    if (done.has(d)) current++;
    else if (d < today) current = 0;
    longest = Math.max(current, longest);
  }
  if (target) {
    if (hits >= target) {
      current++;
      longest = Math.max(longest, current);
    }
  }
  return { current, longest };
}
export function nutrients(foods, key) {
  let known = foods.filter(
    (f) => f[key] != null && f[key] !== "" && Number.isFinite(Number(f[key])) && f.quantity != null && f.quantity !== "" && Number.isFinite(Number(f.quantity)),
  );
  return {
    value: known.reduce((n, f) => n + Number(f.quantity) * Number(f[key]), 0),
    partial: known.length < foods.length,
    has: known.length > 0,
  };
}
export const newSet = () => ({
  reps: "",
  weight: "",
  minutes: "",
  kind: "Working",
});
export const newExercise = () => ({
  name: "",
  type: "Weighted",
  notes: "",
  sets: [newSet()],
});
export const newFood = () => ({
  name: "",
  quantity: "1",
  unit: "serving",
  kcal: "",
  protein: "",
  carbs: "",
  fat: "",
  source: "",
});
export function replace(items, item) {
  return items.some((x) => x.id === item.id)
    ? items.map((x) => (x.id === item.id ? item : x))
    : [...items, item];
}
export function scopeCategory(j, scope) {
  if (scope.startsWith("supplement:")) return "Supplements";
  if (scope.startsWith("task:")) return "Tasks";
  if (scope.startsWith("exercise:")) return "Gym";
  if (scope.startsWith("food:")) return "Food";
  return categories.includes(scope) ? scope : "Habits";
}
export function scopeName(j, scope) {
  if (scope.startsWith("supplement:"))
    return (
      j.supplements?.find((s) => s.id === scope.slice(11))?.name ?? "Supplement"
    );
  if (scope.startsWith("task:"))
    return j.tasks.find((t) => t.id === scope.slice(5))?.name ?? "Task";
  if (scope.startsWith("exercise:") || scope.startsWith("food:"))
    return scope.slice(scope.indexOf(":") + 1);
  return j.habits.find((h) => h.id === scope)?.name ?? scope;
}
export function scopeMatch(j, scope, key) {
  if (scope === "Master" || categories.includes(scope)) return true;
  if (scope.startsWith("supplement:")) return key === scope.slice(11);
  if (scope.startsWith("task:")) return key === scope.slice(5);
  if (scope.startsWith("exercise:"))
    return !!j.workouts
      .find((w) => w.id === key)
      ?.exercises.some((e) => e.name === scope.slice(9));
  if (scope.startsWith("food:"))
    return !!j.meals
      .find((m) => m.id === key)
      ?.foods.some((f) => f.name === scope.slice(5));
  return scope === key;
}
