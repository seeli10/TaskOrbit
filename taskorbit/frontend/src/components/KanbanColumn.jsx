import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import TicketCard from "./TicketCard.jsx";
import { STATUS_LABELS } from "../data/mockData.js";

const columnStyles = {
  TODO: {
    top: "border-t-slate-400",
    dot: "bg-slate-500",
    count: "bg-slate-100 text-slate-700",
  },
  IN_PROGRESS: {
    top: "border-t-blue-500",
    dot: "bg-blue-600",
    count: "bg-blue-50 text-blue-700",
  },
  TESTING: {
    top: "border-t-amber-500",
    dot: "bg-amber-500",
    count: "bg-amber-50 text-amber-700",
  },
  DONE: {
    top: "border-t-emerald-500",
    dot: "bg-emerald-600",
    count: "bg-emerald-50 text-emerald-700",
  },
};

export default function KanbanColumn({
  status,
  tickets,
  users,
  onSelectTicket,
  onStatusChange,
  onQuickAdd,
}) {
  const [dragOver, setDragOver] = useState(false);
  const dragDepthRef = useRef(0);
  const style = columnStyles[status];

  function onDragEnter(event) {
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragOver(true);
  }

  function onDragLeave() {
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragOver(false);
  }

  function onDrop(event) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(id) && id > 0) onStatusChange(id, status);
    dragDepthRef.current = 0;
    setDragOver(false);
  }

  return (
    <section
      onDragEnter={onDragEnter}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setDragOver(true);
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-slate-100/90 transition-colors ${style.top} ${
        dragOver ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20" : ""
      }`}
      aria-label={`${STATUS_LABELS[status]} column`}
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/60 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`size-2 rounded-full ${style.dot}`} aria-hidden="true" />
          <h2 className="truncate text-sm font-semibold text-slate-800">{STATUS_LABELS[status]}</h2>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${style.count}`}>{tickets.length}</span>
        </div>
        <button
          type="button"
          onClick={onQuickAdd}
          className="rounded-md p-1 text-slate-500 transition hover:bg-white hover:text-blue-700"
          aria-label={`Add ticket to ${STATUS_LABELS[status]}`}
          title={`Add ticket to ${STATUS_LABELS[status]}`}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      {dragOver && (
        <div className="mx-3.5 mt-3 rounded-lg border border-dashed border-blue-300 bg-blue-50 px-3 py-2 text-center text-xs font-medium text-blue-700">
          Release to move to {STATUS_LABELS[status]}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        {tickets.length ? (
          tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              users={users}
              onSelect={onSelectTicket}
              onStatusChange={(selectedTicket, nextStatus) =>
                onStatusChange(selectedTicket.id, nextStatus)
              }
            />
          ))
        ) : (
          <div className="flex min-h-[140px] flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/40 px-4 text-center text-xs text-slate-500">
            {dragOver ? "Drop ticket here" : "No tickets in this column"}
          </div>
        )}
      </div>
    </section>
  );
}
