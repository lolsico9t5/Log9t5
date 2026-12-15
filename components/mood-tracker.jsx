const moods = ["Happy", "Good", "Neutral", "Sad", "Stressed"];

export default function MoodTracker({ mood, saveMood }) {
  return (
    <section className="panel">
      <h2>Mood</h2>
      <div className="moodChoices" role="group" aria-label="Mood">
        {moods.map((name) => (
          <button key={name} aria-pressed={mood === name} onClick={() => saveMood(name)}>
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}
