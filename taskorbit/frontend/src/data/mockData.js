import {
  COLUMN_COLORS,
  DEFAULT_EMPLOYEE_PERMISSIONS,
  DEFAULT_COLUMNS,
  TICKET_PRIORITIES,
  TICKET_TYPES,
} from "../constants/ui.js";

export const TYPES = TICKET_TYPES;
export const STATUSES = ["TODO", "IN_PROGRESS", "TESTING", "DONE"];
export const PRIORITIES = TICKET_PRIORITIES;

export const STATUS_LABELS = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  TESTING: "Testing",
  DONE: "Done",
};

export const DEFAULT_KANBAN_COLUMNS = DEFAULT_COLUMNS;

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

export function getStatusLabel(status, columns = DEFAULT_KANBAN_COLUMNS) {
  return columns.find((column) => column.id === status)?.label
    ?? STATUS_LABELS[status]
    ?? status;
}

export const CURRENT_USER_ID = 2;

export const users = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@taskorbit.demo",
    employeeId: "ADM-001",
    department: "Operations",
    designation: "Administrator",
    role: "ADMIN",
    active: true,
  },
  {
    id: 2,
    name: "Demo Employee",
    email: "demo.employee@taskorbit.demo",
    employeeId: "EMP-002",
    department: "Engineering",
    designation: "Frontend Developer",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
  {
    id: 3,
    name: "Jeyasili",
    email: "jeyasili@taskorbit.demo",
    employeeId: "EMP-003",
    department: "QA",
    designation: "QA Engineer",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
  {
    id: 4,
    name: "Raja Sri",
    email: "raja.sri@taskorbit.demo",
    employeeId: "EMP-004",
    department: "Design",
    designation: "UX Designer",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
  {
    id: 5,
    name: "Bencyregilin",
    email: "bencyregilin@taskorbit.demo",
    employeeId: "EMP-005",
    department: "Operations",
    designation: "Operations Coordinator",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
  {
    id: 6,
    name: "Amalaanisha",
    email: "amalaanisha@taskorbit.demo",
    employeeId: "EMP-006",
    department: "Engineering",
    designation: "Backend Developer",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
  {
    id: 7,
    name: "Jebastin",
    email: "jebastin@taskorbit.demo",
    employeeId: "EMP-007",
    department: "Engineering",
    designation: "Full-stack Engineer",
    role: "EMPLOYEE",
    active: true,
    permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
  },
];

export const iterations = [
  {
    id: 1,
    name: "Sprint 01",
    startDate: "2027-01-04",
    endDate: "2027-01-15",
    description: "First delivery sprint",
  },
  {
    id: 2,
    name: "Sprint 02",
    startDate: "2027-01-18",
    endDate: "2027-01-29",
    description: "Second delivery sprint",
  },
];

const createdAt = "2026-12-01T09:00:00.000Z";
const updatedAt = "2026-12-10T12:30:00.000Z";

export const seedTickets = [
  {
    id: 1,
    code: "TKT-001",
    title: "Build dashboard",
    description: "Create a personal overview of assigned tickets and progress.",
    type: "STORY",
    priority: "MEDIUM",
    status: "TODO",
    assignedToId: 2,
    iterationId: 1,
    createdAt,
    updatedAt,
  },
  {
    id: 42,
    code: "TKT-042",
    title: "Build login screen",
    description: "Design and implement the employee sign-in experience.",
    type: "STORY",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    assignedToId: 2,
    iterationId: 1,
    createdAt,
    updatedAt,
  },
  {
    id: 43,
    code: "TKT-043",
    title: "Build folder screen",
    description: "Show sprint folders and their ticket summaries.",
    type: "STORY",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    assignedToId: 2,
    iterationId: 1,
    createdAt,
    updatedAt,
  },
  {
    id: 44,
    code: "TKT-044",
    title: "Fix login validation",
    description: "Validate required credentials and display useful errors.",
    type: "DEFECT",
    priority: "HIGH",
    status: "TODO",
    assignedToId: 3,
    iterationId: null,
    createdAt,
    updatedAt,
  },
  {
    id: 45,
    code: "TKT-045",
    title: "Add ticket search",
    description: "Search the tracker by ticket code or title.",
    type: "FEATURE",
    priority: "HIGH",
    status: "TESTING",
    assignedToId: 4,
    iterationId: 1,
    createdAt,
    updatedAt,
  },
  {
    id: 46,
    code: "TKT-046",
    title: "Update navigation icons",
    description: "Align navigation icons with the shared visual language.",
    type: "TASK",
    priority: "LOW",
    status: "DONE",
    assignedToId: 5,
    iterationId: 2,
    createdAt,
    updatedAt,
  },
  {
    id: 47,
    code: "TKT-047",
    title: "Resolve profile image fallback",
    description: "Display initials when a profile image is unavailable.",
    type: "DEFECT",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    assignedToId: 6,
    iterationId: 2,
    createdAt,
    updatedAt,
  },
  {
    id: 48,
    code: "TKT-048",
    title: "Create reusable ticket card",
    description: "Build a compact reusable ticket summary component.",
    type: "FEATURE",
    priority: "LOW",
    status: "TODO",
    assignedToId: 7,
    iterationId: null,
    createdAt,
    updatedAt,
  },
  {
    id: 49,
    code: "TKT-049",
    title: "Document tracker filters",
    description: "Describe how the shared ticket filters are used.",
    type: "TASK",
    priority: "HIGH",
    status: "DONE",
    assignedToId: 4,
    iterationId: 2,
    createdAt,
    updatedAt,
  },
  {
    id: 50,
    code: "TKT-050",
    title: "Improve empty state copy",
    description: "Make the no-results message clear and actionable.",
    type: "STORY",
    priority: "MEDIUM",
    status: "TESTING",
    assignedToId: null,
    iterationId: 1,
    createdAt,
    updatedAt,
  },
  {
    id: 51,
    code: "TKT-051",
    title: "Check date formatting",
    description: "Verify sprint dates are formatted consistently.",
    type: "DEFECT",
    priority: "LOW",
    status: "TODO",
    assignedToId: 2,
    iterationId: null,
    createdAt,
    updatedAt,
  },
];

export function getIterationName(iterationId) {
  return iterations.find((iteration) => iteration.id === iterationId)?.name
    ?? "Backlog";
}
