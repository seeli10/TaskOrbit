import { useState } from "react";
import { ArrowRight } from "lucide-react";
import BackendNotice from "../components/common/BackendNotice.jsx";
import SprintCard from "../components/dashboard/SprintCard.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import TaskDetailsDialog from "../components/dashboard/TaskDetailsDialog.jsx";
import TaskDistribution from "../components/dashboard/TaskDistribution.jsx";
import TaskTable from "../components/dashboard/TaskTable.jsx";
import { demoCurrentSprint } from "../data/demoSprints.js";

export default function DashboardPage({ username, tasks, onNavigate }) {
  const [selectedTask, setSelectedTask] = useState(null);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const sprintTasks = tasks.filter(
    (task) => task.sprintId === demoCurrentSprint.id,
  );
  const totalTasks = tasks.length;
  const statCards = [
    {
      label: "Total assigned tasks",
      value: totalTasks,
      percentage: totalTasks ? 100 : 0,
      tone: "blue",
    },
    {
      label: "To Do",
      value: tasks.filter((task) => task.status === "To Do").length,
      percentage: totalTasks
        ? Math.round((tasks.filter((task) => task.status === "To Do").length / totalTasks) * 100)
        : 0,
      tone: "slate",
    },
    {
      label: "In Progress",
      value: tasks.filter((task) => task.status === "In Progress").length,
      percentage: totalTasks
        ? Math.round((tasks.filter((task) => task.status === "In Progress").length / totalTasks) * 100)
        : 0,
      tone: "indigo",
    },
    {
      label: "Testing",
      value: tasks.filter((task) => task.status === "Testing").length,
      percentage: totalTasks
        ? Math.round((tasks.filter((task) => task.status === "Testing").length / totalTasks) * 100)
        : 0,
      tone: "violet",
    },
    {
      label: "Completed",
      value: tasks.filter((task) => task.status === "Done").length,
      percentage: totalTasks
        ? Math.round((tasks.filter((task) => task.status === "Done").length / totalTasks) * 100)
        : 0,
      tone: "green",
    },
  ];

  return (
    <div className="dashboard-page overview-page">
      <div className="page-heading overview-heading">
        <div>
          <p className="section-kicker">OVERVIEW</p>
          <h1>Welcome back, {username}</h1>
          <p className="page-subtitle">
            A clear view of your tasks and sprint progress.
          </p>
        </div>
        <div className="overview-actions">
          <div className="welcome-date">
            <span>TODAY</span>
            <strong>
              {new Intl.DateTimeFormat("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              }).format(new Date())}
            </strong>
          </div>
          <button
            className="sprint-link"
            onClick={() => onNavigate("sprints")}
            type="button"
          >
            View sprint <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {noticeVisible && (
        <BackendNotice
          username={username}
          dismissible
          onDismiss={() => setNoticeVisible(false)}
        />
      )}

      <section className="stat-grid" aria-label="Task statistics">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <div className="dashboard-insights">
        <TaskDistribution tasks={tasks} />
        <SprintCard sprint={demoCurrentSprint} tasks={sprintTasks} />
      </div>

      <section className="panel recent-tasks-panel" aria-labelledby="recent-tasks-title">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">LATEST UPDATES</p>
            <h2 id="recent-tasks-title">Recent tasks</h2>
          </div>
          <button
            className="view-all-link"
            onClick={() => onNavigate("tasks")}
            type="button"
          >
            View all <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
        <TaskTable
          tasks={tasks.slice(0, 5)}
          onSelectTask={setSelectedTask}
        />
      </section>

      {selectedTask && (
        <TaskDetailsDialog
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
      <p className="overview-footer-note">
        Preview changes stay in this tab and reset when you sign out.
      </p>
    </div>
  );
}
