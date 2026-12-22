import { useMemo, useState } from "react";
import { Calendar, Search, X } from "lucide-react";
import KanbanColumn from "../components/KanbanColumn.jsx";
import { PRIORITIES, STATUSES, STATUS_LABELS } from "../data/mockData.js";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export default function BoardPage({
  tickets,
  iterations,
  users,
  currentUser,
  selectedIterationId,
  onSelectIteration,
  onNewTicket,
  onSelectTicket,
  onStatusChange,
}) {
  const [filters, setFilters] = useState({
    search: "",
    priority: "",
    myTickets: false,
  });
  const iteration =
    iterations.find((item) => item.id === selectedIterationId) ?? null;
  const scopedTickets = useMemo(
    () => tickets.filter((ticket) => ticket.iterationId === (iteration?.id ?? null)),
    [tickets, iteration?.id],
  );
  const query = filters.search.trim().toLowerCase();
  const boardTickets = useMemo(
    () =>
      scopedTickets.filter((ticket) => {
        const matchesSearch =
          !query ||
          ticket.code.toLowerCase().includes(query) ||
          ticket.title.toLowerCase().includes(query);
        const matchesPriority =
          !filters.priority || ticket.priority === filters.priority;
        const matchesAssignee =
          !filters.myTickets || ticket.assignedToId === currentUser.id;
        return matchesSearch && matchesPriority && matchesAssignee;
      }),
    [scopedTickets, query, filters.priority, filters.myTickets, currentUser.id],
  );
  const doneCount = scopedTickets.filter((ticket) => ticket.status === "DONE").length;
  const completion = scopedTickets.length
    ? Math.round((doneCount / scopedTickets.length) * 100)
    : 0;
  const hasFilters = Boolean(filters.search || filters.priority || filters.myTickets);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters({ search: "", priority: "", myTickets: false });
  }

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Kanban board controls">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Kanban Board</h1>
            <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              <Calendar size={13} aria-hidden="true" />
              {iteration
                ? `${formatDate(iteration.startDate)} → ${formatDate(iteration.endDate)}`
                : "Unscheduled Backlog"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="board-iteration">Select sprint folder</label>
            <select
              id="board-iteration"
              value={selectedIterationId ?? ""}
              onChange={(event) =>
                onSelectIteration(event.target.value === "" ? null : Number(event.target.value))
              }
              className="min-w-36 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            >
              <option value="">Backlog</option>
              {iterations.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={onNewTicket}
              className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              New Ticket
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-48 flex-1 sm:flex-none">
              <span className="sr-only">Search board tickets</span>
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Search code or title"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 sm:w-56"
              />
            </label>
            <label className="sr-only" htmlFor="board-priority">Filter by priority</label>
            <select
              id="board-priority"
              value={filters.priority}
              onChange={(event) => updateFilter("priority", event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
            <button
              type="button"
              aria-pressed={filters.myTickets}
              onClick={() => updateFilter("myTickets", !filters.myTickets)}
              className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                filters.myTickets
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              My Tickets
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                <X size={13} aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 xl:justify-end">
            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100 sm:w-40" role="progressbar" aria-label="Sprint completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion}>
              <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${completion}%` }} />
            </div>
            <p className="whitespace-nowrap text-xs font-medium text-slate-600">
              {doneCount}/{scopedTickets.length} Done ({completion}%)
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tickets={boardTickets.filter((ticket) => ticket.status === status)}
            users={users}
            onSelectTicket={onSelectTicket}
            onStatusChange={onStatusChange}
            onQuickAdd={onNewTicket}
          />
        ))}
      </div>
      <p className="sr-only">
        Columns: {STATUSES.map((status) => STATUS_LABELS[status]).join(", ")}.
      </p>
    </div>
  );
}
