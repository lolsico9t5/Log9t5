export function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <div className="sectionHead">
        <div className="inlineTitle">
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Quick({ children, onClick, primary = false }) {
  return (
    <button className={primary ? "primary" : "action"} onClick={onClick}>
      {children}
    </button>
  );
}
export function Tick() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 8.6l3.6 3.4 7.4-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
