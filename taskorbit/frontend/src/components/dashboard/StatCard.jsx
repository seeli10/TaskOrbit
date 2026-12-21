export default function StatCard({
  label,
  value,
  percentage,
  tone = "blue",
}) {
  return (
    <article className={`stat-card stat-card-${tone} bg-white`}>
      <div className="stat-card-heading">
        <span className="stat-card-indicator" aria-hidden="true" />
        <span className="stat-card-label">{label}</span>
      </div>
      <div className="stat-card-value-row">
        <strong className="tabular-nums">{value}</strong>
        <span className="stat-card-share">{percentage}%</span>
      </div>
      <span className="stat-card-caption">of assigned tasks</span>
    </article>
  );
}
