package com.taskorbit.service;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;

    public TicketService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    public Ticket createTicket(TicketRequest request) {
        if (request == null || request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("Enter a ticket title before saving.");
        }
        check(request.type(), BoardModel.TYPES, "type");
        check(request.priority(), BoardModel.PRIORITIES, "priority");
        check(request.status(), BoardModel.STATUSES, "status");

        int year = LocalDate.now().getYear();
        int number = ticketRepository.nextTicketNumber(year);
        String code = generateTicketCode(year, number);

        return ticketRepository.create(request, code);
    }

    // Example: year 2026, number 1 -> B26#001
    public String generateTicketCode(int year, int number) {
        return String.format("B%02d#%03d", year % 100, number);
    }

    private void check(String value, List<String> allowed, String label) {
        if (value != null && !value.isBlank() && !allowed.contains(BoardModel.norm(value))) {
            throw new IllegalArgumentException("Invalid " + label);
        }
    }
}