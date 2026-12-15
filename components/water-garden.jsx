"use client";
export default function WaterGarden({ water }) {
  let plant = "🌱";
  if (water >= 500) plant = "🌿";
  if (water >= 1000) plant = "🪴";
  if (water >= 2000) plant = "🌸";
  return (
    <section className="panel growthPanel">
      <h2>Water garden</h2>

      <div
        style={{
          fontSize: "30px",
          textAlign: "center",
        }}
      >
        {plant}
      </div>

      <p style={{ textAlign: "center" }}>{water} mL logged</p>
    </section>
  );
}
