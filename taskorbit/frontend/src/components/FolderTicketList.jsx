import { useState } from "react";
import { ChevronRight, MoveRight } from "lucide-react";
import { Avatar, StatusBadge, TypeBadge } from "./Badges.jsx";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function TicketRow({ ticket, users, iterations, columns, canMoveSprint, onMove, onSelectTicket }) {
  const [targetId, setTargetId] = useState(
    ticket.iterationId === null ? "" : String(ticket.iterationId),
  );
  const assignee = users.find((user) => user.id === ticket.assignedToId);
  const canMove =
    targetId === ""
      ? ticket.iterationId !== null
      : Number(targetId) !== ticket.iterationId;

  return (
    <div className="flex flex-col gap-3 px-4 py-4 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTicket(ticket)}
            className="font-mono text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            {ticket.code}
          </button>
          <TypeBadge type={ticket.type} />
          <StatusBadge status={ticket.status} columns={columns} />
        </div>
        <button
          type="button"
          onClick={() => onSelectTicket(ticket)}
          className="mt-1.5 block max-w-full truncate text-left text-sm font-semibold text-slate-900 hover:text-blue-700"
        >
          {ticket.title}
          <ChevronRight className="ml-1 inline-block align-[-2px] text-slate-400" size={14} aria-hidden="true" />
        </button>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          {assignee ? (
            <>
              <Avatar user={assignee} className="size-5 text-[9px]" />
              <span>{assignee.name}</span>
            </>
          ) : (
            <span className="italic">Unassigned</span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <label className="sr-only" htmlFor={`move-ticket-${ticket.id}`}>Move {ticket.code} to folder</label>
        <select
          id={`move-ticket-${ticket.id}`}
          value={targetId}
          disabled={!canMoveSprint}
          title={!canMoveSprint ? "Sprint move restricted by Admin" : undefined}
          onChange={(event) => setTargetId(event.target.value)}
          className="min-w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">Backlog</option>
          {iterations.map((iteration) => (
            <option key={iteration.id} value={iteration.id}>{iteration.name}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={!canMoveSprint || !canMove}
          title={!canMoveSprint ? "Sprint move restricted by Admin" : undefined}
          onClick={() => onMove(ticket, targetId === "" ? null : Number(targetId))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <MoveRight size={14} aria-hidden="true" />
          Move
        </button>
      </div>
    </div>
  );
}

export default function FolderTicketList({
  tickets,
  users,
  iterations,
  columns,
  canMoveSprint,
  onMove,
  onSelectTicket,
}) {
  return (
    <div className="divide-y divide-slate-100">
      {tickets.map((ticket) => (
        <TicketRow
          key={ticket.id}
          ticket={ticket}
          users={users}
          iterations={iterations}
          columns={columns}
          canMoveSprint={canMoveSprint}
          onMove={onMove}
          onSelectTicket={onSelectTicket}
        />
      ))}
    </div>
  );
}

export { formatDate as formatIterationDate };
