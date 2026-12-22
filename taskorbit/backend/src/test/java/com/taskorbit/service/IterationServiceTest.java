package com.taskorbit.service;

import com.taskorbit.integration.repository.IterationRepository;
import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IterationServiceTest {

    @Mock IterationRepository iterationRepository;
    @InjectMocks IterationService iterationService;

    @Test
    void createIteration_success() {
        when(iterationRepository.save(any(Iteration.class))).thenAnswer(i -> i.getArgument(0));
        IterationRequest request = new IterationRequest(
                "  Sprint 1 ", LocalDate.of(2027, 1, 4), LocalDate.of(2027, 1, 15), null);

        Iteration it = iterationService.createIteration(request);

        assertEquals("Sprint 1", it.name());
        assertEquals("", it.description());
    }

    @Test
    void createIteration_endBeforeStart_throws() {
        IterationRequest request = new IterationRequest(
                "Sprint 1", LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 4), "d");

        assertThrows(IllegalArgumentException.class,
                () -> iterationService.createIteration(request));
    }
}