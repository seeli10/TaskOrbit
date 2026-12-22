import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import LoadingState from "../common/LoadingState.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import StatusBadge from "../common/StatusBadge.jsx";

function formatDueDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function TaskTable({
  tasks,
  onSelectTask,
  compact = false,
  loading = false,
  error = "",
  onRetry,
}) {
  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!tasks.length) {
    return (
      <EmptyState
        title="No matching tasks"
        message="Try adjusting your search or filters to see demo tasks."
      />
    );
  }

  return (
    <div
      className={`task-table-wrap${compact ? " is-compact" : ""}`}
      role={compact ? undefined : "region"}
      aria-label={compact ? undefined : "Read-only local example tasks"}
      tabIndex={compact ? undefined : 0}
    >
      <table className="task-table">
        <caption className="visually-hidden">
          {compact
            ? "Recent task preview with task IDs and summaries in separate columns"
            : "Read-only local example tasks"}
        </caption>
        <colgroup>
          <col className="task-col-id" />
          <col className="task-col-summary" />
          {!compact && <col className="task-col-type" />}
          <col className="task-col-priority" />
          <col className="task-col-status" />
          {!compact && <col className="task-col-date" />}
          <col className="task-col-action" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Task ID</th>
            <th scope="col">Task Summary</th>
            {!compact && <th scope="col">Type</th>}
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            {!compact && <th scope="col">Due Date</th>}
            <th scope="col">Details</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              className="task-table-row"
              onClick={() => onSelectTask(task)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectTask(task);
                }
              }}
              tabIndex={0}
              aria-label={`View ${task.id}: ${task.title}`}
            >
              <td className="task-id-cell">
                <span className="task-id">{task.id}</span>
              </td>
              <td className="task-summary-cell">
                <span className="task-summary" title={task.title}>
                  {task.title}
                </span>
              </td>
              {!compact && (
                <td>
                  <span className="task-type-chip">{task.type}</span>
                </td>
              )}
              <td>
                <PriorityBadge priority={task.priority} />
              </td>
              <td>
                <StatusBadge status={task.status} />
              </td>
              {!compact && <td>{formatDueDate(task.dueDate)}</td>}
              <td>
                <button
                  className="task-details-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectTask(task);
                  }}
                  type="button"
                  aria-label={`View details for ${task.id}: ${task.title}`}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
