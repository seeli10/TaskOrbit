import { useEffect } from "react";
import PriorityBadge from "../common/PriorityBadge.jsx";
import StatusBadge from "../common/StatusBadge.jsx";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function TaskDetailsDialog({ task, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-heading">
          <div>
            <span className="section-kicker">READ-ONLY LOCAL EXAMPLE</span>
            <h2 id="task-dialog-title">Task details</h2>
          </div>
          <button
            className="icon-button dialog-close"
            onClick={onClose}
            type="button"
            aria-label="Close task details"
          >
            ×
          </button>
        </div>
        <dl className="task-detail-grid">
          <div>
            <dt>Task ID</dt>
            <dd className="task-id">{task.id}</dd>
          </div>
          <div className="task-detail-summary">
            <dt>Task Summary</dt>
            <dd>{task.title}</dd>
          </div>
          <div>
            <dt>Task Type</dt>
            <dd>{task.type}</dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd>
              <PriorityBadge priority={task.priority} />
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={task.status} />
            </dd>
          </div>
          <div>
            <dt>Due Date</dt>
            <dd>{formatDate(task.dueDate)}</dd>
          </div>
        </dl>
        <p className="dialog-demo-note">
          Read-only local example. No changes are saved or sent to the backend.
        </p>
      </section>
    </div>
  );
}
