package com.taskorbit.service;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock TicketRepository ticketRepository;
    @InjectMocks TicketService ticketService;

    @Test
    void createTicket_usesDefaults() {
        when(ticketRepository.findAll()).thenReturn(List.of());
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(i -> i.getArgument(0));
        TicketRequest request = new TicketRequest("  Login bug ", null, null, null, null, 2L, null);

        Ticket t = ticketService.createTicket(request);

        assertEquals("Login bug", t.title());
        assertEquals("STORY", t.type());
        assertEquals("MEDIUM", t.priority());
        assertEquals("TODO", t.status());
        assertEquals("TKT-001", t.code());
    }

    @Test
    void createTicket_blankTitle_throws() {
        TicketRequest request = new TicketRequest("   ", null, null, null, null, null, null);

        assertThrows(IllegalArgumentException.class, () -> ticketService.createTicket(request));
    }

    @Test
    void updateTicketStatus_normalisesAndSaves() {
        Ticket existing = new Ticket(1L, "TKT-001", "T", "", "TASK", "LOW", "TODO", null, null);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(i -> i.getArgument(0));

        Ticket t = ticketService.updateTicketStatus(1L, "in progress");

        assertEquals("IN_PROGRESS", t.status());
    }
}