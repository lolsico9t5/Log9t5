import { Plus } from "lucide-react";
import {
  shift,
  monday,
  dates,
  habitSchedule,
  habitDue,
  streak,
  replace,
} from "@/lib/journal";
import { Heatmap } from "@/components/activity-map";
import { Quick } from "../journal-controls";

export function HabitsScreen({
  search,
  setDialog,
  j,
  matches,
  day,
  ticks,
  today,
  toggle,
  save,
  openDay,
}) {
  return (
    <>
      <div className="toolbar">
        {search("Search habits")}
        <Quick primary onClick={() => setDialog({ type: "habit" })}>
          <Plus size={16} />
          Add habit
        </Quick>
      </div>
      {!j.habits.length && (
        <p className="empty">
          Add a habit under Menu, Habits. Its yearly record appears here.
        </p>
      )}
      {j.habits
        .filter((h) => matches(h.name))
        .map((h) => {
          const s = habitSchedule(h, day),
            done = new Set(
              ticks.filter((c) => c.id === h.id).map((c) => c.date),
            ),
            counts = streak(h, done, today),
            paused = h.pauses.some((p) => !p.until),
            unit = s.kind === "weekly" ? "weeks" : "scheduled days";
          return (
            <section className="habitBlock" key={h.id}>
              <div className="sectionHead">
                <h2>{h.name}</h2>
                <button
                  className="textBtn"
                  onClick={() => setDialog({ type: "habit", item: h })}
                >
                  Edit habit
                </button>
              </div>
              <p>
                {h.archived
                  ? "Archived"
                  : paused
                    ? "Paused"
                    : s.kind === "weekly"
                      ? s.target + " days per week"
                      : s.kind === "weekdays"
                        ? s.days
                            .map(
                              (d) =>
                                [
                                  "Sun",
                                  "Mon",
                                  "Tue",
                                  "Wed",
                                  "Thu",
                                  "Fri",
                                  "Sat",
                                ][d],
                            )
                            .join(", ")
                        : "Every day"}
              </p>
              <div className="metrics">
                <span>
                  Current{" "}
                  <b>
                    {counts.current} {unit}
                  </b>
                </span>
                <span>
                  Longest{" "}
                  <b>
                    {counts.longest} {unit}
                  </b>
                </span>
                <span>
                  {s.kind === "weekly" ? "This week" : "Scheduled to date"}{" "}
                  <b>
                    {s.kind === "weekly"
                      ? [...done].filter(
                          (d) => d >= monday(day) && d <= shift(monday(day), 6),
                        ).length +
                        " / " +
                        s.target
                      : dates(h.start, day > today ? today : day).filter(
                          (d) => habitDue(h, d) && done.has(d),
                        ).length +
                        " / " +
                        dates(h.start, day > today ? today : day).filter((d) =>
                          habitDue(h, d),
                        ).length}
                  </b>
                </span>
              </div>
              <div className="toolbar">
                {habitDue(h, day) && day <= today && (
                  <button onClick={() => toggle("habits", h.id, day)}>
                    {done.has(day) ? "Undo completion" : "Mark complete"}
                  </button>
                )}
                {!h.archived && (
                  <button
                    onClick={() =>
                      save(
                        {
                          ...j,
                          habits: replace(j.habits, {
                            ...h,
                            pauses: paused
                              ? h.pauses.map((p) =>
                                  p.until ? p : { ...p, until: today },
                                )
                              : [...h.pauses, { from: today, until: null }],
                          }),
                        },
                        "Habit updated",
                        false,
                      )
                    }
                  >
                    {paused ? "Resume today" : "Pause today"}
                  </button>
                )}
                <button
                  onClick={() =>
                    save(
                      {
                        ...j,
                        habits: replace(j.habits, {
                          ...h,
                          archived: h.archived ? null : today,
                          pauses: h.archived
                            ? [...h.pauses, { from: h.archived, until: today }]
                            : h.pauses,
                        }),
                      },
                      "Habit updated",
                      false,
                    )
                  }
                >
                  {h.archived ? "Restore" : "Archive"}
                </button>
              </div>
              <Heatmap j={j} day={day} mode={h.id} openDay={openDay} />
            </section>
          );
        })}
    </>
  );
}
