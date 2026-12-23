package com.taskorbit.service;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @InjectMocks
    private TicketService ticketService;

    @Test
    void validTicket_isCreated() {
        TicketRequest request = new TicketRequest("Fix bug", "", "DEFECT", "HIGH", "TODO", null, null);
        Ticket saved = new Ticket(1L, "TKT-001", "Fix bug", "", "DEFECT", "HIGH", "TODO", null, null);
        when(ticketRepository.create(request)).thenReturn(saved);

        assertEquals(saved, ticketService.createTicket(request));
    }

    @Test
    void blankTitle_throws() {
        TicketRequest request = new TicketRequest(" ", "", null, null, null, null, null);

        assertThrows(IllegalArgumentException.class, () -> ticketService.createTicket(request));
        verifyNoInteractions(ticketRepository);
    }

    @Test
    void invalidType_throws() {
        TicketRequest request = new TicketRequest("Fix bug", "", "WRONG", null, null, null, null);

        assertThrows(IllegalArgumentException.class, () -> ticketService.createTicket(request));
        verifyNoInteractions(ticketRepository);
    }
}