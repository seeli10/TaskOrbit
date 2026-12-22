package com.taskorbit.model;

/** "Trackers" section: a tracker (ticket type) and how many tickets use it. */
public record TrackerModel(
        String name,        // STORY / DEFECT / FEATURE / TASK
        int ticketCount
) {}
