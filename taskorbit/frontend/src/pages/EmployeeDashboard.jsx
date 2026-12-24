import {
  CheckCircle2,
  CircleDashed,
  Clock,
  FlaskConical,
  Inbox,
  Layers,
  ListChecks,
  Plus,
} from "lucide-react";
import { useMemo } from "react";
import { Avatar, PriorityBadge, StatusBadge, TypeBadge } from "../components/Badges.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { getIterationName } from "../data/mockData.js";

const statusIcons = {
  TODO: { Icon: CircleDashed, icon: "border-slate-200 bg-slate-100 text-slate-600" },
  IN_PROGRESS: { Icon: Clock, icon: "border-sky-100 bg-sky-50 text-sky-600" },
  TESTING: { Icon: FlaskConical, icon: "border-amber-100 bg-amber-50 text-amber-600" },
  DONE: { Icon: CheckCircle2, icon: "border-emerald-100 bg-emerald-50 text-emerald-600" },
};

function TicketTable({ tickets, columns, iterations, onSelectTicket }) {
  if (!tickets.length) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <span className="mb-3 grid size-11 place-items-center rounded-full bg-slate-100 text-slate-500">
          <Inbox size={20} aria-hidden="true" />
        </span>
        <h3 className="text-sm font-semibold text-slate-800">No assigned tickets</h3>
        <p className="mt-1 max-w-xs text-sm text-slate-500">Tickets assigned to you will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            {["Code", "Title", "Type", "Priority", "Status", "Sprint"].map((heading) => (
              <th key={heading} scope="col" className="whitespace-nowrap px-5 py-3.5">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tickets.map((ticket) => (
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
                <td className="max-w-xs px-5 py-4">
                  <span className="block truncate text-sm font-medium text-slate-800">{ticket.title}</span>
                </td>
                <td className="px-5 py-4"><TypeBadge type={ticket.type} /></td>
                <td className="px-5 py-4"><PriorityBadge priority={ticket.priority} /></td>
                <td className="px-5 py-4"><StatusBadge status={ticket.status} columns={columns} /></td>
                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{iterations.find((iteration) => iteration.id === ticket.iterationId)?.name ?? getIterationName(ticket.iterationId)}</td>
              </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function EmployeeDashboard({
  currentUser,
  tickets,
  iterations,
  columns,
  onNewTicket,
  onSelectTicket,
  onNavigate,
  canCreateTicket,
  loading = false,
  error = null,
  onRetry,
}) {
  const assignedTickets = useMemo(
    () => tickets.filter((ticket) => ticket.assignedToId === currentUser.id),
    [tickets, currentUser.id],
  );
  const statusStats = [
    {
      status: null,
      label: "Total Assigned",
      Icon: Layers,
      icon: "border-blue-100 bg-blue-50 text-blue-600",
    },
    ...columns.map((column) => ({
      status: column.id,
      label: column.label,
      ...(statusIcons[column.id] ?? {
        Icon: ListChecks,
        icon: "border-violet-100 bg-violet-50 text-violet-600",
      }),
    })),
  ];

  if (loading) {
    return <LoadingState label="Loading assigned tickets..." />;
  }
  if (error) {
    return (
      <ErrorState
        title="Unable to load assigned tickets"
        message={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome, {currentUser.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Personal filtered view of tickets assigned to you.</p>
        </div>
        <button
          type="button"
          disabled={!canCreateTicket}
          title={!canCreateTicket ? "Disabled by Admin (403)" : undefined}
          onClick={onNewTicket}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} aria-hidden="true" />
          New Ticket
        </button>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" aria-label="Ticket statistics">
        {statusStats.map(({ status, label, Icon, icon }) => {
          const value = status
            ? assignedTickets.filter((ticket) => ticket.status === status).length
            : assignedTickets.length;
          return (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <span className={`rounded-lg border p-1.5 ${icon}`}>
                  <Icon size={16} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold leading-none text-slate-900">{value}</p>
            </article>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="assigned-tickets-title">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <h2 id="assigned-tickets-title" className="text-base font-semibold text-slate-900">Assigned Tickets</h2>
          <button
            type="button"
            onClick={() => onNavigate("trackers")}
            className="shrink-0 text-xs font-medium text-blue-600 transition hover:text-blue-800"
          >
            View all trackers <span aria-hidden="true">→</span>
          </button>
        </div>
        <TicketTable tickets={assignedTickets} iterations={iterations} columns={columns} onSelectTicket={onSelectTicket} />
      </section>
    </div>
  );
}
