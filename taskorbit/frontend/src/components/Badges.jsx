import { STATUS_LABELS } from "../data/mockData.js";

const typeStyles = {
  STORY: "border-blue-200 bg-blue-50 text-blue-700",
  DEFECT: "border-rose-200 bg-rose-50 text-rose-700",
  FEATURE: "border-violet-200 bg-violet-50 text-violet-700",
  TASK: "border-teal-200 bg-teal-50 text-teal-700",
};

const priorityStyles = {
  HIGH: "border-red-200 bg-red-50 text-red-700",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-700",
  LOW: "border-slate-200 bg-slate-100 text-slate-600",
};

const priorityDots = {
  HIGH: "bg-red-500",
  MEDIUM: "bg-amber-500",
  LOW: "bg-slate-400",
};

const statusStyles = {
  TODO: "border-slate-200 bg-slate-100 text-slate-700",
  IN_PROGRESS: "border-blue-200 bg-blue-50 text-blue-700",
  TESTING: "border-amber-200 bg-amber-50 text-amber-700",
  DONE: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function TypeBadge({ type }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${typeStyles[type] ?? "border-slate-200 bg-slate-100 text-slate-700"}`}>
      {type}
    </span>
  );
}

function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${priorityStyles[priority] ?? "border-slate-200 bg-slate-100 text-slate-700"}`}>
      <span className={`size-1.5 rounded-full ${priorityDots[priority] ?? "bg-slate-400"}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[status] ?? "border-slate-200 bg-slate-100 text-slate-700"}`}>
      {STATUS_LABELS[status] ?? status}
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
