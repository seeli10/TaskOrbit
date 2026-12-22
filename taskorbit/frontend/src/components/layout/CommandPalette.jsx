import { ArrowRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

const destinations = [
  { id: "overview", label: "Overview" },
  { id: "tasks", label: "My tasks" },
  { id: "sprints", label: "My sprints" },
  { id: "profile", label: "My profile" },
];

export default function CommandPalette({
  tasks,
  onClose,
  onNavigate,
  onSelectTask,
}) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return {
      destinations: destinations.filter((destination) =>
        destination.label.toLowerCase().includes(normalizedQuery),
      ),
      tasks: tasks
        .filter(
          (task) =>
            task.id.toLowerCase().includes(normalizedQuery) ||
            task.title.toLowerCase().includes(normalizedQuery),
        )
        .slice(0, 5),
    };
  }, [query, tasks]);

  return (
    <div className="command-backdrop" onMouseDown={onClose}>
      <section
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="visually-hidden" id="command-title">
          Search TaskOrbit
        </h2>
        <div className="command-search">
          <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            autoFocus
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages and tasks..."
            type="search"
            value={query}
            aria-label="Search pages and tasks"
          />
          <button onClick={onClose} type="button" aria-label="Close search">
            Esc
          </button>
        </div>
        <div className="command-results">
          {results.destinations.length > 0 && (
            <div className="command-group">
              <p>GO TO</p>
              {results.destinations.map((destination) => (
                <button
                  className="command-result"
                  key={destination.id}
                  onClick={() => onNavigate(destination.id)}
                  type="button"
                >
                  <span>{destination.label}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {results.tasks.length > 0 && (
            <div className="command-group">
              <p>TASKS</p>
              {results.tasks.map((task) => (
                <button
                  className="command-result command-task-result"
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  type="button"
                >
                  <span>
                    <small>{task.id}</small>
                    {task.title}
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {!results.destinations.length && !results.tasks.length && (
            <p className="command-no-results">No matching pages or tasks.</p>
          )}
        </div>
      </section>
    </div>
  );
}
