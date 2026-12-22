function toClassName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
}

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${toClassName(status)}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
