import { useRef, useState } from "react";
import { Inbox, Plus, Trash2 } from "lucide-react";
import TicketCard from "./TicketCard.jsx";
import { KANBAN_COLOR_STYLES } from "../data/mockData.js";

export default function KanbanColumn({
  column,
  tickets,
  users,
  columns,
  onSelectTicket,
  onStatusChange,
  onQuickAdd,
  onRemoveStatus,
  canCreateTicket,
}) {
  const [dragDepth, setDragDepth] = useState(0);
  const dragDepthRef = useRef(0);
  const dragOver = dragDepth > 0;
  const style = KANBAN_COLOR_STYLES[column.color] ?? KANBAN_COLOR_STYLES.slate;

  function onDragEnter(event) {
    event.preventDefault();
    dragDepthRef.current += 1;
    setDragDepth(dragDepthRef.current);
  }

  function onDragLeave() {
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    setDragDepth(dragDepthRef.current);
  }

  function onDrop(event) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(id) && id > 0) onStatusChange(id, column.id);
    dragDepthRef.current = 0;
    setDragDepth(0);
  }

  return (
    <section
      data-column-id={column.id}
      onDragEnter={onDragEnter}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`kanban-col flex max-h-[calc(100vh-220px)] min-h-[520px] w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-slate-100/90 ${style.top} ${dragOver ? "drag-over" : ""}`}
      aria-label={`${column.label} column`}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/65 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`size-2 rounded-full ${style.dot}`} aria-hidden="true" />
          <h2 className="truncate text-sm font-semibold text-slate-800">{column.label}</h2>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${style.count}`}>{tickets.length}</span>
        </div>
        <div className="flex items-center gap-1">
          {!column.locked && (
            <button
              type="button"
              onClick={() => onRemoveStatus(column)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Remove ${column.label} status`}
              title={`Remove ${column.label} status`}
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            disabled={!canCreateTicket}
            title={!canCreateTicket ? "Disabled by Admin (403)" : undefined}
            onClick={() => onQuickAdd(column.id)}
            className="rounded-md p-1 text-slate-500 transition hover:bg-white hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Add ticket to ${column.label}`}
            title={`Add ticket to ${column.label}`}
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="drop-indicator mx-3.5 mt-3 rounded-lg border border-dashed border-blue-300 bg-blue-50 px-3 py-2 text-center text-xs font-medium text-blue-700">
        Release to move to {column.label}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        {tickets.length ? (
          tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              users={users}
              columns={columns}
              onSelect={onSelectTicket}
              onStatusChange={(selectedTicket, nextStatus) =>
                onStatusChange(selectedTicket.id, nextStatus)
              }
            />
          ))
        ) : (
          <div className="flex min-h-[140px] flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/40 px-4 text-center text-xs text-slate-400">
            {dragOver ? (
              "Drop ticket here"
            ) : (
              <>
                <Inbox size={24} className="text-slate-300" aria-hidden="true" />
                <span>No tickets here yet</span>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
