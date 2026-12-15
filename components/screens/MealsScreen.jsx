import { Plus, Camera } from "lucide-react";
import { id } from "@/lib/journal";
import { Heatmap } from "@/components/activity-map";
import { Quick, Panel } from "../journal-controls";

export function MealsScreen({
  addMeal,
  meals,
  mealRow,
  j,
  foodTotal,
  search,
  matches,
  setDialog,
  day,
  openDay,
}) {
  return (
    <>
      <div className="toolbar">
        <Quick primary onClick={() => addMeal()}>
          <Plus size={16} />
          Log meal
        </Quick>
        <Quick onClick={() => addMeal(true)}>
          <Camera size={16} />
          Upload food photo
        </Quick>
      </div>
      <Panel title="Meals logged">
        {meals.length ? (
          <>
            {meals.map(mealRow)}
            <div className="metrics">
              {(j.prefs.calories
                ? ["kcal", "protein", "carbs", "fat"]
                : ["protein", "carbs", "fat"]
              ).map((k) => (
                <span key={k}>
                  {k === "kcal" ? "Energy" : k}
                  <b>{foodTotal(meals, k)}</b>
                </span>
              ))}
            </div>
            <small>Estimates cover logged food only.</small>
          </>
        ) : (
          <p className="emptyLine">No meals logged for this day.</p>
        )}
      </Panel>
      {j.savedMeals.length > 0 && (
        <Panel title="Saved meals">
          {search("Search saved meals")}
          {j.savedMeals
            .filter((m) =>
              matches(m.type + " " + m.foods.map((f) => f.name).join(" ")),
            )
            .map((m) => (
              <button
                key={m.id}
                className="record"
                onClick={() =>
                  setDialog({
                    type: "meal",
                    item: {
                      ...structuredClone(m),
                      id: id(),
                      date: day,
                    },
                  })
                }
              >
                {m.foods.map((f) => f.name).join(", ")}
                <Plus size={16} />
              </button>
            ))}
        </Panel>
      )}
      <Heatmap j={j} day={day} mode="Food" openDay={openDay} />
    </>
  );
}
