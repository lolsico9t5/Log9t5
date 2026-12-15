"use client";
import { useMemo, useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Grid2X2 } from "lucide-react";
import {
  activity,
  asDate,
  dates,
  dateKey,
  shift,
  categories,
  habitDue,
  habitSchedule,
  label,
  scopeCategory,
  scopeName,
  scopeMatch,
} from "@/lib/journal";
export function Heatmap({
  j,
  day,
  mode,
  compact = false,
  openDay,
  changeFilters,
}) {
  const [year, setYear] = useState(Number(day.slice(0, 4))),
    [focus, setFocus] = useState(day),
    grid = useRef(null);
  const [view, setView] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width:760px)").matches
      ? "month"
      : "year",
  );
  const [month, setMonth] = useState(Number(day.slice(5, 7)) - 1);
  useEffect(() => {
    const m = window.matchMedia("(max-width:760px)");
    const resize = () => setView(m.matches ? "month" : "year");
    m.addEventListener("change", resize);
    return () => m.removeEventListener("change", resize);
  }, []);
  const [previousDay, setPreviousDay] = useState(day);
  if (day !== previousDay) {
    setPreviousDay(day);
    setYear(Number(day.slice(0, 4)));
    setMonth(Number(day.slice(5, 7)) - 1);
  }
  const monthStart = dateKey(new Date(year, month, 1, 12));
  const monthDays = dates(
    monthStart,
    dateKey(new Date(year, month + 1, 0, 12)),
  );
  function advance(n) {
    if (view === "year") {
      setYear((y) => y + n);
      return;
    }
    const d = new Date(year, month + n, 1, 12);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }
  const events = useMemo(() => activity(j), [j]),
    today = dateKey();
  const days = useMemo(() => dates(year + "-01-01", year + "-12-31"), [year]);
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => {
        const start = new Date(year, index, 1, 12);
        const end = new Date(year, index + 1, 0, 12);
        const offset = (start.getDay() + 6) % 7;
        return {
          name: start.toLocaleDateString(undefined, { month: "short" }),
          days: dates(dateKey(start), dateKey(end)),
          offset,
          columns: Math.ceil((offset + end.getDate()) / 7),
        };
      }),
    [year],
  );
  const habit = j.habits.find((h) => h.id === mode),
    master = mode === "Master";
  const chosen = master ? j.prefs.categories : [scopeCategory(j, mode)];
  function state(d) {
    const eventsDay = events.get(d);
    const n = chosen.filter((c) =>
      eventsDay?.[c]?.some((e) => scopeMatch(j, mode, e.id)),
    ).length;
    if (d > today) return { level: 0, status: "Future" };
    if (n)
      return {
        level: master ? n : 4,
        status: master
          ? n + " of " + chosen.length + " categories active"
          : "Recorded",
      };
    if (habit) {
      if (habit.pauses.some((p) => p.from <= d && (!p.until || d < p.until)))
        return { level: 0, status: "Paused" };
      if (!habitDue(habit, d)) return { level: 0, status: "Unscheduled" };
      if (habitSchedule(habit, d).kind === "weekly")
        return { level: 0, status: "Weekly target" };
      return { level: 0, status: d < today ? "Missed" : "Scheduled" };
    }
    return { level: 0, status: "No activity" };
  }
  const [inspected, setInspected] = useState(null);
  let activeDays = 0;
  let streak = 0;
  let longestStreak = 0;
  const visibleDates = view === "month" ? monthDays : days;
  for (const date of visibleDates) {
    if (state(date).level === 0) {
      streak = 0;
      continue;
    }
    activeDays++;
    streak++;
    longestStreak = Math.max(longestStreak, streak);
  }
  let currentStreak=0;
  let cursor=state(today).level ? today : shift(today,-1);
  while(state(cursor).level){currentStreak++;cursor=shift(cursor,-1);}
  function move(e, d) {
    const delta = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    if (e.key in delta) {
      e.preventDefault();
      grid.current
        ?.querySelector('[data-date="' + shift(d, delta[e.key]) + '"]')
        ?.focus();
    }
  }
  return (
    <section className="heatPanel">
      <div className="sectionHead">
        <div className="inlineTitle">
          <Grid2X2 size={18} />
          <h2>
            {master ? "Activity calendar" : scopeName(j, mode) + " heatmap"}
          </h2>
        </div>
        <div className="year">
          <button
            className="icon"
            aria-label={view === "year" ? "Previous year" : "Previous month"}
            onClick={() => advance(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <strong>
            {view === "year"
              ? year
              : asDate(monthStart).toLocaleDateString(undefined, {
                  month: "short",
                  year: "numeric",
                })}
          </strong>
          <button
            className="icon"
            aria-label={view === "year" ? "Next year" : "Next month"}
            onClick={() => advance(1)}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div className="calendarSummary">
        <span>
          <strong>{activeDays}</strong> active{" "}
          {activeDays === 1 ? "day" : "days"} in{" "}
          {view === "year"
            ? year
            : asDate(monthStart).toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
        </span>
        <span>Current streak <b>{currentStreak} days</b></span>
        <span className="calendarStreak">
          Longest streak{" "}
          <b>
            {longestStreak} {longestStreak === 1 ? "day" : "days"}
          </b>
        </span>
      </div>
      {master && <p className="muted">Each square counts the selected activity types recorded that day.</p>}
      {master && changeFilters && (
        <details className="calendarFilters">
          <summary>Activities · {chosen.length} selected</summary>
          <div className="filters">
            {categories.map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={chosen.includes(c)}
                  onChange={() =>
                    changeFilters(
                      chosen.includes(c)
                        ? chosen.filter((x) => x !== c)
                        : [...chosen, c],
                    )
                  }
                />
                {c}
              </label>
            ))}
          </div>
        </details>
      )}
      {!chosen.length ? (
        <p>Select at least one activity category.</p>
      ) : (
        <>
          <div className="mapTools">
            <div className="segmented" aria-label="Calendar layout">
              {["year", "month"].map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={v === view}
                  onClick={() => setView(v)}
                >
                  {v === "year" ? "Year" : "Month"}
                </button>
              ))}
            </div>
            <span>
              {view === "year"
                ? "Select a day to see entries"
                : "Daily entries"}
            </span>
          </div>
          {view === "month" ? (
            <div className="monthView">
              <div className="calendarDays">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
              <div className="calendarDays monthCells">
                {monthDays.map((d, i) => {
                  const s = state(d);
                  return (
                    <button
                      key={d}
                      data-month-date={d}
                      className={
                        "monthDay l" +
                        s.level +
                        (d === today ? " current" : "") +
                        (d > today ? " future" : "")
                      }
                      style={
                        i === 0
                          ? { gridColumn: ((asDate(d).getDay() + 6) % 7) + 1 }
                          : undefined
                      }
                      aria-label={label(d) + ", " + s.status}
                      title={s.status}
                      onClick={() => openDay(d, mode)}
                    >
                      {Number(d.slice(-2))}
                      <small>
                        {s.level
                          ? "●"
                          : s.status === "Missed"
                            ? "·"
                            : s.status === "Paused"
                              ? "–"
                              : ""}
                      </small>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="heatScroll">
              <div className="yearMonths" ref={grid}>
                {months.map((month) => (
                  <div
                    className="yearMonth"
                    key={month.name}
                    style={{ flexGrow: month.columns }}
                  >
                    <div
                      className="monthGrid"
                      style={{ "--columns": month.columns }}
                    >
                      {month.days.map((d, i) => {
                        const s = state(d);
                        return (
                          <button
                            type="button"
                            key={d}
                            className={
                              "cell l" +
                              s.level +
                              " " +
                              s.status.split(" ")[0].toLowerCase() +
                              (d === today ? " current" : "")
                            }
                            style={{
                              gridRow: ((month.offset + i) % 7) + 1,
                              gridColumn:
                                Math.floor((month.offset + i) / 7) + 1,
                            }}
                            aria-label={label(d) + ", " + s.status}
                            title={label(d) + ", " + s.status}
                            tabIndex={
                              d ===
                              (focus.startsWith(year + "-") ? focus : days[0])
                                ? 0
                                : -1
                            }
                            onPointerEnter={(e) => {
                              if (e.pointerType === "mouse") setInspected(d);
                            }}
                            onFocus={() => {
                              setFocus(d);
                              setInspected(d);
                            }}
                            data-date={d}
                            onKeyDown={(e) => move(e, d)}
                            onClick={() => openDay(d, mode)}
                          />
                        );
                      })}
                    </div>
                    <span className="monthCaption">{month.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="heatFoot">
            {inspected && visibleDates.includes(inspected) && (
              <span className="mapReadout">
                {label(inspected)}, {state(inspected).status}
              </span>
            )}
            <div className="legend">
              {master ? (
                <>
                  <span>Active categories</span>
                  {Array.from({ length: chosen.length + 1 }, (_, i) => (
                    <span key={i}>
                      <i className={"l" + i} />
                      {i}
                    </span>
                  ))}
                </>
              ) : (
                <>
                  <span>
                    <i className="l0" />
                    Empty
                  </span>
                  <span>
                    <i className="l4" />
                    Recorded
                  </span>
                </>
              )}
            </div>
          </div>
          {habit && (
            <small>
              Outlined means future, a dot means missed, a dash means paused,
              and an open cell means not scheduled. Select a date for its
              status.
            </small>
          )}
          {compact && (
            <span className="sr">Categories: {chosen.join(", ")}</span>
          )}
        </>
      )}
    </section>
  );
}
