export function filterTasks(tasks, filters) {
  const search = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      !search ||
      task.id.toLowerCase().includes(search) ||
      task.title.toLowerCase().includes(search);

    return (
      matchesSearch &&
      (!filters.status || task.status === filters.status) &&
      (!filters.priority || task.priority === filters.priority) &&
      (!filters.type || task.type === filters.type)
    );
  });
}
