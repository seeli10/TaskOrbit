import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import LoadingState from "../common/LoadingState.jsx";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function SprintCard({
  sprint,
  tasks,
  loading = false,
  error = "",
  onRetry,
}) {
  const completed = tasks.filter((task) => task.status === "Done").length;
  const total = tasks.length;
  const progress = total ? Math.round((completed / total) * 100) : 0;
  const endDate = new Date(`${sprint.endDate}T00:00:00`);
  const today = new Date();
  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const daysLeft = Math.max(
    0,
    Math.ceil((Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()) - todayUTC) / 86400000),
  );
  const countdown =
    daysLeft === 0
      ? `Ends today · ${formatDate(sprint.endDate)}`
      : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left · ends ${formatDate(sprint.endDate)}`;

  return (
    <section className="panel sprint-card" aria-labelledby="current-sprint-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">SPRINT AT A GLANCE</p>
          <h2 id="current-sprint-title">{sprint.name}</h2>
        </div>
        <span className="sprint-countdown">{countdown}</span>
      </div>

      <p className="sprint-goal">{sprint.goal}</p>
      <div className="sprint-dates">
        <span>{formatDate(sprint.startDate)}</span>
        <span className="sprint-date-line" aria-hidden="true" />
        <span>{formatDate(sprint.endDate)}</span>
      </div>
      {loading ? (
        <LoadingState label="Loading sprint progress" />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : total ? (
        <>
          <div className="sprint-progress-heading">
            <span>Completion</span>
            <strong className="tabular-nums">{progress}%</strong>
          </div>
          <div
            className="sprint-segments"
            role="img"
            aria-label={`${progress}% complete, ${completed} of ${total} tasks`}
            style={{
              gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: total }, (_, index) => (
              <span
                className={index < completed ? "is-complete" : ""}
                key={index}
              />
            ))}
          </div>
          <div className="sprint-counts sprint-counts-summary">
            <strong className="tabular-nums">
              {completed} / {total} completed
            </strong>
            <span>{total - completed} remaining</span>
          </div>
        </>
      ) : (
        <EmptyState
          title="No sprint tasks yet"
          message="Sprint progress will appear when tasks are assigned."
        />
      )}
    </section>
  );
}
