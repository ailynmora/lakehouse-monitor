export default function ChartCard({ title, desc, delay, children }) {
  return (
    <section className="panel rise" style={{ animationDelay: delay }}>
      <h2>{title}</h2>
      <p>{desc}</p>
      <div className="chart-box">{children}</div>
    </section>
  );
}
