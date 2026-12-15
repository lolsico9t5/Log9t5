import { getWellnessScore } from "@/lib/wellness";
import { waterTotal } from "@/lib/journal";
import Achievements from "../achievements";
import WaterGarden from "../water-garden";
import WellnessTree from "../wellness-tree";
import WellnessAnalysis from "../wellness-analysis";

export default function DailyReview({ j, day }) {
  const score = getWellnessScore(j, day);
  const water = waterTotal(j, day);
  const steps = (j.walks ?? [])
    .filter((walk) => walk.date === day)
    .reduce((sum, walk) => sum + walk.count, 0);
  const workouts = j.workouts.filter(
    (workout) => workout.date === day && workout.status === "complete",
  ).length;
  const habits = j.ticks.filter((tick) => tick.date === day).length;
  return (
    <details className="dailyReview">
      <summary>Daily totals and milestones</summary>
      <WellnessAnalysis
        score={score}
        water={water}
        steps={steps}
        workouts={workouts}
        habits={habits}
      />
      <Achievements score={score} water={water} />
      <div className="growthRow">
        <WaterGarden water={water} />
        <WellnessTree score={score} />
      </div>
    </details>
  );
}
