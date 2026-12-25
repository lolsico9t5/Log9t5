"use client";
import MoodTracker from "@/components/mood-tracker";
import DailyReview from "@/components/screens/DailyReview";
import { TodayScreen } from "@/components/screens/TodayScreen";
import { HabitsScreen } from "@/components/screens/HabitsScreen";
import { MealsScreen } from "@/components/screens/MealsScreen";
import { ProgressScreen } from "@/components/screens/ProgressScreen";
import { SettingsScreen } from "@/components/screens/SettingsScreen";
import { Panel, Quick, Tick } from "@/components/journal-controls";
import { useState, useEffect, useMemo, useRef } from "react";

import {
  CircleUserRound, LayoutGrid, Smile, ListChecks, Repeat2, Dumbbell, Utensils, Droplets, Footprints, ChartNoAxesColumn, Settings, Ellipsis, Pill,
  Bell,
  Plus,
  CalendarDays,
  ChevronRight,
  Cloud,
  HardDrive,
  X,
} from "lucide-react";
import {
  id,
  newFood,
  dateKey,
  shift,
  label,
  monday,
  asDate,
  dates,
  scheduled,
  habitSchedule,
  habitDue,
  completions,
  activity,
  replace,
  nutrients,
  scopeCategory,
  scopeMatch,
  scopeName,
} from "@/lib/journal";
import { Modal, PlannerForm } from "@/components/journal-fields";
import { WorkoutEditor, workoutBlank } from "@/components/workout-editor";
import { MealEditor } from "@/components/meal-editor";

import { Wordmark, ThemeSwitch } from "@/components/identity";
import { AccountLink } from "@/components/account-link";
import { ProfileScreen } from "@/components/screens/ProfileScreen";

import { useWalking, Walking } from "@/components/walking";
import { useJournal } from "@/components/use-journal";
import { WaterLog, SupplementList } from "@/components/daily-care";
import {
  useWaterReminder,
  ReminderSettings,
} from "@/components/water-reminder";
import { JournalLoading } from "@/components/journal-loading";
import { Migration } from "@/components/migrate-journal";
const pages = [
  "Activities", "Mood", "Profile",
  "Today",
  "Checklist",
  "Habits",
  "Gym",
  "Food",
  "Progress",
  "Steps",
  "Water",
  "Settings",
];
const pageNames = {
  Profile: "Profile", Activities: "Activities", Mood: "Mood",
  Today: "Today",
  Checklist: "Tasks",
  Habits: "Habits",
  Gym: "Workouts",
  Food: "Meals",
  Progress: "Progress",
  Steps: "Steps",
  Water: "Water",
  Settings: "Settings",
};
const sectionIcons = {
  Profile: CircleUserRound, Activities: LayoutGrid, Mood: Smile,
  Today: CalendarDays, Checklist: ListChecks, Habits: Repeat2, Gym: Dumbbell,
  Food: Utensils, Water: Droplets, Steps: Footprints, Progress: ChartNoAxesColumn, Settings,
};
const phonePages = ["Today", "Gym", "Food", "Progress"];
function openJournalSection(section) {
  window.location.hash = section;
}

