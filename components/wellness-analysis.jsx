export default function WellnessAnalysis({ score, water, steps, workouts, habits }) {
  const metrics = [
    ["Water", water.toLocaleString() + " mL"],
    ["Steps", steps.toLocaleString()],
    ["Workouts completed", workouts],
    ["Habits completed", habits],
  ];
  return (
    <section className="panel">
      <div className="sectionHead"><h2>Daily totals</h2><span className="muted">Score {score}/100</span></div>
      <dl className="journalTotals">
        {metrics.map(([name, value]) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </section>
  );
}
