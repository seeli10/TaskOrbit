import { apiRequest } from "./apiClient.js";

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

export function listIterations() {
  return apiRequest("/api/iterations");
}

export function createIterationApi(values) {
  return apiRequest("/api/iterations", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateIterationApi(id, values) {
  return apiRequest(`/api/iterations/${id}`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function deleteIterationApi(id) {
  return apiRequest(`/api/iterations/${id}`, {
    method: "DELETE",
  });
}
