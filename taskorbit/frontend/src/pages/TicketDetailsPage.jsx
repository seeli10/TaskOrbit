import { ArrowLeft, Columns3, LockKeyhole, Pencil } from "lucide-react";
import { PriorityBadge, StatusBadge, TypeBadge } from "../components/Badges.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";

function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export default function TicketDetailsPage({
  ticket,
  users,
  iterations,
  columns,
  onBack,
  onEdit,
  onOpenBoard,
  onStatusChange,
  onIterationChange,
  canEditTicket,
  canMoveSprint,
  loading = false,
  error = null,
  onRetry,
}) {
  if (loading) {
    return <LoadingState label="Loading ticket details..." />;
  }
  if (error) {
    return (
      <ErrorState
        title="Unable to load ticket details"
        message={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
      />
    );
  }
  if (!ticket) {
    return (
      <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-slate-500">404</p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Ticket not found</h1>
        <p className="mt-2 text-sm text-slate-500">This ticket may have been removed or is no longer available.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Trackers
        </button>
      </section>
    );
  }

  const assignee = users.find((user) => user.id === ticket.assignedToId);
  const iteration = iterations.find((item) => item.id === ticket.iterationId);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-600 transition hover:text-blue-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Trackers
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenBoard(ticket.iterationId)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Columns3 size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Open in Kanban</span>
            <span className="sm:hidden">Kanban</span>
          </button>
          <button
            type="button"
            disabled={!canEditTicket}
            title={!canEditTicket ? "Read-only: Edit authority disabled by Admin" : undefined}
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil size={15} aria-hidden="true" />
            Edit Ticket
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">{ticket.code}</span>
            <TypeBadge type={ticket.type} />
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} columns={columns} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{ticket.title}</h1>
          <section aria-labelledby="ticket-description-heading">
            <h2 id="ticket-description-heading" className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Description</h2>
            <p className={`whitespace-pre-wrap text-sm leading-6 ${ticket.description ? "text-slate-700" : "italic text-slate-400"}`}>
              {ticket.description || "No description provided."}
            </p>
          </section>
          <div className="grid gap-4 border-t border-slate-100 pt-5 text-xs sm:grid-cols-2">
            <div>
              <p className="font-medium text-slate-500">Created At</p>
              <p className="mt-1.5 text-slate-700">{formatTimestamp(ticket.createdAt)}</p>
            </div>
            <div>
              <p className="font-medium text-slate-500">Updated At</p>
              <p className="mt-1.5 text-slate-700">{formatTimestamp(ticket.updatedAt)}</p>
            </div>
          </div>
        </article>

        <aside className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="ticket-controls-heading">
          <h2 id="ticket-controls-heading" className="text-base font-semibold text-slate-900">Ticket Controls</h2>
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select
              value={ticket.status}
              onChange={(event) => onStatusChange(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            >
              {columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Sprint Folder
            <select
              value={ticket.iterationId ?? ""}
              disabled={!canMoveSprint}
              onChange={(event) => onIterationChange(event.target.value === "" ? null : Number(event.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="">Backlog</option>
              {iterations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {!canMoveSprint && (
              <span className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500">
                <LockKeyhole size={12} aria-hidden="true" />
                Sprint move restricted by Admin
              </span>
            )}
          </label>
          <dl className="space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">Assignee</dt>
              <dd className="text-right font-medium text-slate-800">{assignee?.name ?? <span className="italic text-slate-400">Unassigned</span>}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">Record ID</dt>
              <dd className="font-mono text-xs font-medium text-slate-700">#{ticket.id}</dd>
            </div>
            {iteration && (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Sprint Window</dt>
                <dd className="text-right text-xs font-medium text-slate-700">
                  {formatDate(iteration.startDate)} → {formatDate(iteration.endDate)}
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </div>
  );
}
