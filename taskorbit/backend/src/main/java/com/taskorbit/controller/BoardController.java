package com.taskorbit.controller;

import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.MoveRequest;
import com.taskorbit.model.BoardModel.StatusRequest;
import com.taskorbit.model.BoardModel.Store;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketProgress;
import com.taskorbit.model.BoardModel.TicketRequest;
import com.taskorbit.model.BoardModel.UserSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Kanban Board section: tickets + users (for the assignee dropdown / "My Tickets"). */
@RestController
@RequestMapping("/api")
@CrossOrigin
public class BoardController {

    private final Store store;

    public BoardController(Store store) {
        this.store = store;
    }

    // ================= TICKETS =================

    // GET /api/tickets?iterationId=backlog | 2 &priority=HIGH &search=login &assignedToId=1
    // (board, backlog, search box, priority filter, "My Tickets")
    @GetMapping("/tickets")
    public List<Ticket> list(@RequestParam(required = false) String search,
                             @RequestParam(required = false) String status,
                             @RequestParam(required = false) String priority,
                             @RequestParam(required = false) String type,
                             @RequestParam(required = false) Long assignedToId,
                             @RequestParam(required = false) String iterationId) {
        return store.findAll(search, status, priority, type, assignedToId, iterationId);
    }

    // GET /api/tickets/progress?iterationId=backlog  ->  { done, total, percentage }
    @GetMapping("/tickets/progress")
    public TicketProgress progress(@RequestParam(required = false) String iterationId) {
        List<Ticket> tickets = store.findAll(null, null, null, null, null, iterationId);
        int total = tickets.size();
        int done = (int) tickets.stream().filter(t -> "DONE".equals(t.status())).count();
        int percentage = total == 0 ? 0 : Math.round(done * 100f / total);
        return new TicketProgress(done, total, percentage);
    }

    // GET /api/tickets/options  ->  allowed values for the dropdowns
    @GetMapping("/tickets/options")
    public Map<String, Object> options() {
        return Map.of(
                "statuses", BoardModel.STATUSES,
                "statusLabels", BoardModel.STATUS_LABELS,
                "priorities", BoardModel.PRIORITIES,
                "types", BoardModel.TYPES);
    }

    // GET /api/tickets/44
    @GetMapping("/tickets/{id}")
    public ResponseEntity<?> get(@PathVariable long id) {
        return store.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // POST /api/tickets  (New Ticket button, "+" on a column)
    @PostMapping("/tickets")
    public ResponseEntity<?> create(@Valid @RequestBody TicketRequest request) {
        String error = check(request);
        if (error != null) return badRequest(error);
        return ResponseEntity.status(HttpStatus.CREATED).body(store.create(request));
    }

    // PUT /api/tickets/44  (Edit Ticket form)
    @PutMapping("/tickets/{id}")
    public ResponseEntity<?> update(@PathVariable long id, @Valid @RequestBody TicketRequest request) {
        String error = check(request);
        if (error != null) return badRequest(error);
        return store.update(id, request)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // PATCH /api/tickets/44/status  { "status": "IN_PROGRESS" }  (drag & drop, arrows, dropdown)
    @PatchMapping("/tickets/{id}/status")
    public ResponseEntity<?> changeStatus(@PathVariable long id, @Valid @RequestBody StatusRequest request) {
        if (!BoardModel.STATUSES.contains(BoardModel.norm(request.status()))) {
            return badRequest("Status must be one of: " + String.join(", ", BoardModel.STATUSES));
        }
        return store.updateStatus(id, request.status())
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // PATCH /api/tickets/44/iteration  { "iterationId": 2 }  or { "iterationId": null } = Backlog  (Move button)
    @PatchMapping("/tickets/{id}/iteration")
    public ResponseEntity<?> move(@PathVariable long id, @RequestBody MoveRequest request) {
        if (request.iterationId() != null && !store.iterationExists(request.iterationId())) {
            return badRequest("Sprint folder " + request.iterationId() + " does not exist.");
        }
        return store.moveToIteration(id, request.iterationId())
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // DELETE /api/tickets/44
    @DeleteMapping("/tickets/{id}")
    public ResponseEntity<?> delete(@PathVariable long id) {
        if (!store.deleteTicket(id)) return notFound(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Ticket deleted."));
    }

    // ================= USERS =================

    // GET /api/users  ->  Assignee dropdown, avatars (read-only)
    @GetMapping("/users")
    public List<UserSummary> users() {
        return store.users();
    }

    // GET /api/users/me?username=admin  ->  the logged-in user's id (for "My Tickets")
    @GetMapping("/users/me")
    public ResponseEntity<?> me(@RequestParam String username) {
        return store.findUserByUsername(username)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "User '" + username + "' not found.")));
    }

    // ================= helpers =================

    private String check(TicketRequest r) {
        if (!blank(r.type()) && !BoardModel.TYPES.contains(BoardModel.norm(r.type())))
            return "Type must be one of: " + String.join(", ", BoardModel.TYPES);
        if (!blank(r.priority()) && !BoardModel.PRIORITIES.contains(BoardModel.norm(r.priority())))
            return "Priority must be one of: " + String.join(", ", BoardModel.PRIORITIES);
        if (!blank(r.status()) && !BoardModel.STATUSES.contains(BoardModel.norm(r.status())))
            return "Status must be one of: " + String.join(", ", BoardModel.STATUSES);
        if (r.assignedToId() != null && !store.userExists(r.assignedToId()))
            return "User " + r.assignedToId() + " does not exist.";
        if (r.iterationId() != null && !store.iterationExists(r.iterationId()))
            return "Sprint folder " + r.iterationId() + " does not exist.";
        return null;
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private ResponseEntity<?> badRequest(String message) {
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", message));
    }

    private ResponseEntity<?> notFound(long id) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("success", false, "message", "Ticket " + id + " not found."));
    }

    // Turns blank-title / broken-JSON errors (in every controller) into { success:false, message } with 400
    @RestControllerAdvice
    public static class ErrorHandler {

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
            String message = ex.getBindingResult().getFieldErrors().stream()
                    .map(e -> e.getDefaultMessage())
                    .findFirst()
                    .orElse("Invalid request.");
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", message));
        }

        @ExceptionHandler(HttpMessageNotReadableException.class)
        public ResponseEntity<Map<String, Object>> handleBadBody(HttpMessageNotReadableException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Request body is missing or not valid JSON."));
        }
    }
}
