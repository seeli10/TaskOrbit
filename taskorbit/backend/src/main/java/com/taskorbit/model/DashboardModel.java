package com.taskorbit.model;

import java.time.LocalDate;

/** Data classes for the "Dashboard" section. */
public final class DashboardModel {

    private DashboardModel() {}

    /** Current sprint for SprintCard (it reads name, goal, startDate, endDate). */
    public record SprintSummary(
            String name,
            String goal,
            LocalDate startDate,
            LocalDate endDate
    ) {}

    /** One stat card: label ("To Do"), count and percentage of all tickets. */
    public record TaskStat(
            String label,
            int value,
            int percentage
    ) {}
}
