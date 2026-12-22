package com.taskorbit.service;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;

    public TicketService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    public List<Ticket> getTicketsAssignedTo(Long userId) {
        return ticketRepository.findAll().stream()
                .filter(t -> userId != null && userId.equals(t.assignedToId()))
                .toList();
    }

    public Ticket createTicket(TicketRequest request) {
        checkTitle(request);

        Ticket ticket = new Ticket(
                0L,
                nextCode(),
                request.title().trim(),
                text(request.description()),
                pick(request.type(), "STORY", BoardModel.TYPES, "type"),
                pick(request.priority(), "MEDIUM", BoardModel.PRIORITIES, "priority"),
                pick(request.status(), "TODO", BoardModel.STATUSES, "status"),
                request.assignedToId(),
                request.iterationId());
        return ticketRepository.save(ticket);
    }

    public Ticket updateTicket(long id, TicketRequest request) {
        checkTitle(request);
        Ticket old = find(id);

        Ticket updated = new Ticket(
                id,
                old.code(),
                request.title().trim(),
                text(request.description()),
                pick(request.type(), old.type(), BoardModel.TYPES, "type"),
                pick(request.priority(), old.priority(), BoardModel.PRIORITIES, "priority"),
                pick(request.status(), old.status(), BoardModel.STATUSES, "status"),
                request.assignedToId(),
                request.iterationId() == null ? old.iterationId() : request.iterationId());
        return ticketRepository.save(updated);
    }

    public Ticket updateTicketStatus(long id, String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Status is required.");
        }
        String newStatus = pick(status, null, BoardModel.STATUSES, "status");
        Ticket o = find(id);

        return ticketRepository.save(new Ticket(o.id(), o.code(), o.title(), o.description(),
                o.type(), o.priority(), newStatus, o.assignedToId(), o.iterationId()));
    }

    public Ticket updateTicketIteration(long id, Long iterationId) {
        Ticket o = find(id); // iterationId null = Backlog

        return ticketRepository.save(new Ticket(o.id(), o.code(), o.title(), o.description(),
                o.type(), o.priority(), o.status(), o.assignedToId(), iterationId));
    }

    private void checkTitle(TicketRequest request) {
        if (request == null || request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("Enter a ticket title before saving.");
        }
    }

    /** Blank -> fallback. Otherwise normalise ("in progress" -> IN_PROGRESS) and check it is allowed. */
    private String pick(String value, String fallback, List<String> allowed, String label) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String normalised = BoardModel.norm(value);
        if (!allowed.contains(normalised)) {
            throw new IllegalArgumentException("Invalid " + label);
        }
        return normalised;
    }

    private Ticket find(long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
    }

    private String nextCode() {
        int max = 0;
        for (Ticket t : ticketRepository.findAll()) {
            if (t.code() == null) continue;
            String digits = t.code().replaceAll("\\D", "");
            if (!digits.isEmpty()) {
                max = Math.max(max, Integer.parseInt(digits));
            }
        }
        return String.format("TKT-%03d", max + 1);
    }

    private String text(String s) {
        return s == null ? "" : s.trim();
    }
}