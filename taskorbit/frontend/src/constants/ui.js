export const MAX_KANBAN_COLUMNS = 10;

export const TICKET_TYPES = ["STORY", "DEFECT", "FEATURE", "TASK"];
export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export const DEFAULT_EMPLOYEE_PERMISSIONS = Object.freeze({
  canCreateTicket: true,
  canEditTicket: true,
  canCreateEditSprint: true,
  canMoveSprint: true,
  canManageKanbanStatuses: true,
});

export const DEFAULT_COLUMNS = [
  { id: "TODO", label: "To Do", color: "slate", locked: true },
  { id: "IN_PROGRESS", label: "In Progress", color: "blue", locked: true },
  { id: "TESTING", label: "Testing", color: "amber", locked: true },
  { id: "DONE", label: "Done", color: "emerald", locked: true },
];

export const DEFAULT_KANBAN_COLUMNS = DEFAULT_COLUMNS;

export const STATUS_LABELS = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  TESTING: "Testing",
  DONE: "Done",
};

export const KANBAN_COLORS = [
  "slate",
  "blue",
  "amber",
  "emerald",
  "violet",
  "rose",
  "cyan",
  "indigo",
];

export const COLUMN_COLORS = {
  slate: {
    label: "Slate",
    topBar: "border-t-slate-400",
    dot: "bg-slate-500",
    badge: "bg-slate-200/80 text-slate-700",
    pill: "bg-slate-100 text-slate-700 border-slate-200",
    swatch: "bg-slate-500",
  },
  blue: {
    label: "Blue",
    topBar: "border-t-blue-500",
    dot: "bg-blue-600",
    badge: "bg-blue-100 text-blue-700",
    pill: "bg-blue-50 text-blue-700 border-blue-200",
    swatch: "bg-blue-600",
  },
  amber: {
    label: "Amber",
    topBar: "border-t-amber-500",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-800",
    pill: "bg-amber-50 text-amber-700 border-amber-200",
    swatch: "bg-amber-500",
  },
  emerald: {
    label: "Emerald",
    topBar: "border-t-emerald-500",
    dot: "bg-emerald-600",
    badge: "bg-emerald-100 text-emerald-700",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    swatch: "bg-emerald-600",
  },
  violet: {
    label: "Violet",
    topBar: "border-t-violet-500",
    dot: "bg-violet-600",
    badge: "bg-violet-100 text-violet-700",
    pill: "bg-violet-50 text-violet-700 border-violet-200",
    swatch: "bg-violet-600",
  },
  rose: {
    label: "Rose",
    topBar: "border-t-rose-500",
    dot: "bg-rose-600",
    badge: "bg-rose-100 text-rose-700",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    swatch: "bg-rose-600",
  },
  cyan: {
    label: "Cyan",
    topBar: "border-t-cyan-500",
    dot: "bg-cyan-600",
    badge: "bg-cyan-100 text-cyan-700",
    pill: "bg-cyan-50 text-cyan-700 border-cyan-200",
    swatch: "bg-cyan-600",
  },
  indigo: {
    label: "Indigo",
    topBar: "border-t-indigo-500",
    dot: "bg-indigo-600",
    badge: "bg-indigo-100 text-indigo-700",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
    swatch: "bg-indigo-600",
  },
};

export const KANBAN_COLOR_STYLES = Object.fromEntries(
  Object.entries(COLUMN_COLORS).map(([color, styles]) => [
    color,
    {
      top: styles.topBar,
      dot: styles.dot,
      count: styles.badge,
      badge: styles.pill,
    },
  ]),
);

export function getStatusLabel(status, columns = DEFAULT_COLUMNS) {
  return columns.find((column) => column.id === status)?.label
    ?? STATUS_LABELS[status]
    ?? status;
}

export const TYPE_STYLES = {
  STORY: "bg-blue-50 text-blue-700 border-blue-200",
  DEFECT: "bg-rose-50 text-rose-700 border-rose-200",
  FEATURE: "bg-violet-50 text-violet-700 border-violet-200",
  TASK: "bg-teal-50 text-teal-700 border-teal-200",
};

export const PRIORITY_STYLES = {
  HIGH: {
    pill: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    border: "border-l-rose-500",
    text: "text-rose-600",
  },
  MEDIUM: {
    pill: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    border: "border-l-amber-400",
    text: "text-amber-600",
  },
  LOW: {
    pill: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
    border: "border-l-slate-300",
    text: "text-slate-500",
  },
};
