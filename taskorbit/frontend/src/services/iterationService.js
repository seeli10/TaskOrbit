function timestampId(iterations) {
  return iterations.reduce((maxId, iteration) => Math.max(maxId, iteration.id), 0) + 1;
}

export function createIteration(iterations, values) {
  return [
    ...iterations,
    {
      id: timestampId(iterations),
      name: values.name.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      description: values.description.trim(),
    },
  ];
}

export function updateIteration(iterations, id, values) {
  return iterations.map((iteration) =>
    iteration.id === id
      ? {
          ...iteration,
          name: values.name.trim(),
          startDate: values.startDate,
          endDate: values.endDate,
          description: values.description.trim(),
        }
      : iteration,
  );
}
