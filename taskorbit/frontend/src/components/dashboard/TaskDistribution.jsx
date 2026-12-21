import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import LoadingState from "../common/LoadingState.jsx";
import { taskStatuses } from "../../data/demoTasks.js";

export default function TaskDistribution({
  tasks,
  loading = false,
  error = "",
  onRetry,
}) {
  const distribution = taskStatuses.map((status) => {
    const count = tasks.filter((task) => task.status === status).length;
    return {
      status,
      count,
      percentage: tasks.length ? Math.round((count / tasks.length) * 100) : 0,
    };
  });

  return (
    <section className="panel distribution-panel" aria-labelledby="distribution-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">WORKLOAD</p>
          <h2 id="distribution-title">Task distribution</h2>
        </div>
        <span className="distribution-total">
          {tasks.length} <span>tasks</span>
        </span>
      </div>

      {loading ? (
        <LoadingState label="Loading task distribution" />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : tasks.length ? (
        <div className="distribution-list">
          {distribution.map(({ status, count, percentage }, index) => (
            <div className="distribution-row" key={status}>
              <div className="distribution-meta">
                <span className="distribution-status">
                  <span
                    className={`status-dot status-dot-${status.toLowerCase().replace(" ", "-")}`}
                    aria-hidden="true"
                  />
                  {status}
                </span>
                <strong className="tabular-nums">
                  {count} <span>{percentage}%</span>
                </strong>
              </div>
              <div
                className="distribution-track"
                role="progressbar"
                aria-label={`${status} task distribution`}
                aria-valuemin={0}
                aria-valuemax={tasks.length}
                aria-valuenow={count}
                title={`${status}: ${count} tasks (${percentage}%)`}
              >
                <span
                  className={`distribution-fill fill-${status.toLowerCase().replace(" ", "-")}`}
                  style={{
                    width: `${percentage}%`,
                    animationDelay: `${index * 45}ms`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No task data yet"
          message="Task distribution will appear when tasks are available."
        />
      )}
    </section>
  );
}
