import { useMemo, useState } from "react";
import BackendNotice from "../components/common/BackendNotice.jsx";
import TaskDetailsDialog from "../components/dashboard/TaskDetailsDialog.jsx";
import TaskFilters from "../components/dashboard/TaskFilters.jsx";
import TaskTable from "../components/dashboard/TaskTable.jsx";
import { demoTasks } from "../data/demoTasks.js";
import { filterTasks as applyTaskFilters } from "../utils/filterTasks.js";

export default function TasksPage({ tasks = demoTasks }) {
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    type: "",
  });
  const [selectedTask, setSelectedTask] = useState(null);
  const hasFilters = Object.values(filters).some(Boolean);
  const filteredTasks = useMemo(() => {
    return applyTaskFilters(tasks, filters);
  }, [filters, tasks]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters({ search: "", status: "", priority: "", type: "" });
  }

  return (
    <div className="tasks-page">
      <div className="page-heading">
        <div>
          <p className="section-kicker">WORK QUEUE</p>
          <h1>My tasks</h1>
          <p className="page-subtitle">
            Search and review tasks in this demo workspace.
          </p>
        </div>
        <span className="demo-tag page-demo-tag">DEMO DATA</span>
      </div>

      <BackendNotice />

      <section className="task-list-section" aria-label="Task list">
        <TaskFilters
          filters={filters}
          onChange={updateFilter}
          onClear={clearFilters}
          hasFilters={hasFilters}
        />
        <section className="panel task-list-panel" aria-label="Local examples">
          <div className="panel-heading task-list-heading">
            <div>
              <p className="section-kicker">LOCAL EXAMPLES</p>
              <h2>
                {filteredTasks.length} of {tasks.length} tasks
              </h2>
            </div>
            <span className="task-list-readonly">Read-only demo</span>
          </div>
          <p className="task-priority-contract-note">
            Critical is included as a local example only; it is not part of the
            backend priority contract.
          </p>
          <TaskTable tasks={filteredTasks} onSelectTask={setSelectedTask} />
        </section>
      </section>

      {selectedTask && (
        <TaskDetailsDialog
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
