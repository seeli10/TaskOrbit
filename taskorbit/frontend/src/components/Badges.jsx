import {
  DEFAULT_KANBAN_COLUMNS,
  getStatusLabel,
} from "../data/mockData.js";
import {
  COLUMN_COLORS,
  PRIORITY_STYLES,
  TYPE_STYLES,
} from "../constants/ui.js";

function TypeBadge({ type }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${TYPE_STYLES[type] ?? "border-slate-200 bg-slate-100 text-slate-700"}`}>
      {type}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const styles = PRIORITY_STYLES[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${styles?.pill ?? "border-slate-200 bg-slate-100 text-slate-700"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${styles?.dot ?? "bg-slate-400"}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

function StatusBadge({ status, columns = DEFAULT_KANBAN_COLUMNS }) {
  const column = columns.find((item) => item.id === status);
  const styles = COLUMN_COLORS[column?.color ?? "slate"] ?? COLUMN_COLORS.slate;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles.pill}`}>
      {getStatusLabel(status, columns)}
    </span>
  );
}

function Avatar({ user, className = "" }) {
  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700 ${className}`}
      aria-label={user?.name ?? "Unassigned"}
      title={user?.name ?? "Unassigned"}
    >
      {initials || "?"}
    </span>
  );
}

export { Avatar, PriorityBadge, StatusBadge, TypeBadge };
