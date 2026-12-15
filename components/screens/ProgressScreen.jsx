import { getWellnessScore } from "@/lib/wellness";
import MoodHistory from "@/components/mood-history";
import { waterTotal, categories, label, monday } from "@/lib/journal";
import { Field } from "@/components/journal-fields";
import { Heatmap } from "@/components/activity-map";
import { Trends } from "@/components/trends";
import { Panel } from "../journal-controls";

export function ProgressScreen({
  map,
  setMap,
  j,
  sessions,
  day,
  openDay,
  save,
  summary,
  setSummary,
  events,
}) {
  const wellnessScore = getWellnessScore(j, day);
  return (
    <>
      <div className="toolbar">
        <Field title="Activity view">
          <select value={map} onChange={(e) => setMap(e.target.value)}>
            {["Master", ...categories].map((n) => (
              <option key={n} value={n}>
                {n === "Master" ? "All activities" : n}
              </option>
            ))}
            {j.habits.map((h) => (
              <option key={h.id} value={h.id}>
                Habit, {h.name}
              </option>
            ))}
            <optgroup label="Tasks">
              {j.tasks.map((t) => (
                <option key={t.id} value={"task:" + t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Exercises">
              {[
                ...new Set(
                  sessions
                    .filter((w) => w.status === "complete")
                    .flatMap((w) => w.exercises.map((e) => e.name)),
                ),
              ].map((n) => (
                <option key={n} value={"exercise:" + n}>
                  {n}
                </option>
              ))}
            </optgroup>
            <optgroup label="Supplements">
              {(j.supplements ?? []).map((item) => (
                <option key={item.id} value={"supplement:" + item.id}>
                  {item.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Foods">
              {[
                ...new Set(j.meals.flatMap((m) => m.foods.map((f) => f.name))),
              ].map((n) => (
                <option key={n} value={"food:" + n}>
                  {n}
                </option>
              ))}
            </optgroup>
          </select>
        </Field>
      </div>
      <Heatmap
        j={j}
        day={day}
        mode={map}
        openDay={openDay}
        changeFilters={(cats) =>
          save(
            { ...j, prefs: { ...j.prefs, categories: cats } },
            "Filters saved",
            false,
          )
        }
      />
      <Trends j={j} day={day} openDay={openDay} />
      <Panel title="Wellness Score">
        <div className="metrics">
          <span>
            Today&apos;s Score
            <b>{wellnessScore}/100</b>
          </span>
        </div>
      </Panel>
      <Panel title="Mood Summary">
        <p>
          Total Mood Entries:
          <b> {(j.moods ?? []).length}</b>
        </p>

        <p>
          Happy Days:
          <b> {(j.moods ?? []).filter((m) => m.mood === "Happy").length}</b>
        </p>

        <p>
          Stress Days:
          <b> {(j.moods ?? []).filter((m) => m.mood === "Stressed").length}</b>
        </p>
      </Panel>
      <MoodHistory moods={j.moods ?? []} />
      <Panel
        title="Activity summary"
        action={
          <select
            aria-label="Summary period"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          >
            <option>Week</option>
            <option>Month</option>
          </select>
        }
      >
        <p className="muted">
          {label(summary === "Week" ? monday(day) : day.slice(0, 8) + "01")}{" "}
          through {label(day)}
        </p>
        <div className="metrics">
          {categories.map((c) => {
            const start =
              summary === "Week" ? monday(day) : day.slice(0, 8) + "01";
            const total = [...events.entries()]
              .filter(([d]) => d >= start && d <= day)
              .reduce(
                (n, [d, v]) =>
                  n +
                  (c === "Food"
                    ? Number(v[c].length > 0)
                    : c === "Steps"
                      ? (j.walks ?? [])
                          .filter((w) => w.date === d)
                          .reduce((sum, w) => sum + w.count, 0)
                      : c === "Water"
                        ? waterTotal(j, d)
                        : v[c].length),
                0,
              );
            return (
              <span key={c}>
                {c === "Food"
                  ? "Days with meals"
                  : c === "Water"
                    ? "Water (mL)"
                    : c}
                <b>{total}</b>
              </span>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