export default function JournalApp({user}) {
  const {j,mode,email,busy,error,commit,load,legacy} = useJournal(user);
  const [page, setPage] = useState("Today"),
    [day, setDay] = useState(""),
    [dialog, setDialog] = useState(null),
    [menu, setMenu] = useState(false),
    [filter, setFilter] = useState("Selected day"),
    [q, setQ] = useState(""),
    [summary, setSummary] = useState("Week"),
    [msg, setMsg] = useState("");
  const menuPanel = useRef(null);
  const menuTrigger = useRef(null);
  const tracker = useWalking(user.userId);
  const reminder = useWaterReminder(mode === "account" && !legacy,user.userId);
  const [gymSupplements, setGymSupplements] = useState(false);
  const today = dateKey();
  useEffect(() => {
    // Use the browser’s local date and address after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDay(dateKey());
    function location() {
      const n = decodeURIComponent(window.location.hash.slice(1));
      if (!n || n === "Today") setDay(dateKey());
      setGymSupplements(n === "Gym/Supplements");
      window.scrollTo(0, 0);
      setDialog(null);
      setPage(
        n === "Gym/Supplements" ? "Gym" : pages.includes(n) ? n : "Today",
      );
      setQ("");
      setMenu(false);
    }
    location();
    window.addEventListener("hashchange", location);
    return () => window.removeEventListener("hashchange", location);
  }, []);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => setMsg(""), 2600);
      return () => clearTimeout(t);
    }
  }, [msg]);
  function openSupplements() {
    openJournalSection("Gym/Supplements");
    setGymSupplements(true);
    setPage("Gym");
    setDialog(null);
    setMenu(false);
  }
  function nav(p) {
    openJournalSection(p);
    setPage(p);
    setMenu(false);
    setQ("");
    setDialog(null);
    window.scrollTo(0, 0);
  }
  const events = useMemo(() => activity(j), [j]),
    checks = useMemo(() => completions(j, "tasks"), [j]),
    ticks = useMemo(() => completions(j, "habits"), [j]);
  useEffect(() => {
    document.documentElement.classList.toggle("largeText", !!j.prefs.largeText);
  }, [j.prefs.largeText]);
  useEffect(() => {
    if (!menu) return;
    const trigger = menuTrigger.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const mobile = window.matchMedia("(max-width:760px)");
    const closeOnDesktop = () => {
      if (!mobile.matches) setMenu(false);
    };
    menuPanel.current?.querySelector(".drawerClose")?.focus();
    function handleKey(e) {
      if (e.key === "Escape") {
        setMenu(false);
        return;
      }
      if (e.key !== "Tab") return;
      const controls = menuPanel.current?.querySelectorAll(
        "a[href],button:not([disabled])",
      );
      if (!controls?.length) return;
      const first = controls[0],
        last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    mobile.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      mobile.removeEventListener("change", closeOnDesktop);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [menu]);
  if (!day || mode === "loading") return <JournalLoading />;
  if (legacy) return <main className="entryPage"><Migration value={legacy} onAccept={commit} error={error} email={email} /></main>;
  if (mode === "account" && !j.prefs.displayName?.trim()) return <main className="entryPage">
    <div className="entryBrand"><Wordmark /></div>
    <form className="entrySheet" onSubmit={async event => {
      event.preventDefault();
      const displayName = new FormData(event.currentTarget).get("displayName").trim();
      if (displayName) await commit({...j, prefs: {...j.prefs, displayName}});
    }}>
      <h1>What should we call you?</h1>
      <label className="field">Display name<input name="displayName" autoComplete="nickname" required maxLength={80} pattern={".*\\S.*"} defaultValue={user.fullName || ""}/></label>
      <button className="primary" disabled={busy}>Continue to my day</button>
      {error && <p role="alert">{error}</p>}
    </form>
  </main>;
  const dayEvents = events.get(day),
    tasks = j.tasks.filter((t) => scheduled(t.schedule, t.date, day)),
    habits = j.habits.filter((h) => habitDue(h, day)),
    sessions = [...j.workouts].sort((a, b) => b.date.localeCompare(a.date)),
    work = sessions.filter((w) => w.date === day),
    meals = j.meals.filter((m) => m.date === day);
  const doneTask = (key, d) =>
      checks.some((c) => c.id === key && c.occurrence === d),
    doneHabit = (key, d) => ticks.some((c) => c.id === key && c.date === d);
  const agendaTasks = tasks.map(task => ({ task, occurrence: day }));
  for (const check of checks) {
    if (check.date !== day || check.occurrence === day) continue;
    const task = j.tasks.find(item => item.id === check.id);
    if (task) agendaTasks.push({ task, occurrence: check.occurrence });
  }
  agendaTasks.sort((a, b) => {
    const byCompletion = Number(doneTask(a.task.id, a.occurrence)) - Number(doneTask(b.task.id, b.occurrence));
    return byCompletion || (a.task.time || "24:00").localeCompare(b.task.time || "24:00");
  });
  const completedTasks = agendaTasks.filter(({ task, occurrence }) => doneTask(task.id, occurrence)).length;
  async function save(next, message, close = true) {
    if (await commit(next)) {
      if (close) setDialog(null);
      setMsg(message);
    }
  }
  function saveMood(mood) {
    const moods = j.moods ?? [];
    void save(
      {
        ...j,
        moods: [
          ...moods.filter((m) => m.date !== day),
          {
            id: id(),
            date: day,
            mood,
          },
        ],
      },
      "Mood saved",
      false,
    );
  }
  async function logGlass(date) {
    if (date > dateKey()) return false;
    const now = new Date();
    const ok = await commit({
      ...j,
      water: [
        ...(j.water ?? []),
        { id: id(), date, ml: 250, time: now.toTimeString().slice(0, 5) },
      ],
    });
    if (ok) {
      setMsg("250 mL of water logged");
      if (date === dateKey() && reminder.alarm.due) reminder.dismiss();
    }
    return ok;
  }
  function toggle(kind, key, d) {
    if (d > today) return;
    const linked = j.workouts.find(
      (w) =>
        w.status === "complete" &&
        w.date === d &&
        (kind === "tasks" ? w.task : w.habit) === key,
    );
    if (linked) {
      setDialog({ type: "workout", item: linked });
      setMsg("Edit the linked session to change its completion.");
      return;
    }
    const bucket = kind === "tasks" ? "checks" : "ticks",
      exists = j[bucket].some((c) => c.id === key && c.occurrence === d);
    const list = exists
      ? j[bucket].filter((c) => c.id !== key || c.occurrence !== d)
      : [
          ...j[bucket],
          {
            id: key,
            occurrence: d,
            date:
              kind === "tasks" && filter === "Overdue" && page === "Checklist"
                ? today
                : d,
            at: new Date().toISOString(),
          },
        ];
    void save(
      { ...j, [bucket]: list },
      exists ? "Completion undone" : "Marked complete",
      false,
    );
  }
  function startWorkout() {
    setDialog({ type: "workout", item: workoutBlank(day, j.prefs.unit) });
  }
  function addMeal(photo = false) {
    setDialog({
      type: "meal",
      photo,
      item: {
        id: id(),
        date: day > today ? today : day,
        time: "",
        type: "Breakfast",
        notes: "",
        foods: [newFood()],
      },
    });
  }
  function openDay(date, scope) {
    setDialog({ type: "day", date, scope });
  }
  function editEvent(c, key, date) {
    if (c === "Water" || c === "Supplements") {
      setDay(date);
      if (c === "Water") nav("Water");
      else openSupplements();
      return;
    }
    if (c === "Steps") {
      const w = j.walks?.find((w) => w.id === key);
      if (w) setDay(w.date);
      nav("Steps");
      return;
    }
    if (c === "Gym") {
      const w = j.workouts.find((x) => x.id === key);
      if (w) setDialog({ type: "workout", item: w });
    } else if (c === "Food") {
      const m = j.meals.find((x) => x.id === key);
      if (m) setDialog({ type: "meal", item: m });
    } else if (c === "Tasks")
      setDialog({ type: "task", item: j.tasks.find((x) => x.id === key) });
    else setDialog({ type: "habit", item: j.habits.find((x) => x.id === key) });
  }
  function taskRow(t, d) {
    const done = doneTask(t.id, d);
    return (
      <div className="listItem" key={t.id + d}>
        <label className="taskTick">
          <input
            type="checkbox"
            aria-label={"Complete " + t.name}
            disabled={d > today || busy}
            checked={done}
            onChange={() => toggle("tasks", t.id, d)}
          />
        </label>
        <div className="grow">
          <button
            className={"entryName " + (done ? "done" : "")}
            onClick={() => setDialog({ type: "task", item: t })}
          >
            {t.name}
          </button>
          <small>
            {[
              t.category,
              t.priority !== "Normal" ? t.priority + " priority" : "",
              d !== day ? label(d) : "",
              t.time,
              done
                ? "Completed " +
                  label(
                    checks.find((c) => c.id === t.id && c.occurrence === d)
                      .date,
                  )
                : "",
            ]
              .filter(Boolean)
              .join(", ")}
          </small>
          {t.subtasks.map((s, i) => {
            const key = [t.id, d, i, s].join("/");
            return (
              <label className="subtask" key={key}>
                <input
                  type="checkbox"
                  disabled={d > today}
                  checked={j.steps.includes(key)}
                  onChange={() =>
                    save(
                      {
                        ...j,
                        steps: j.steps.includes(key)
                          ? j.steps.filter((x) => x !== key)
                          : [...j.steps, key],
                      },
                      "Subtask updated",
                      false,
                    )
                  }
                />
                {s}
              </label>
            );
          })}
        </div>
      </div>
    );
  }
  function habitRow(h, d) {
    const done = doneHabit(h.id, d);
    return (
      <div className="listItem" key={h.id}>
        <label className="taskTick">
          <input
            aria-label={"Complete " + h.name}
            type="checkbox"
            checked={done}
            disabled={d > today}
            onChange={() => toggle("habits", h.id, d)}
          />
        </label>
        <button
          className={"entryName " + (done ? "done" : "")}
          onClick={() => setDialog({ type: "habit", item: h })}
        >
          {h.name}
        </button>
        <small className="end">Habit</small>
      </div>
    );
  }
  function foodTotal(list, key = "kcal") {
    const n = nutrients(
      list.flatMap((x) => x.foods),
      key,
    );
    return n.has
      ? "≈ " +
          Math.round(n.value * 10) / 10 +
          (key === "kcal" ? " kcal" : " g") +
          (n.partial ? " (partial)" : "")
      : "Unknown";
  }
  function mealRow(m) {
    return (
      <button
        className="record"
        key={m.id}
        onClick={() => setDialog({ type: "meal", item: m })}
      >
        <div>
          <strong>{m.type}</strong>
          <small>{m.foods.map((f) => f.name).join(", ")}</small>
        </div>
        <span>
          {j.prefs.calories ? foodTotal([m]) : m.time}
          <ChevronRight size={15} />
        </span>
      </button>
    );
  }
  function sessionRow(w) {
    const setCount = w.exercises.reduce(
      (count, exercise) => count + exercise.sets.length,
      0,
    );
    return (
      <div className="session" key={w.id}>
        <button
          className="record workoutRecord"
          onClick={() => setDialog({ type: "workout", item: w })}
        >
          <span className="workoutName">
            <strong>{w.name}</strong>
            <small>
              <time dateTime={w.date}>{label(w.date)}</time> ·{" "}
              {w.status === "complete"
                ? "Finished"
                : w.status === "planned"
                  ? "Planned"
                  : "Draft"}
            </small>
          </span>
          <span className="editRecord">Edit</span>
        </button>
        {page === "Gym" && w.exercises.length > 0 && (
          <details className="recordSets">
            <summary>
              {w.exercises.length}{" "}
              {w.exercises.length === 1 ? "exercise" : "exercises"}, {setCount}{" "}
              {setCount === 1 ? "set" : "sets"}
            </summary>
            {w.exercises.map((exercise, i) => (
              <table key={i}>
                <caption>{exercise.name || "Unnamed exercise"}</caption>
                <thead>
                  <tr>
                    <th scope="col">Set</th>
                    {exercise.type === "Weighted" && (
                      <th scope="col">Weight</th>
                    )}
                    <th scope="col">
                      {exercise.type === "Timed" ? "Minutes" : "Reps"}
                    </th>
                    <th scope="col">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {exercise.sets.map((set, index) => (
                    <tr key={index}>
                      <th scope="row">{index + 1}</th>
                      {exercise.type === "Weighted" && (
                        <td>
                          {set.weight === "" ? "—" : set.weight + " " + w.unit}
                        </td>
                      )}
                      <td>
                        {(exercise.type === "Timed" ? set.minutes : set.reps) ||
                          "—"}
                      </td>
                      <td>{set.kind}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </details>
        )}
        {page === "Gym" && (
          <button
            className="textBtn"
            onClick={() =>
              setDialog({
                type: "workout",
                item: {
                  ...structuredClone(w),
                  id: id(),
                  date: day,
                  status: "draft",
                  task: "",
                  habit: "",
                },
              })
            }
          >
            Repeat workout
          </button>
        )}
      </div>
    );
  }
  const dateInput = (
    <label className="dateInput">
      <CalendarDays size={15} />
      <input
        aria-label="Selected date"
        type="date"
        value={day}
        onChange={(e) => {
          if (e.target.value) setDay(e.target.value);
        }}
      />
    </label>
  );
  const matches = (s) => s.toLowerCase().includes(q.toLowerCase());
  const search = (title) => (
    <input
      className="search"
      aria-label={title}
      type="search"
      placeholder={title}
      value={q}
      onChange={(e) => setQ(e.target.value)}
    />
  );
  function navItem(p) {
    const Icon = sectionIcons[p];
    return (
      <a
        key={p}
        href={"#" + p}
        className={"navItem " + (p === page ? "active" : "")}
        aria-current={p === page ? "page" : undefined}
        onClick={() => setMenu(false)}
      >
        <Icon size={17} aria-hidden="true" />
        {pageNames[p]}
      </a>
    );
  }
  const taskList = () => {
    const rows = [];
    for (const t of j.tasks.filter((t) => matches(t.name))) {
      let ds;
      if (filter === "Completed")
        ds = checks.filter((c) => c.id === t.id).map((c) => c.occurrence);
      else if (filter === "Upcoming") {
        const from = shift(today, 1);
        ds =
          t.schedule.kind === "once"
            ? t.date >= from
              ? [t.date]
              : []
            : dates(
                t.date > from ? t.date : from,
                shift(
                  t.date > from ? t.date : from,
                  Math.max(31, t.schedule.target),
                ),
              )
                .filter((d) => scheduled(t.schedule, t.date, d))
                .slice(0, 1);
      } else if (filter === "Overdue")
        ds = dates(t.date, shift(today, -1)).filter(
          (d) => scheduled(t.schedule, t.date, d) && !doneTask(t.id, d),
        );
      else ds = scheduled(t.schedule, t.date, day) ? [day] : [];
      ds.forEach((d) => rows.push({ t, d }));
    }
    return rows
      .sort((a, b) =>
        filter === "Completed"
          ? b.d.localeCompare(a.d)
          : a.d.localeCompare(b.d),
      )
      .map((r) => taskRow(r.t, r.d));
  };
  function taskDirectory() {
    const rows = taskList();
    const habitRows = filter === "Selected day"
      ? habits.filter((habit) => matches(habit.name)).map((habit) => habitRow(habit, day))
      : [];
    return (
      <Panel title="Checklist items" action={
        <button className="textBtn" onClick={() => setDialog({ type: "task" })}>
          <Plus size={15} /> Add task
        </button>
      }>
        {rows.length || habitRows.length
          ? <div>{rows}{habitRows}</div>
          : <p className="emptyLine">No tasks match this view.</p>}
      </Panel>
    );
  }
  const dateBand = (
    <div className="weekBand">
      {dates(monday(day), shift(monday(day), 6)).map((d) => (
        <button
          key={d}
          aria-pressed={day === d}
          className={day === d ? "selected" : ""}
          onClick={() => setDay(d)}
        >
          <span>
            {asDate(d).toLocaleDateString(undefined, { weekday: "short" })}
          </span>
          <b>{asDate(d).getDate()}</b>
          {d === today && <i aria-label="Today" />}
        </button>
      ))}
    </div>
  );
  return (
    <div className="shell">
      <a
        className="skip"
        href="#journal-main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("journal-main")?.focus();
        }}
      >
        Skip to journal
      </a>
      <aside
        ref={menuPanel}
        id="journal-navigation"
        role={menu ? "dialog" : undefined}
        aria-modal={menu || undefined}
        aria-label="All sections"
        className={menu ? "shown" : ""}
      >
        <div className="drawerBrand">
          <Wordmark />
          <button
            className="drawerClose icon"
            aria-label="Close navigation"
            onClick={() => setMenu(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="sidebarNav" aria-label="Sections">
          <small>My day</small>
          {["Today", "Activities", "Checklist", "Habits"].map(navItem)}
          <small>My logs</small>
          {["Gym", "Food", "Water", "Steps", "Mood"].map(navItem)}
          <button className="navItem" onClick={openSupplements}><Pill size={17} aria-hidden="true" />Supplements</button>
          <small>History</small>
          {navItem("Progress")}
        </nav>
        <div className="sideFoot">
          {navItem("Profile")}
          {navItem("Settings")}
          <div className="storage">
            {mode === "account" ? <Cloud size={15} /> : <HardDrive size={15} />}{" "}
            {mode === "account"
              ? "Private journal"
              : mode === "local"
                ? "On this device"
                : "Journal storage"}
          </div>
        </div>
      </aside>
      {menu && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="main" inert={menu}>
        <header className="topbar">
          <div className="crumb">
            <span className="phoneBrand">
              <Wordmark />
            </span>
            <span className="crumbPrefix">My journal</span>
          </div>
          <div className="topActions">
            <span role="status" className="syncStatus">{busy ? "Saving…" : error ? "Check save status" : ""}</span>
            <AccountLink email={email} picture={j.prefs.profilePhoto} name={j.prefs.displayName || user.fullName} method={user.method} />
            <ThemeSwitch />
            {page !== "Today" && <button
              className="primary"
              aria-label="Add entry"
              onClick={() => setDialog({ type: "quick" })}
            >
              <Plus size={16} />
              <span className="quickAddText">Add entry</span>
            </button>}
          </div>
        </header>
        <main id="journal-main" tabIndex={-1}>
          <div className="pageHead">
            <div>
              {!["Settings", "Progress","Profile"].includes(page) && (
                <div className="dateLine">
                  {asDate(day).toLocaleDateString(undefined, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              )}
              <h1>
                {page === "Today" && day !== today
                  ? "Day log"
                  : pageNames[page]}
              </h1>
            </div>
            {!["Settings", "Progress","Profile"].includes(page) && (
              <div className="dateControls">
                {day !== today && (
                  <button onClick={() => setDay(today)}>Back to today</button>
                )}
                {dateInput}
              </div>
            )}
          </div>
          {error && (
            <div className="notice" role="alert">
              {error} <button onClick={load}>Reload records</button>
            </div>
          )}
          {mode === "loading" ? (
            <JournalLoading small />
          ) : mode === "error" ? null : (
            <div inert={busy}>
              {page === "Today" && (
                <TodayScreen
                  dateBand={dateBand}
                  completedHabits={habits.filter(h=>doneHabit(h.id,day)).length}
                  addTask={()=>setDialog({type:"task"})} addMeal={()=>addMeal()} addWater={()=>logGlass(day)}
                  dismissWelcome={()=>commit({...j,prefs:{...j.prefs,onboardingDone:true}})}

                  taskRows={agendaTasks.map(({ task, occurrence }) => taskRow(task, occurrence))}
                  habitRows={habits.map((habit) => habitRow(habit, day))}
                  completedTasks={completedTasks}
                  add={() => setDialog({ type: "quick" })}
                  j={j} day={day} today={today} nav={nav} openSupplements={openSupplements}
                  work={work} sessionRow={sessionRow} meals={meals} mealRow={mealRow}
                />
              )}
              {page === "Activities" && (
                <nav className="activityDirectory" aria-label="Activity sections">
                  {["Checklist", "Habits", "Gym", "Food", "Water", "Steps", "Gym/Supplements", "Mood"].map(route => {
                    const supplement = route === "Gym/Supplements";
                    const Icon = supplement ? Pill : sectionIcons[route];
                    return <a key={route} href={"#" + route}><Icon size={19} /><strong>{supplement ? "Supplements" : pageNames[route]}</strong><ChevronRight size={16} /></a>;
                  })}
                </nav>
              )}
              {page === "Mood" && <>
                <MoodTracker mood={j.moods?.find(entry => entry.date === day)?.mood} saveMood={saveMood} />
                <DailyReview j={j} day={day} />
              </>}
              {page === "Checklist" && (
                <>
                  <div className="toolbar">
                    {search("Search tasks")}
                    <select
                      aria-label="Checklist filter"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      {["Selected day", "Upcoming", "Overdue", "Completed"].map(
                        (n) => (
                          <option key={n}>{n}</option>
                        ),
                      )}
                    </select>
                  </div>
                  {taskDirectory()}
                </>
              )}
              {page === "Habits" && (
                <HabitsScreen
                  search={search}
                  setDialog={setDialog}
                  j={j}
                  matches={matches}
                  day={day}
                  ticks={ticks}
                  today={today}
                  toggle={toggle}
                  save={save}
                  openDay={openDay}
                />
              )}
              {page === "Gym" && (
                <nav className="diaryTabs" aria-label="Workout sections">
                  <a
                    href="#Gym"
                    aria-current={!gymSupplements ? "page" : undefined}
                  >
                    Training log
                  </a>
                  <a
                    href="#Gym/Supplements"
                    aria-current={gymSupplements ? "page" : undefined}
                  >
                    Supplements
                  </a>
                </nav>
              )}
              {page === "Gym" && gymSupplements && (
                <>
                  <SupplementList j={j} day={day} save={commit} />
                </>
              )}
              {page === "Gym" && !gymSupplements && (
                <>
                  <div className="toolbar trainingTools">
                    {search("Search workouts or exercises")}
                    <Quick primary onClick={startWorkout}>
                      <Plus size={16} />
                      Start workout
                    </Quick>
                  </div>
                  <Panel title="Workout history">
                    {sessions
                      .filter(
                        (w) =>
                          matches(w.name) ||
                          w.exercises.some((e) => matches(e.name)),
                      )
                      .map(sessionRow)}
                    {!sessions.some(
                      (w) =>
                        matches(w.name) ||
                        w.exercises.some((e) => matches(e.name)),
                    ) && (
                      <p className="emptyLine">
                        {q.trim()
                          ? "No workouts match your search."
                          : "Your workouts will appear here after you log your first session."}
                      </p>
                    )}
                  </Panel>
                  {q.trim() && (
                    <Panel title="Exercise history">
                      {[
                        ...new Set(
                          sessions
                            .filter((w) => w.status === "complete")
                            .flatMap((w) =>
                              w.exercises
                                .filter(
                                  (e) =>
                                    e.type === "Weighted" && matches(e.name),
                                )
                                .map((e) => e.name),
                            ),
                        ),
                      ].map((name) => {
                        const record = sessions
                          .filter((w) => w.status === "complete")
                          .flatMap((w) =>
                            w.exercises
                              .filter(
                                (e) => e.name === name && e.type === "Weighted",
                              )
                              .flatMap((e) =>
                                e.sets
                                  .filter((s) => s.kind === "Working")
                                  .map((s) => ({
                                    w,
                                    s,
                                    kg:
                                      Number(s.weight) *
                                      (w.unit === "lb" ? 0.45359237 : 1),
                                  })),
                              ),
                          )
                          .sort((a, b) => b.kg - a.kg)[0];
                        return (
                          record && (
                            <p key={name} className="previous">
                              {name}, Heaviest working set {record.s.weight}{" "}
                              {record.w.unit} × {record.s.reps} reps ·{" "}
                              {label(record.w.date)}
                            </p>
                          )
                        );
                      })}
                      {sessions
                        .filter((w) => w.status === "complete")
                        .flatMap((w) =>
                          w.exercises
                            .filter((e) => matches(e.name))
                            .map((e, i) => (
                              <div className="historyRow" key={w.id + i}>
                                <strong>
                                  {e.name}, {label(w.date)}
                                </strong>
                                <small>
                                  {e.sets
                                    .map((s) =>
                                      e.type === "Timed"
                                        ? s.minutes + " min"
                                        : (e.type === "Weighted"
                                            ? s.weight + " " + w.unit + " × "
                                            : "") +
                                          s.reps +
                                          " reps",
                                    )
                                    .join(" / ")}
                                </small>
                                {e.type === "Weighted" &&
                                  e.sets.some((s) => s.kind === "Working") && (
                                    <small>
                                      Session best ·{" "}
                                      {Math.max(
                                        ...e.sets
                                          .filter((s) => s.kind === "Working")
                                          .map((s) => Number(s.weight)),
                                      )}{" "}
                                      {w.unit}
                                    </small>
                                  )}
                              </div>
                            )),
                        )}
                    </Panel>
                  )}
                </>
              )}
              {page === "Food" && (
                <MealsScreen
                  addMeal={addMeal}
                  meals={meals}
                  mealRow={mealRow}
                  j={j}
                  foodTotal={foodTotal}
                  search={search}
                  matches={matches}
                  setDialog={setDialog}
                  day={day}
                  openDay={openDay}
                />
              )}
              {page === "Water" && (
                <>
                  <div className="careColumns">
                    <WaterLog j={j} day={day} save={commit} />
                    <ReminderSettings reminder={reminder} />
                  </div>
                </>
              )}
              {page === "Steps" && (
                <>
                  <Walking j={j} day={day} tracker={tracker} commit={commit} />
                </>
              )}
              {page === "Progress" && (
                <ProgressScreen
                  j={j}
                  sessions={sessions}
                  day={day}
                  openDay={openDay}
                  save={save}

                  summary={summary}
                  setSummary={setSummary}
                  events={events}
                />
              )}
              {page === "Profile" && <ProfileScreen user={user} j={j} commit={commit} events={events} today={today} />}
              {page === "Settings" && (
                <SettingsScreen method={user.method}
                  j={j}
                  save={save}
                  mode={mode}
                  email={email}
                  reminder={reminder}
                  today={today}
                  commit={commit}
                  setMsg={setMsg}
                />
              )}
            </div>
          )}
        </main>
      </div>
      <nav className="bottomNav" aria-label="Quick navigation" inert={menu}>
        {phonePages.map(navItem)}
        <button
          ref={menuTrigger}
          type="button"
          className={
            "navItem moreNav " + (!phonePages.includes(page) ? "active" : "")
          }
          aria-controls="journal-navigation"
          aria-expanded={menu}
          aria-haspopup="dialog"
          onClick={() => setMenu(true)}
        >
          <Ellipsis size={17} aria-hidden="true" />
          More
        </button>
      </nav>
      {reminder.alarm.enabled && reminder.alarm.due && (
        <section
          className="waterNudge"
          role="region"
          aria-label="Water reminder"
        >
          <div role="status">
            <Bell size={18} />
            <strong>Time for a water break</strong>
          </div>
          <div className="logButtons">
            <button
              className="primary"
              disabled={busy}
              onClick={() => logGlass(dateKey())}
            >
              Log 250 mL
            </button>
            <button onClick={reminder.dismiss}>Dismiss</button>
          </div>
        </section>
      )}
      {msg && (
        <div className="toast" role="status">
          <Tick />
          {msg}
        </div>
      )}
      {dialog && (
        <Modal
          title={
            dialog.type === "quick"
              ? "Add an entry"
              : dialog.type === "day"
                ? label(dialog.date, true)
                : dialog.type === "meal"
                  ? "Log meal"
                  : dialog.type === "workout"
                    ? "Workout session"
                    : (dialog.item ? "Edit " : "Add ") + dialog.type
          }
          onClose={() => setDialog(null)}
        >
          {error && (
            <div role="alert" className="notice">
              {error} <button onClick={load}>Reload records</button>
            </div>
          )}
          <div inert={busy}>
            {dialog.type === "quick" && (
              <div className="quickMenu">
                {[
                  ["Add a task", () => setDialog({ type: "task" })],
                  ["Add a habit", () => setDialog({ type: "habit" })],
                  ["Log a workout", startWorkout],
                  ["Log a meal", () => addMeal()],
                  ["Log water", () => nav("Water")],
                  ["Log steps", () => nav("Steps")],
                  ["Log mood", () => nav("Mood")],
                  ["Check supplements", openSupplements],
                ].map(([name, action]) => (
                  <button key={name} onClick={action}>
                    {name}
                  </button>
                ))}
              </div>
            )}
            {(dialog.type === "task" || dialog.type === "habit") && (
              <PlannerForm
                kind={dialog.type}
                record={dialog.item}
                day={dialog.type === "habit" && dialog.item ? today : day}
                save={(v) =>
                  dialog.type === "task"
                    ? save({ ...j, tasks: replace(j.tasks, v) }, "Task saved")
                    : save(
                        { ...j, habits: replace(j.habits, v) },
                        "Habit saved",
                      )
                }
                remove={
                  dialog.item
                    ? () => {
                        const key = dialog.item.id;
                        return dialog.type === "task"
                          ? save(
                              {
                                ...j,
                                tasks: j.tasks.filter((t) => t.id !== key),
                                checks: j.checks.filter((t) => t.id !== key),
                                steps: j.steps.filter(
                                  (s) => !s.startsWith(key + "/"),
                                ),
                                workouts: j.workouts.map((w) =>
                                  w.task === key ? { ...w, task: "" } : w,
                                ),
                              },
                              "Task deleted",
                            )
                          : save(
                              {
                                ...j,
                                habits: j.habits.filter((t) => t.id !== key),
                                ticks: j.ticks.filter((t) => t.id !== key),
                                workouts: j.workouts.map((w) =>
                                  w.habit === key ? { ...w, habit: "" } : w,
                                ),
                              },
                              "Habit deleted",
                            );
                      }
                    : undefined
                }
              />
            )}
            {dialog.type === "workout" && (
              <WorkoutEditor
                j={j}
                initial={dialog.item}
                save={(w, r) =>
                  save(
                    {
                      ...j,
                      workouts: replace(j.workouts, w),
                      routines: r
                        ? replace(j.routines, {
                            ...structuredClone(w),
                            task: "",
                            habit: "",
                          })
                        : j.routines,
                    },
                    w.status === "complete"
                      ? "Workout completed"
                      : "Session saved",
                  )
                }
                remove={
                  j.workouts.some((w) => w.id === dialog.item.id)
                    ? () =>
                        save(
                          {
                            ...j,
                            workouts: j.workouts.filter(
                              (w) => w.id !== dialog.item.id,
                            ),
                          },
                          "Session deleted",
                        )
                    : undefined
                }
              />
            )}
            {dialog.type === "meal" && (
              <MealEditor
                j={j}
                initial={dialog.item}
                photo={!!dialog.photo}
                save={(m, r, favorites) =>
                  save(
                    {
                      ...j,
                      prefs: {...j.prefs, favorites},
                      meals: replace(j.meals, m),
                      savedMeals: r
                        ? replace(j.savedMeals, structuredClone(m))
                        : j.savedMeals,
                    },
                    "Meal saved",
                  )
                }
                remove={
                  j.meals.some((m) => m.id === dialog.item.id)
                    ? () =>
                        save(
                          {
                            ...j,
                            meals: j.meals.filter(
                              (m) => m.id !== dialog.item.id,
                            ),
                          },
                          "Meal deleted",
                        )
                    : undefined
                }
              />
            )}
            {dialog.type === "day" && (
              <div className="dayDetail">
                {(dialog.scope === "Master"
                  ? j.prefs.categories
                  : [scopeCategory(j, dialog.scope)]
                ).map((c) => {
                  const items =
                    events
                      .get(dialog.date)
                      ?.[c].filter((e) => scopeMatch(j, dialog.scope, e.id)) ??
                    [];
                  const h = j.habits.find((h) => h.id === dialog.scope);
                  const status = h
                    ? dialog.date > today
                      ? "Future"
                      : h.pauses.some(
                            (p) =>
                              p.from <= dialog.date &&
                              (!p.until || dialog.date < p.until),
                          )
                        ? "Paused"
                        : !habitDue(h, dialog.date)
                          ? "Unscheduled"
                          : habitSchedule(h, dialog.date).kind === "weekly"
                            ? "Weekly target"
                            : dialog.date === today
                              ? "Scheduled"
                              : "Missed"
                    : "";
                  return (
                    <section key={c}>
                      <h3>
                        {dialog.scope === "Master"
                          ? c
                          : scopeName(j, dialog.scope)}
                      </h3>
                      {items.length ? (
                        items.map((e, k) => (
                          <button
                            key={e.id + k}
                            className="record"
                            onClick={() => editEvent(c, e.id, dialog.date)}
                          >
                            {e.name}
                            <ChevronRight size={15} />
                          </button>
                        ))
                      ) : (
                        <small>{status || "No activity recorded."}</small>
                      )}
                    </section>
                  );
                })}
                <button
                  onClick={() => {
                    setDay(dialog.date);
                    nav("Today");
                  }}
                >
                  Open this day
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
