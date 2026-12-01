export default function KpiCard({ label, value, unit, color, delay, children }) {
  return (
    <div className="card rise" style={{ "--c": color, animationDelay: delay }}>
      <div className="l">{label}</div>
      <div className="v">
        {value}
        {unit && <small>{unit}</small>}
      </div>
      {children}
    </div>
  );
}
