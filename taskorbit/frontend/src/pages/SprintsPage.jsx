import BackendNotice from "../components/common/BackendNotice.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import SprintCard from "../components/dashboard/SprintCard.jsx";
import TaskDistribution from "../components/dashboard/TaskDistribution.jsx";
import { demoCurrentSprint, demoSprintHistory } from "../data/demoSprints.js";
import { demoTasks } from "../data/demoTasks.js";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function SprintsPage({ tasks = demoTasks }) {
  const currentTasks = tasks.filter(
    (task) => task.sprintId === demoCurrentSprint.id,
  );
  const completedTasks = currentTasks.filter(
    (task) => task.status === "Done",
  ).length;
  const pendingTasks = currentTasks.length - completedTasks;

  return (
    <div className="sprints-page">
      <div className="page-heading">
        <div>
          <p className="section-kicker">ITERATION PLANNING</p>
          <h1>My sprints</h1>
          <p className="page-subtitle">
            Sprint timeline and delivery progress.
          </p>
        </div>
        <span className="demo-tag page-demo-tag">DEMO DATA</span>
      </div>

      <BackendNotice />

      <section className="current-sprint-section" aria-labelledby="sprint-timeline">
        <div className="section-title-row">
          <div>
            <p className="section-kicker">IN PROGRESS</p>
            <h2 id="sprint-timeline">Current sprint</h2>
          </div>
          <span className="sprint-period">
            {formatDate(demoCurrentSprint.startDate)} –{" "}
            {formatDate(demoCurrentSprint.endDate)}
          </span>
        </div>
        <div className="sprint-page-grid">
          <SprintCard sprint={demoCurrentSprint} tasks={currentTasks} />
          <TaskDistribution tasks={currentTasks} />
        </div>
        <div className="sprint-totals" aria-label="Current sprint task totals">
          <div>
            <span className="sprint-total-mark completed" aria-hidden="true" />
            <span>Completed</span>
            <strong>{completedTasks}</strong>
          </div>
          <div>
            <span className="sprint-total-mark pending" aria-hidden="true" />
            <span>Remaining</span>
            <strong>{pendingTasks}</strong>
          </div>
          <div>
            <span>Total sprint tasks</span>
            <strong>{currentTasks.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel sprint-history" aria-labelledby="sprint-history-title">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">PAST ITERATIONS</p>
            <h2 id="sprint-history-title">Sprint history</h2>
          </div>
          <span className="demo-tag">DEMO</span>
        </div>
        <div className="history-list">
          {demoSprintHistory.map((sprint) => {
            const progress = Math.round(
              (sprint.completedTasks / sprint.totalTasks) * 100,
            );
            return (
              <article className="history-item" key={sprint.id}>
                <div className="history-item-main">
                  <span className="history-sprint-id">{sprint.id}</span>
                  <h3>{sprint.name}</h3>
                  <p>
                    {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
                  </p>
                </div>
                <div className="history-progress">
                  <div className="history-progress-copy">
                    <span>
                      {sprint.completedTasks}/{sprint.totalTasks} tasks complete
                    </span>
                    <strong>{progress}%</strong>
                  </div>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={`${sprint.name} completion`}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={progress}
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <StatusBadge status="Done" />
              </article>
            );
          })}
        </div>
        <p className="data-caption">
          Sprint history is sample content and will be replaced by sprint API data.
        </p>
      </section>
    </div>
  );
}
