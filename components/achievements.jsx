"use client";
export default function Achievements({ score, water }) {
  const badges = [];
  if (score >= 50) badges.push("Reached 50 points");
  if (score >= 75) badges.push("Reached 75 points");
  if (water >= 2000) badges.push("Logged 2,000 mL of water");
  return (
    <section className="panel">
      <h2>Milestones</h2>

      {badges.length === 0 ? (
        <p>No milestones recorded today.</p>
      ) : (
        badges.map((b) => <p key={b}>{b}</p>)
      )}
    </section>
  );
}
