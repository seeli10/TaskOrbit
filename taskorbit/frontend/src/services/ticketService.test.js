import { describe, expect, it } from "vitest";
import {
  updateTicket,
  updateTicketIteration,
} from "./ticketService.js";

const ticket = {
  id: 12,
  code: "TKT-012",
  title: "Original title",
  description: "Original description",
  type: "STORY",
  priority: "LOW",
  status: "IN_PROGRESS",
  assignedToId: 2,
  iterationId: 3,
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-02T10:00:00.000Z",
};

describe("ticket updates", () => {
  it("edits only editable ticket fields and preserves identity and workflow", () => {
    const updated = updateTicket([ticket], ticket.id, {
      title: "  Updated title  ",
      description: "  Updated description  ",
      type: "FEATURE",
      priority: "HIGH",
      assignedToId: 4,
      status: "DONE",
      iterationId: null,
    })[0];

    expect(updated).toMatchObject({
      id: ticket.id,
      code: ticket.code,
      title: "Updated title",
      description: "Updated description",
      type: "FEATURE",
      priority: "HIGH",
      assignedToId: 4,
      status: ticket.status,
      iterationId: ticket.iterationId,
      createdAt: ticket.createdAt,
    });
    expect(updated.updatedAt).not.toBe(ticket.updatedAt);
    expect(ticket.title).toBe("Original title");
  });

  it("moves a ticket between sprint folders without changing its other fields", () => {
    const updated = updateTicketIteration([ticket], ticket.id, null)[0];

    expect(updated).toMatchObject({
      id: ticket.id,
      code: ticket.code,
      title: ticket.title,
      description: ticket.description,
      type: ticket.type,
      priority: ticket.priority,
      status: ticket.status,
      assignedToId: ticket.assignedToId,
      iterationId: null,
      createdAt: ticket.createdAt,
    });
    expect(updated.updatedAt).not.toBe(ticket.updatedAt);
    expect(ticket.iterationId).toBe(3);
  });
});
