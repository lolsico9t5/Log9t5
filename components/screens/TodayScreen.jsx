import { Plus, ChevronRight } from "lucide-react";
import { supplementOn, waterTotal } from "@/lib/journal";

function Section({ title, open, children }) {
  return (
    <section className="overviewSection">
      <h3>
        <button onClick={open}>
          {title}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </h3>
      {children}
    </section>
  );
}

export function TodayScreen({
  day,
  today,
  j,
  taskRows,
  habitRows,
  completedTasks,
  completedHabits,
  addTask,
  addMeal,
  addWater,
  dismissWelcome,
  work,
  meals,
  mealRow,
  sessionRow,
  add,
  nav,
  openSupplements,
  dateBand,
}) {
  const walks = (j.walks ?? []).filter((walk) => walk.date === day);
  const drinks = (j.water ?? []).filter((drink) => drink.date === day);
  const supplements = (j.supplements ?? []).filter((item) =>
    supplementOn(item, day),
  );
  const mood = (j.moods ?? []).find((entry) => entry.date === day);
  const hasEntries =
    taskRows.length ||
    habitRows.length ||
    work.length ||
    meals.length ||
    walks.length ||
    drinks.length ||
    supplements.length ||
    mood;
  return (
    <div className="agendaLayout dayOverview">
      <section className="agendaCard">
        <div className="agendaHead">
          <h2>{day === today ? "My day" : "Day overview"}</h2>
          {hasEntries ? (
            <button className="action" onClick={add}>
              <Plus size={16} /> Add
            </button>
          ) : null}
        </div>
        {hasEntries ? (
          <div className="glance" aria-label="Today at a glance">
            {taskRows.length > 0 && (
              <span>
                Tasks
                <b>
                  {completedTasks} / {taskRows.length}
                </b>
              </span>
            )}
            {habitRows.length > 0 && (
              <span>
                Habits
                <b>
                  {completedHabits} / {habitRows.length}
                </b>
              </span>
            )}
            {drinks.length > 0 && (
              <span>
                Water<b>{waterTotal(j, day)} mL</b>
              </span>
            )}
            {meals.length > 0 && (
              <span>
                Meals<b>{meals.length} logged</b>
              </span>
            )}
          </div>
        ) : null}
        {!j.prefs.onboardingDone && !hasEntries && (
          <div className="firstVisit">
            <strong>Welcome to Log95</strong>
            <p>
              Your entries are saved to your Google-linked journal. Start with
              one task for today.
            </p>
            <button onClick={dismissWelcome}>Got it</button>
          </div>
        )}
        {!hasEntries && (
          <div className="agendaEmpty">
            <p>
              {day === today
                ? "Nothing planned for today."
                : "Nothing planned for this day."}
            </p>
            <button className="primary" onClick={add}>
              <Plus size={16} /> Add
            </button>
          </div>
        )}
        {taskRows.length > 0 && (
          <Section title="Tasks" open={() => nav("Checklist")}>
            <small>
              {completedTasks} of {taskRows.length} done
            </small>
            {taskRows}
          </Section>
        )}
        {habitRows.length > 0 && (
          <Section title="Habits" open={() => nav("Habits")}>
            {habitRows}
          </Section>
        )}
        {work.length > 0 && (
          <Section title="Workouts" open={() => nav("Gym")}>
            {work.map(sessionRow)}
          </Section>
        )}
        {meals.length > 0 && (
          <Section title="Meals" open={() => nav("Food")}>
            {meals.map(mealRow)}
          </Section>
        )}
        {drinks.length > 0 && (
          <Section title="Water" open={() => nav("Water")}>
            <p>
              {waterTotal(j, day).toLocaleString()} mL · {drinks.length}{" "}
              {drinks.length === 1 ? "drink" : "drinks"}
            </p>
          </Section>
        )}
        {walks.length > 0 && (
          <Section title="Steps" open={() => nav("Steps")}>
            <p>
              {walks
                .reduce((sum, walk) => sum + walk.count, 0)
                .toLocaleString()}{" "}
              steps · {walks.length} {walks.length === 1 ? "walk" : "walks"}
            </p>
          </Section>
        )}
        {supplements.length > 0 && (
          <Section title="Supplements" open={openSupplements}>
            {supplements.map((item) => (
              <p key={item.id}>
                {item.name} · {item.taken.includes(day) ? "Taken" : "Planned"}
              </p>
            ))}
          </Section>
        )}
        {mood && (
          <Section title="Mood" open={() => nav("Mood")}>
            <p>{mood.mood}</p>
          </Section>
        )}
        <div className="quickStrip" aria-label="Quick add">
          <button onClick={addTask}>+ Task</button>
          <button onClick={addMeal}>+ Meal</button>
          <button disabled={day > today} onClick={addWater}>
            + 250 mL water
          </button>
        </div>
      </section>
      <section className="weekCard">
        <h2>This week</h2>
        {dateBand}
        <div className="agendaLinks">
          <button onClick={() => nav("Activities")}>
            All activities <ChevronRight size={16} />
          </button>
          <button onClick={() => nav("Progress")}>
            Activity calendar <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
