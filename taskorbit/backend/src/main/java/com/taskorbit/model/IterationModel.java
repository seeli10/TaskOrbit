package com.taskorbit.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Data classes for the "Iterations" section (sprint folders). */
public final class IterationModel {

    private IterationModel() {}

    /** A sprint folder. Tickets with iterationId = null are in the Backlog. */
    public record Iteration(
            long id,
            String name,
            LocalDate startDate,
            LocalDate endDate,
            String description
    ) {}

    /** Body for creating (POST) or editing (PUT) a sprint folder. */
    public record IterationRequest(
            @NotBlank(message = "Enter a sprint folder name.") String name,
            @NotNull(message = "Choose both a start date and an end date.") LocalDate startDate,
            @NotNull(message = "Choose both a start date and an end date.") LocalDate endDate,
            String description
    ) {}
}
