import { getWellnessScore } from "@/lib/wellness";
import MoodHistory from "@/components/mood-history";
import { waterTotal, categories, label, monday } from "@/lib/journal";

import { Heatmap } from "@/components/activity-map";
import { Trends } from "@/components/trends";
import { Panel } from "../journal-controls";

export function ProgressScreen({
  j,
  day,
  openDay,
  summary,
  setSummary,
  events,
}) {
  const wellnessScore = getWellnessScore(j, day);
  return (
    <>
      <Heatmap j={j} day={day} openDay={openDay} />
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
