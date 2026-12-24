import { Archive, CalendarDays, Folder, FolderOpen, FolderPlus } from "lucide-react";
import { formatIterationDate } from "../components/FolderTicketList.jsx";
import FolderTicketList from "../components/FolderTicketList.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";

function dateWindow(iteration) {
  return `${formatIterationDate(iteration.startDate)} → ${formatIterationDate(iteration.endDate)}`;
}

export default function IterationPage({
  tickets,
  users,
  iterations,
  columns,
  selectedIterationId,
  onSelectIteration,
  onNewIteration,
  onEditIteration,
  onMoveTicket,
  onSelectTicket,
  onOpenBoard,
  canCreateEditSprint,
  canMoveSprint,
  loading = false,
  error = null,
  onRetry,
}) {
  const currentIteration =
    iterations.find((iteration) => iteration.id === selectedIterationId) ?? null;
  const folderTickets = tickets.filter(
    (ticket) => ticket.iterationId === (currentIteration?.id ?? null),
  );
  const backlogCount = tickets.filter((ticket) => ticket.iterationId === null).length;
  const countsByIteration = new Map(
    iterations.map((iteration) => [
      iteration.id,
      tickets.filter((ticket) => ticket.iterationId === iteration.id).length,
    ]),
  );

  if (loading) {
    return <LoadingState label="Loading sprint folders..." />;
  }
  if (error) {
    return (
      <ErrorState
        title="Unable to load sprint folders"
        message={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Iterations &amp; Backlog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize tickets into sprint folders or keep them in the virtual Backlog.
          </p>
        </div>
        <button
          type="button"
          disabled={!canCreateEditSprint}
          title={!canCreateEditSprint ? "Sprint editing restricted by Admin" : undefined}
          onClick={onNewIteration}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FolderPlus size={16} aria-hidden="true" />
          New Sprint Folder
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <aside className="space-y-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-4" aria-label="Sprint folders">
          <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Virtual Folder
          </p>
          <button
            type="button"
            onClick={() => onSelectIteration(null)}
            aria-current={currentIteration === null ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
              currentIteration === null
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-transparent text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Archive size={17} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Backlog</span>
              <span className="block text-xs opacity-70">iterationId: null</span>
            </span>
            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
              currentIteration === null ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
            }`}>{backlogCount}</span>
          </button>

          <p className="px-2 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Sprint Folders
          </p>
          {iterations.length ? (
            iterations.map((iteration) => {
              const active = currentIteration?.id === iteration.id;
              return (
                <button
                  type="button"
                  key={iteration.id}
                  onClick={() => onSelectIteration(iteration.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-transparent text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Folder size={17} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{iteration.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs opacity-70">
                      <CalendarDays size={12} aria-hidden="true" />
                      {dateWindow(iteration)}
                    </span>
                  </span>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                  }`}>{countsByIteration.get(iteration.id) ?? 0}</span>
                </button>
              );
            })
          ) : (
            <p className="px-3 py-3 text-xs text-slate-500">No sprint folders yet.</p>
          )}
        </aside>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8" aria-labelledby="folder-heading">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {currentIteration ? (
                  <Folder size={18} className="shrink-0 text-blue-600" aria-hidden="true" />
                ) : (
                  <Archive size={18} className="shrink-0 text-blue-600" aria-hidden="true" />
                )}
                <h2 id="folder-heading" className="truncate text-base font-semibold text-slate-900">
                  {currentIteration?.name ?? "Backlog"}
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {folderTickets.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {currentIteration
                  ? `${dateWindow(currentIteration)}${currentIteration.description ? ` · ${currentIteration.description}` : ""}`
                  : "Unscheduled tickets without a sprint folder."}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {currentIteration && (
                <button
                  type="button"
                  disabled={!canCreateEditSprint}
                  title={!canCreateEditSprint ? "Sprint editing restricted by Admin" : undefined}
                  onClick={() => onEditIteration(currentIteration)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Edit Sprint
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenBoard(currentIteration?.id ?? null)}
                className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
              >
                Open in Kanban
              </button>
            </div>
          </div>

          {folderTickets.length ? (
            <FolderTicketList
              tickets={folderTickets}
              users={users}
              iterations={iterations}
              columns={columns}
              canMoveSprint={canMoveSprint}
              onMove={onMoveTicket}
              onSelectTicket={onSelectTicket}
            />
          ) : (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="mb-3 grid size-11 place-items-center rounded-full bg-slate-100 text-slate-500">
                <FolderOpen size={20} aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-slate-800">This folder is empty</h3>
              <p className="mt-1 text-sm text-slate-500">
                Move tickets here from another folder to organize your work.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
