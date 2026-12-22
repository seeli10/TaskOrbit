import { useRef } from "react";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { Avatar, TypeBadge } from "./Badges.jsx";
import { STATUSES, STATUS_LABELS } from "../data/mockData.js";

const priorityAccent = {
  HIGH: "border-l-rose-500",
  MEDIUM: "border-l-amber-400",
  LOW: "border-l-slate-300",
};

const priorityText = {
  HIGH: "text-rose-700",
  MEDIUM: "text-amber-700",
  LOW: "text-slate-500",
};

export default function TicketCard({
  ticket,
  users,
  onSelect,
  onStatusChange,
}) {
  const suppressClickRef = useRef(false);
  const assignee = users.find((user) => user.id === ticket.assignedToId);
  const currentIndex = STATUSES.indexOf(ticket.status);

  function changeStatus(event, status) {
    event.stopPropagation();
    onStatusChange(ticket, status);
  }

  return (
    <article
      draggable
      tabIndex={0}
      onClick={() => {
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          return;
        }
        onSelect(ticket);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(ticket);
        }
      }}
      onDragStart={(event) => {
        suppressClickRef.current = true;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(ticket.id));
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 250);
      }}
      className={`group cursor-pointer rounded-xl border border-slate-200 border-l-4 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-500 ${priorityAccent[ticket.priority] ?? "border-l-slate-300"}`}
      aria-label={`${ticket.code}: ${ticket.title}, ${STATUS_LABELS[ticket.status]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1 text-xs">
          <GripVertical size={15} className="shrink-0 cursor-grab text-slate-400 active:cursor-grabbing" aria-label="Drag to change status" />
          <span className="truncate font-mono font-bold text-blue-700">{ticket.code}</span>
        </div>
        <span className={`shrink-0 text-[10px] font-bold tracking-wide ${priorityText[ticket.priority] ?? "text-slate-500"}`}>
          {ticket.priority}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900">
        {ticket.title}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <TypeBadge type={ticket.type} />
        {assignee ? (
          <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-slate-600" title={assignee.name}>
            <Avatar user={assignee} className="size-5 text-[9px]" />
            <span className="max-w-20 truncate">{assignee.name.split(/\s+/)[0]}</span>
          </span>
        ) : (
          <span className="text-[11px] italic text-slate-400">Unassigned</span>
        )}
      </div>
      <div
        className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={(event) => changeStatus(event, STATUSES[currentIndex - 1])}
          disabled={currentIndex <= 0}
          className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={`Move ${ticket.code} to previous status`}
        >
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        <label className="sr-only" htmlFor={`status-${ticket.id}`}>Status for {ticket.code}</label>
        <select
          id={`status-${ticket.id}`}
          value={ticket.status}
          onChange={(event) => onStatusChange(ticket, event.target.value)}
          className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 outline-none focus:border-blue-500"
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>{STATUS_LABELS[status]}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={(event) => changeStatus(event, STATUSES[currentIndex + 1])}
          disabled={currentIndex >= STATUSES.length - 1}
          className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={`Move ${ticket.code} to next status`}
        >
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
