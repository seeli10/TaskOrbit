import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Folder,
  Plus,
  Search,
  X,
} from "lucide-react";
import KanbanColumn from "../components/KanbanColumn.jsx";
import AddStatusModal from "../components/AddStatusModal.jsx";
import { PriorityBadge, StatusBadge, TypeBadge } from "../components/Badges.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Modal from "../components/Modal.jsx";
import { MAX_KANBAN_COLUMNS, TICKET_PRIORITIES as PRIORITIES } from "../constants/ui.js";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function BoardPage({
  tickets,
  iterations,
  users,
  currentUser,
  columns,
  selectedIterationId,
  onSelectIteration,
  onNewTicket,
  onStatusChange,
  onAddStatus,
  onRemoveStatus,
  fullBoard,
  onFullBoardChange,
  canCreateTicket,
  loading = false,
  error = null,
  onRetry,
}) {
  const [filters, setFilters] = useState({
    search: "",
    priority: "",
    myTickets: false,
  });
  const [addStatusOpen, setAddStatusOpen] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const trackRef = useRef(null);
  const previousColumnCount = useRef(columns.length);
  const selectedTicket =
    tickets.find((ticket) => ticket.id === selectedTicketId) ?? null;
  const selectedTicketAssignee = selectedTicket
    ? users.find((user) => user.id === selectedTicket.assignedToId)
    : null;
  const selectedTicketIteration = selectedTicket
    ? iterations.find((item) => item.id === selectedTicket.iterationId)
    : null;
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

  useEffect(() => {
    if (columns.length > previousColumnCount.current) {
      trackRef.current?.scrollTo({
        left: trackRef.current.scrollWidth,
        behavior: "smooth",
      });
    }
    previousColumnCount.current = columns.length;
  }, [columns.length]);

  useEffect(() => {
    if (selectedTicketId === null) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") setSelectedTicketId(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTicketId]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters({ search: "", priority: "", myTickets: false });
  }

  if (loading) {
    return <LoadingState label="Loading Kanban board..." />;
  }
  if (error) {
    return (
      <ErrorState
        title="Unable to load Kanban board"
        message={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Kanban board controls">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kanban Board</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                <Calendar size={13} aria-hidden="true" />
                {iteration
                  ? `${formatDate(iteration.startDate)} → ${formatDate(iteration.endDate)}`
                  : "Unscheduled Backlog"}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                columns.length >= MAX_KANBAN_COLUMNS
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-blue-200 bg-blue-50 text-blue-700"
              }`}>
                <span className={`size-1.5 rounded-full ${
                  columns.length >= MAX_KANBAN_COLUMNS ? "bg-rose-500" : "bg-blue-500"
                }`} aria-hidden="true" />
                {columns.length} / {MAX_KANBAN_COLUMNS} statuses
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Statuses scroll sideways in a single row. Add up to 10 statuses or switch to Full Board view.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="board-iteration">Select sprint folder</label>
            <div className="relative">
              <Folder size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <select
                id="board-iteration"
                value={selectedIterationId ?? ""}
                onChange={(event) =>
                  onSelectIteration(event.target.value === "" ? null : Number(event.target.value))
                }
                className="min-w-40 rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="">Backlog</option>
                {iterations.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => onFullBoardChange(!fullBoard)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              {fullBoard ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              <span className="hidden sm:inline">{fullBoard ? "Exit Full Board" : "Full Board"}</span>
            </button>
            <button
              type="button"
              disabled={columns.length >= MAX_KANBAN_COLUMNS}
              title={columns.length >= MAX_KANBAN_COLUMNS ? "Maximum of 10 statuses reached." : undefined}
              onClick={() => setAddStatusOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Add Status
            </button>
            <button
              type="button"
              disabled={!canCreateTicket}
              title={!canCreateTicket ? "Disabled by Admin (403)" : undefined}
              onClick={() => onNewTicket({ iterationId: selectedIterationId })}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} aria-hidden="true" />
              New Ticket
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-48 flex-1 sm:flex-none">
              <span className="sr-only">Search board tickets</span>
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Filter board tickets..."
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

          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => trackRef.current?.scrollBy({ left: -320, behavior: "smooth" })}
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                aria-label="Scroll board left"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => trackRef.current?.scrollBy({ left: 320, behavior: "smooth" })}
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                aria-label="Scroll board right"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100 sm:w-36" role="progressbar" aria-label="Sprint completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion}>
                <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${completion}%` }} />
              </div>
              <p className="whitespace-nowrap text-xs font-medium text-slate-600">
                {doneCount}/{scopedTickets.length} Done ({completion}%)
              </p>
            </div>
          </div>
        </div>
      </section>

      <div
        ref={trackRef}
        className="flex w-full flex-row flex-nowrap items-start gap-4 overflow-x-auto overflow-y-hidden pb-3"
        aria-label="Kanban status columns"
      >
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            columns={columns}
            tickets={boardTickets.filter((ticket) => ticket.status === column.id)}
            users={users}
            onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
            onStatusChange={onStatusChange}
            onQuickAdd={(status) => onNewTicket({ status, iterationId: selectedIterationId })}
            onRemoveStatus={setPendingRemoval}
            canCreateTicket={canCreateTicket}
          />
        ))}
      </div>
      <p className="sr-only">
        Columns: {columns.map((column) => column.label).join(", ")}.
      </p>
      {addStatusOpen && (
        <AddStatusModal
          columns={columns}
          onClose={() => setAddStatusOpen(false)}
          onSubmit={async (values) => {
            if (await onAddStatus(values)) setAddStatusOpen(false);
          }}
        />
      )}
      {pendingRemoval && (
        <ConfirmModal
          title={`Remove "${pendingRemoval.label}" status?`}
          message="Tickets in this status will be reassigned to To Do. This action cannot be undone."
          confirmLabel="Remove Status"
          destructive
          onCancel={() => setPendingRemoval(null)}
          onConfirm={async () => {
            await onRemoveStatus(pendingRemoval.id);
            setPendingRemoval(null);
          }}
        />
      )}
      {selectedTicket && (
        <Modal
          labelledBy="kanban-ticket-details-title"
          onClose={() => setSelectedTicketId(null)}
          panelClassName="max-w-2xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                  {selectedTicket.code}
                </span>
                <TypeBadge type={selectedTicket.type} />
                <PriorityBadge priority={selectedTicket.priority} />
                <StatusBadge status={selectedTicket.status} columns={columns} />
              </div>
              <h2 id="kanban-ticket-details-title" className="text-xl font-bold tracking-tight text-slate-900">
                {selectedTicket.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTicketId(null)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close ticket details"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <section aria-labelledby="kanban-ticket-description-heading">
              <h3 id="kanban-ticket-description-heading" className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h3>
              <p className={`whitespace-pre-wrap text-sm leading-6 ${selectedTicket.description ? "text-slate-700" : "italic text-slate-400"}`}>
                {selectedTicket.description || "No description provided."}
              </p>
            </section>

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-600">
                Status
                <select
                  value={selectedTicket.status}
                  onChange={(event) => onStatusChange(selectedTicket, event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                >
                  {columns.map((column) => (
                    <option key={column.id} value={column.id}>{column.label}</option>
                  ))}
                </select>
              </label>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Assignee</span>
                  <span className="font-medium text-slate-800">
                    {selectedTicketAssignee?.name ?? <span className="italic text-slate-400">Unassigned</span>}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Sprint Folder</span>
                  <span className="font-medium text-slate-800">
                    {selectedTicketIteration?.name ?? "Backlog"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Record ID</span>
                  <span className="font-mono font-medium text-slate-700">#{selectedTicket.id}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-medium text-slate-500">Created At</p>
                <p className="mt-1 text-slate-700">{formatTimestamp(selectedTicket.createdAt)}</p>
              </div>
              <div>
                <p className="font-medium text-slate-500">Updated At</p>
                <p className="mt-1 text-slate-700">{formatTimestamp(selectedTicket.updatedAt)}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setSelectedTicketId(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
