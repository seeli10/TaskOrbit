import { apiRequest } from "./apiClient.js";

const editableFields = [
  "title",
  "description",
  "type",
  "priority",
  "assignedToId",
];

function timestamp() {
  return new Date().toISOString();
}

export function createTicket(tickets, values) {
  const nextId = tickets.reduce((maximum, ticket) => Math.max(maximum, ticket.id), 0) + 1;
  const nextCodeNumber = tickets.reduce((maximum, ticket) => {
    const number = Number(ticket.code.match(/\d+$/)?.[0] ?? 0);
    return Math.max(maximum, number);
  }, 0) + 1;
  const now = timestamp();
  const ticket = {
    id: nextId,
    code: `TKT-${String(nextCodeNumber).padStart(3, "0")}`,
    title: values.title.trim(),
    description: values.description.trim(),
    type: values.type,
    priority: values.priority,
    status: values.status ?? "TODO",
    assignedToId: values.assignedToId,
    iterationId: values.iterationId ?? null,
    createdAt: now,
    updatedAt: now,
  };
  return [...tickets, ticket];
}

export function updateTicket(tickets, id, values) {
  return tickets.map((ticket) => {
    if (ticket.id !== id) return ticket;
    const changes = Object.fromEntries(
      editableFields.map((field) => [field, values[field]]),
    );
    return {
      ...ticket,
      ...changes,
      title: changes.title.trim(),
      description: changes.description.trim(),
      updatedAt: timestamp(),
    };
  });
}

export function updateTicketStatus(tickets, id, status) {
  return tickets.map((ticket) =>
    ticket.id === id
      ? { ...ticket, status, updatedAt: timestamp() }
      : ticket,
  );
}

export function updateTicketIteration(tickets, id, iterationId) {
  return tickets.map((ticket) =>
    ticket.id === id
      ? { ...ticket, iterationId, updatedAt: timestamp() }
      : ticket,
  );
}

export function listTickets() {
  return apiRequest("/api/tickets");
}

export function createTicketApi(values) {
  return apiRequest("/api/tickets", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateTicketApi(id, values) {
  return apiRequest(`/api/tickets/${id}`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function changeTicketStatusApi(id, status) {
  return apiRequest(`/api/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function moveTicketApi(id, iterationId) {
  return apiRequest(`/api/tickets/${id}/iteration`, {
    method: "PATCH",
    body: JSON.stringify({ iterationId }),
  });
}

export function deleteTicketApi(id) {
  return apiRequest(`/api/tickets/${id}`, {
    method: "DELETE",
  });
}
