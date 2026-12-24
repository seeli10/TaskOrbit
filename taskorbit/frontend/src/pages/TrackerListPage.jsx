import { useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { Avatar, PriorityBadge, StatusBadge, TypeBadge } from "../components/Badges.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { PRIORITIES, TYPES, getIterationName } from "../data/mockData.js";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100";

export default function TrackerListPage({
  tickets,
  users,
  iterations,
  columns,
  onNewTicket,
  onSelectTicket,
  canCreateTicket,
  loading = false,
  error = null,
  onRetry,
}) {
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
    priority: "",
    assignee: "",
  });
  const hasFilters = Object.values(filters).some(Boolean);
  const filteredTickets = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesSearch =
        !query ||
        ticket.code.toLowerCase().includes(query) ||
        ticket.title.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (!filters.type || ticket.type === filters.type) &&
        (!filters.status || ticket.status === filters.status) &&
        (!filters.priority || ticket.priority === filters.priority) &&
        (!filters.assignee ||
          (filters.assignee === "unassigned"
            ? ticket.assignedToId === null
            : ticket.assignedToId === Number(filters.assignee)))
      );
    });
  }, [filters, tickets]);

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function clearFilters() {
    setFilters({ search: "", type: "", status: "", priority: "", assignee: "" });
  }

  if (loading) {
    return <LoadingState label="Loading tickets..." />;
  }
  if (error) {
    return (
      <ErrorState
        title="Unable to load tickets"
        message={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Trackers</h1>
          <p className="mt-1 text-sm text-slate-500">Search, filter, create, and inspect all shared tickets.</p>
        </div>
        <button
          type="button"
          disabled={!canCreateTicket}
          title={!canCreateTicket ? "Disabled by Admin (403)" : undefined}
          onClick={onNewTicket}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-lg leading-none" aria-hidden="true">+</span>
          New Ticket
        </button>
      </div>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Search and filter tickets">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <label className="relative md:col-span-4">
            <span className="sr-only">Search by code or title</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => setFilter("search", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              placeholder="Search tickets..."
            />
          </label>
          <select aria-label="Filter by type" value={filters.type} onChange={(event) => setFilter("type", event.target.value)} className={`md:col-span-2 ${selectClass}`}>
            <option value="">All Types</option>
            {TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilter("status", event.target.value)} className={`md:col-span-2 ${selectClass}`}>
            <option value="">All Statuses</option>
            {columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
          </select>
          <select aria-label="Filter by priority" value={filters.priority} onChange={(event) => setFilter("priority", event.target.value)} className={`md:col-span-2 ${selectClass}`}>
            <option value="">All Priorities</option>
            {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
          <select aria-label="Filter by assignee" value={filters.assignee} onChange={(event) => setFilter("assignee", event.target.value)} className={`md:col-span-2 ${selectClass}`}>
            <option value="">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {users.filter((user) => user.role === "EMPLOYEE").map((user) => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>
        <div className="flex min-h-6 items-center justify-between gap-4 text-xs text-slate-500">
          <p>Showing {filteredTickets.length} of {tickets.length} ticket{tickets.length === 1 ? "" : "s"}</p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800">
              <X size={13} aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Tickets">
        {filteredTickets.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  {["Code", "Title", "Type", "Priority", "Status", "Assignee", "Sprint"].map((heading) => (
                    <th key={heading} scope="col" className="whitespace-nowrap px-5 py-3.5">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.map((ticket) => {
                  const assignee = users.find((user) => user.id === ticket.assignedToId);
                  const sprint = iterations.find((iteration) => iteration.id === ticket.iterationId);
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
                        ) : (
                          <span className="text-sm italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{sprint?.name ?? getIterationName(ticket.iterationId)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 grid size-11 place-items-center rounded-full bg-slate-100 text-slate-500">
              <SearchX size={20} aria-hidden="true" />
            </span>
            <h2 className="text-sm font-semibold text-slate-800">No matching tickets found</h2>
            <p className="mt-1 text-sm text-slate-500">Try changing or clearing your filters.</p>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800">
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
