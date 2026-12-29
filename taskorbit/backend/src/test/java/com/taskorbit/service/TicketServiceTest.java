package com.taskorbit.service;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.model.BoardModel.TicketRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @InjectMocks
    private TicketService ticketService;

    @Test
    void validTicket_getsSeriesCode() {
        int year = LocalDate.now().getYear();
        TicketRequest request = new TicketRequest("Fix bug", "", "DEFECT", "HIGH", "TODO", null, null);
        when(ticketRepository.nextTicketNumber(year)).thenReturn(1);

        ticketService.createTicket(request);

        verify(ticketRepository).create(request, String.format("B%02d#001", year % 100));
    }

    @Test
    void counterNumber_isUsedAsIs_soDeletedNumbersAreNotReused() {
        int year = LocalDate.now().getYear();
        TicketRequest request = new TicketRequest("Fix bug", "", "DEFECT", "HIGH", "TODO", null, null);
        // counter is already at 4 (e.g. ticket 003 was deleted), next must be 004
        when(ticketRepository.nextTicketNumber(year)).thenReturn(4);

        ticketService.createTicket(request);

        verify(ticketRepository).create(request, String.format("B%02d#004", year % 100));
    }

    @Test
    void ticketCode_format() {
        assertEquals("B26#001", ticketService.generateTicketCode(2026, 1));
        assertEquals("B26#042", ticketService.generateTicketCode(2026, 42));
        assertEquals("B27#001", ticketService.generateTicketCode(2027, 1));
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