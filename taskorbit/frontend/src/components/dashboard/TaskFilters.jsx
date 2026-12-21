import { taskPriorities, taskStatuses, taskTypes } from "../../data/demoTasks.js";

export default function TaskFilters({ filters, onChange, onClear, hasFilters }) {
  return (
    <section className="panel task-filters" aria-label="Filter demo tasks">
      <div className="filter-search">
        <label htmlFor="task-search">Search tasks</label>
        <input
          id="task-search"
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="Search title or task ID"
          type="search"
          value={filters.search}
        />
      </div>

      <div className="filter-select">
        <label htmlFor="task-status-filter">Status</label>
        <select
          id="task-status-filter"
          onChange={(event) => onChange("status", event.target.value)}
          value={filters.status}
        >
          <option value="">All statuses</option>
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-select">
        <label htmlFor="task-priority-filter">Priority</label>
        <select
          id="task-priority-filter"
          onChange={(event) => onChange("priority", event.target.value)}
          value={filters.priority}
        >
          <option value="">All priorities</option>
          {taskPriorities.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-select">
        <label htmlFor="task-type-filter">Type</label>
        <select
          id="task-type-filter"
          onChange={(event) => onChange("type", event.target.value)}
          value={filters.type}
        >
          <option value="">All types</option>
          {taskTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <button
        className="clear-filters-button"
        disabled={!hasFilters}
        onClick={onClear}
        type="button"
      >
        Clear filters
      </button>
    </section>
  );
}
