import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Layers,
  Shield,
  Users,
} from "lucide-react";
import { Avatar, PriorityBadge, StatusBadge, TypeBadge } from "../components/Badges.jsx";
import { COLUMN_COLORS } from "../constants/ui.js";
import { countEnabledPermissions } from "../utils/permissions.js";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatUpdatedAt(value) {
  const date = new Date(value ?? 0);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function KpiCard({ label, value, sublabel, Icon, tone }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <span className={`rounded-lg border p-1.5 ${tone}`}>
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold leading-none text-slate-900">{value}</p>
      {sublabel && <p className="mt-2 text-xs text-slate-500">{sublabel}</p>}
    </article>
  );
}

function ForbiddenCard() {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="font-mono text-sm font-bold text-rose-600">403 — Forbidden</p>
      <h1 className="mt-2 text-xl font-bold text-slate-900">Admin access required</h1>
      <p className="mt-2 text-sm text-slate-500">Your account does not have permission to view organization reports.</p>
    </section>
  );
}

export default function AdminDashboardPage({
  currentUser,
  tickets,
  users,
  iterations,
  columns,
  onNavigate,
  onNewTicket,
  onNewSprint,
  onOpenBoard,
  onSelectTicket,
}) {
  if (currentUser?.role !== "ADMIN") return <ForbiddenCard />;

  const employees = users.filter((user) => user.role === "EMPLOYEE");
  const activeEmployees = employees.filter((user) => user.active).length;
  const inactiveEmployees = employees.length - activeEmployees;
  const completed = tickets.filter((ticket) => ticket.status === "DONE").length;
  const completionPercent = tickets.length
    ? Math.round((completed / tickets.length) * 100)
    : 0;
  const activeWorkCount = tickets.filter(
    (ticket) => ticket.status === "IN_PROGRESS" || ticket.status === "TESTING",
  ).length;
  const statusCounts = columns.map((column) => ({
    ...column,
    count: tickets.filter((ticket) => ticket.status === column.id).length,
  }));
  const sprintSnapshots = [
    { id: null, name: "Backlog", startDate: null, endDate: null },
    ...iterations,
  ].map((iteration) => {
    const sprintTickets = tickets.filter((ticket) => ticket.iterationId === iteration.id);
    const done = sprintTickets.filter((ticket) => ticket.status === "DONE").length;
    return {
      ...iteration,
      count: sprintTickets.length,
      completion: sprintTickets.length ? Math.round((done / sprintTickets.length) * 100) : 0,
    };
  });
  const recentTickets = [...tickets]
    .sort((left, right) => {
      const priorityDifference = Number(right.priority === "HIGH") - Number(left.priority === "HIGH");
      return priorityDifference || formatUpdatedAt(right.updatedAt) - formatUpdatedAt(left.updatedAt);
    })
    .slice(0, 6);

  const kpis = [
    {
      label: "Total Employees",
      value: employees.length,
      sublabel: `${activeEmployees} Active · ${inactiveEmployees} Inactive`,
      Icon: Users,
      tone: "border-blue-100 bg-blue-50 text-blue-600",
    },
    {
      label: "Total Tickets",
      value: tickets.length,
      sublabel: "Across all sprints & Backlog",
      Icon: Layers,
      tone: "border-slate-200 bg-slate-100 text-slate-600",
    },
    {
      label: "Active Sprints",
      value: iterations.length,
      sublabel: "Sprint folders",
      Icon: FolderKanban,
      tone: "border-violet-100 bg-violet-50 text-violet-600",
    },
    {
      label: "In Progress / Testing",
      value: activeWorkCount,
      sublabel: "Active work items",
      Icon: Activity,
      tone: "border-amber-100 bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      value: completed,
      sublabel: `${completionPercent}% overall`,
      Icon: CheckCircle2,
      tone: "border-emerald-100 bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organization overview across team accounts, sprints, and ticket health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate("employees")}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            New Employee
          </button>
          <button
            type="button"
            onClick={onNewSprint}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            New Sprint
          </button>
          <button
            type="button"
            onClick={onNewTicket}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            New Ticket
          </button>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" aria-label="Organization KPIs">
        {kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)}
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="status-health-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 id="status-health-title" className="font-semibold text-slate-900">Status Breakdown</h2>
                <p className="mt-1 text-xs text-slate-500">Ticket distribution across all workflow stages.</p>
              </div>
              <span className="text-xs font-medium text-slate-500">{tickets.length} total</span>
            </div>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-100" aria-label="Ticket distribution by status">
              {statusCounts.map((status) => {
                const color = COLUMN_COLORS[status.color] ?? COLUMN_COLORS.slate;
                const width = tickets.length ? (status.count / tickets.length) * 100 : 0;
                return (
                  <div
                    key={status.id}
                    className={`${color.dot} h-full transition-[width]`}
                    style={{ width: `${width}%` }}
                    title={`${status.label}: ${status.count}`}
                  />
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {statusCounts.map((status) => (
                <span key={status.id} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                  <span className={`size-1.5 rounded-full ${(COLUMN_COLORS[status.color] ?? COLUMN_COLORS.slate).dot}`} />
                  {status.label}
                  <strong className="font-semibold text-slate-800">{status.count}</strong>
                </span>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="sprint-overview-title">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 id="sprint-overview-title" className="font-semibold text-slate-900">Sprint Folders Snapshot</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {sprintSnapshots.map((sprint) => (
                <div key={sprint.id ?? "backlog"} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{sprint.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {sprint.id === null
                        ? "Unscheduled tickets"
                        : `${formatDate(sprint.startDate)} – ${formatDate(sprint.endDate)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:w-44">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${sprint.completion}%` }} />
                    </div>
                    <span className="w-9 text-right text-xs font-medium text-slate-500">{sprint.completion}%</span>
                  </div>
                  <span className="whitespace-nowrap text-xs text-slate-500">{sprint.count} tickets</span>
                  <button
                    type="button"
                    onClick={() => onOpenBoard(sprint.id)}
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Open Board <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5" aria-labelledby="team-authority-title">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 id="team-authority-title" className="font-semibold text-slate-900">Team &amp; Authority</h2>
              <p className="mt-1 text-xs text-slate-500">{employees.length} employee accounts</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("employees")}
              className="whitespace-nowrap text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Manage Access <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {employees.map((employee) => {
              const assignedCount = tickets.filter((ticket) => ticket.assignedToId === employee.id).length;
              const permissionsCount = countEnabledPermissions(employee.permissions);
              return (
                <div key={employee.id} className="flex items-center gap-3 px-5 py-3.5">
                  <Avatar user={employee} className="bg-blue-50 text-blue-700" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{employee.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{assignedCount} assigned tickets</p>
                  </div>
                  <span className={`size-2 rounded-full ${employee.active ? "bg-emerald-500" : "bg-slate-300"}`} title={employee.active ? "Active" : "Inactive"} />
                  <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold ${
                    permissionsCount === 5 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {permissionsCount === 5 ? "5/5 perms" : `${permissionsCount}/5 Restricted`}
                  </span>
                </div>
              );
            })}
            {!employees.length && (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No employee accounts yet.</p>
            )}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="recent-tickets-title">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="recent-tickets-title" className="font-semibold text-slate-900">Recent &amp; High-Priority Tickets</h2>
            <p className="mt-1 text-xs text-slate-500">High-priority work, followed by recent updates.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            <Shield size={13} aria-hidden="true" />
            Organization
          </span>
        </div>
        {recentTickets.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  {["Code", "Title", "Type", "Priority", "Status", "Assignee", "Sprint"].map((heading) => (
                    <th key={heading} scope="col" className="whitespace-nowrap px-5 py-3">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTickets.map((ticket) => {
                  const assignee = users.find((user) => user.id === ticket.assignedToId);
                  return (
                    <tr
                      key={ticket.id}
                      tabIndex={0}
                      onClick={() => onSelectTicket(ticket)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelectTicket(ticket);
                        }
                      }}
                      className="cursor-pointer transition hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-blue-500"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-blue-600">{ticket.code}</td>
                      <td className="max-w-xs px-5 py-4"><span className="block truncate text-sm font-medium text-slate-800">{ticket.title}</span></td>
                      <td className="px-5 py-4"><TypeBadge type={ticket.type} /></td>
                      <td className="px-5 py-4"><PriorityBadge priority={ticket.priority} /></td>
                      <td className="px-5 py-4"><StatusBadge status={ticket.status} columns={columns} /></td>
                      <td className="whitespace-nowrap px-5 py-4">
                        {assignee ? (
                          <span className="flex items-center gap-2 text-sm text-slate-700">
                            <Avatar user={assignee} />
                            {assignee.name}
                          </span>
                        ) : <span className="text-sm italic text-slate-400">Unassigned</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                        {iterations.find((item) => item.id === ticket.iterationId)?.name ?? "Backlog"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No tickets to display yet.</p>
        )}
      </section>
    </div>
  );
}
