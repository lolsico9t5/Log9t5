"use client";
export default function MoodHistory({ moods }) {
  const last30 = [...moods]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);
  return (
    <section className="panel">
      <h2>Mood history</h2>

      {last30.length === 0 ? (
        <p>No moods logged yet.</p>
      ) : (
        last30.map((entry) => (
          <div key={entry.id} className="record">
            <span>{entry.date}</span>

            <span>
              {entry.mood}
            </span>
          </div>
        ))
      )}
    </section>
  );
}
