package com.taskorbit.controller;

import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.Store;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.DashboardModel.SprintSummary;
import com.taskorbit.model.DashboardModel.TaskStat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Dashboard section. */
@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin
public class DashboardController {

    private final Store store;

    public DashboardController(Store store) {
        this.store = store;
    }

    // GET /api/dashboard/sprint  -> SprintCard (the sprint folder whose dates include today)
    @GetMapping("/sprint")
    public ResponseEntity<?> sprint() {
        return store.activeIteration()
                .<ResponseEntity<?>>map(i -> ResponseEntity.ok(
                        new SprintSummary(i.name(), i.description(), i.startDate(), i.endDate())))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "No sprint folders yet.")));
    }

    // GET /api/dashboard/tasks  -> TaskTable / TaskDistribution
    // Optional filters: ?search=&status=&priority=&type=
    @GetMapping("/tasks")
    public List<Ticket> tasks(@RequestParam(required = false) String search,
                              @RequestParam(required = false) String status,
                              @RequestParam(required = false) String priority,
                              @RequestParam(required = false) String type) {
        return store.findAll(search, status, priority, type, null, null);
    }

    // GET /api/dashboard/summary  -> StatCard (one per status: "To Do", "In Progress", ...)
    @GetMapping("/summary")
    public List<TaskStat> summary() {
        List<Ticket> all = store.findAll(null, null, null, null, null, null);
        int total = all.size();
        return BoardModel.STATUSES.stream()
                .map(s -> {
                    int count = (int) all.stream().filter(t -> s.equals(t.status())).count();
                    int pct = total == 0 ? 0 : Math.round(count * 100f / total);
                    return new TaskStat(BoardModel.STATUS_LABELS.get(s), count, pct);
                })
                .toList();
    }
}
