
package com.taskorbit.controller;

import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.service.TicketService;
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
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class BoardController {

    private final TicketRepository ticketRepository;
    private final TicketService ticketService;
    private final Store store;

    public BoardController(TicketRepository ticketRepository, Store store, TicketService ticketService) {
        this.ticketRepository = ticketRepository;
        this.ticketService = ticketService;
        this.store = store;
    }

    // GET all tickets with filters
    @GetMapping("/tickets")
    public List<Ticket> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long assignedToId,
            @RequestParam(required = false) String iterationId) {

        return ticketRepository.findAll().stream()
                .filter(t -> blank(status) ||
                        t.status().equals(BoardModel.norm(status)))
                .filter(t -> blank(priority) ||
                        t.priority().equals(BoardModel.norm(priority)))
                .filter(t -> blank(type) ||
                        t.type().equals(BoardModel.norm(type)))
                .filter(t -> assignedToId == null ||
                        assignedToId.equals(t.assignedToId()))
                .filter(t -> blank(iterationId) ||
                        (iterationId.equalsIgnoreCase("backlog")
                                ? t.iterationId() == null
                                : iterationId.equals(String.valueOf(t.iterationId()))))
                .filter(t -> blank(search) ||
                        t.title().toLowerCase().contains(search.trim().toLowerCase()) ||
                        t.code().toLowerCase().contains(search.trim().toLowerCase()))
                .toList();
    }

    // GET ticket progress
    @GetMapping("/tickets/progress")
    public TicketProgress progress(
            @RequestParam(required = false) String iterationId) {

        List<Ticket> tickets = list(null, null, null, null, null, iterationId);

        int total = tickets.size();
        int done = (int) tickets.stream()
                .filter(t -> "DONE".equals(t.status()))
                .count();

        int percentage = total == 0
                ? 0
                : Math.round(done * 100f / total);

        return new TicketProgress(done, total, percentage);
    }

    // GET ticket options
    @GetMapping("/tickets/options")
    public Map<String, Object> options() {
        return Map.of(
                "statuses", BoardModel.STATUSES,
                "statusLabels", BoardModel.STATUS_LABELS,
                "priorities", BoardModel.PRIORITIES,
                "types", BoardModel.TYPES
        );
    }

    // GET ticket by ID
    @GetMapping("/tickets/{id}")
    public ResponseEntity<?> get(@PathVariable long id) {
        return ticketRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // CREATE ticket - saves in PostgreSQL
    @PostMapping("/tickets")
    public ResponseEntity<?> create(
            @Valid @RequestBody TicketRequest request) {

        String error = check(request);
        if (error != null) {
            return badRequest(error);
        }

        Ticket ticket = ticketService.createTicket(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(ticket);
    }

    // UPDATE ticket
    @PutMapping("/tickets/{id}")
    public ResponseEntity<?> update(
            @PathVariable long id,
            @Valid @RequestBody TicketRequest request) {

        String error = check(request);
        if (error != null) {
            return badRequest(error);
        }

        Optional<Ticket> existing = ticketRepository.findById(id);

        if (existing.isEmpty()) {
            return notFound(id);
        }

        Ticket old = existing.get();

        TicketRequest updatedRequest = new TicketRequest(
                request.title(),
                request.description(),
                blank(request.type()) ? old.type() : request.type(),
                blank(request.priority()) ? old.priority() : request.priority(),
                blank(request.status()) ? old.status() : request.status(),
                request.assignedToId(),
                request.iterationId() == null
                        ? old.iterationId()
                        : request.iterationId()
        );

        return ticketRepository.update(id, updatedRequest)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // CHANGE ticket status
    @PatchMapping("/tickets/{id}/status")
    public ResponseEntity<?> changeStatus(
            @PathVariable long id,
            @Valid @RequestBody StatusRequest request) {

        String status = BoardModel.norm(request.status());

        if (!BoardModel.STATUSES.contains(status)) {
            return badRequest(
                    "Status must be one of: " +
                    String.join(", ", BoardModel.STATUSES));
        }

        Optional<Ticket> existing = ticketRepository.findById(id);

        if (existing.isEmpty()) {
            return notFound(id);
        }

        Ticket old = existing.get();

        TicketRequest updatedRequest = new TicketRequest(
                old.title(),
                old.description(),
                old.type(),
                old.priority(),
                status,
                old.assignedToId(),
                old.iterationId()
        );

        return ticketRepository.update(id, updatedRequest)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // MOVE ticket to another iteration
    @PatchMapping("/tickets/{id}/iteration")
    public ResponseEntity<?> move(
            @PathVariable long id,
            @RequestBody MoveRequest request) {

        if (request.iterationId() != null &&
                !store.iterationExists(request.iterationId())) {
            return badRequest(
                    "Sprint folder " + request.iterationId() +
                    " does not exist.");
        }

        Optional<Ticket> existing = ticketRepository.findById(id);

        if (existing.isEmpty()) {
            return notFound(id);
        }

        Ticket old = existing.get();

        TicketRequest updatedRequest = new TicketRequest(
                old.title(),
                old.description(),
                old.type(),
                old.priority(),
                old.status(),
                old.assignedToId(),
                request.iterationId()
        );

        return ticketRepository.update(id, updatedRequest)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // DELETE ticket
    @DeleteMapping("/tickets/{id}")
    public ResponseEntity<?> delete(@PathVariable long id) {

        if (!ticketRepository.delete(id)) {
            return notFound(id);
        }

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Ticket deleted."));
    }

    // USERS - existing Store functionality
    @GetMapping("/users")
    public List<UserSummary> users() {
        return store.users();
    }

    @GetMapping("/users/me")
    public ResponseEntity<?> me(@RequestParam String username) {

        return store.findUserByUsername(username)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body(Map.of(
                                        "success", false,
                                        "message", "User '" + username +
                                                "' not found."
                                )));
    }

    // VALIDATION
    private String check(TicketRequest r) {

        if (!blank(r.type()) &&
                !BoardModel.TYPES.contains(BoardModel.norm(r.type()))) {
            return "Type must be one of: " +
                    String.join(", ", BoardModel.TYPES);
        }

        if (!blank(r.priority()) &&
                !BoardModel.PRIORITIES.contains(BoardModel.norm(r.priority()))) {
            return "Priority must be one of: " +
                    String.join(", ", BoardModel.PRIORITIES);
        }

        if (!blank(r.status()) &&
                !BoardModel.STATUSES.contains(BoardModel.norm(r.status()))) {
            return "Status must be one of: " +
                    String.join(", ", BoardModel.STATUSES);
        }

        if (r.assignedToId() != null &&
                !store.userExists(r.assignedToId())) {
            return "User " + r.assignedToId() + " does not exist.";
        }

        if (r.iterationId() != null &&
                !store.iterationExists(r.iterationId())) {
            return "Sprint folder " + r.iterationId() + " does not exist.";
        }

        return null;
    }

    private static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private ResponseEntity<?> badRequest(String message) {
        return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", message));
    }

    private ResponseEntity<?> notFound(long id) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                        "success", false,
                        "message", "Ticket " + id + " not found."
                ));
    }

    // COMMON ERROR HANDLER
    @RestControllerAdvice
    public static class ErrorHandler {

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<Map<String, Object>> handleValidation(
                MethodArgumentNotValidException ex) {

            String message = ex.getBindingResult().getFieldErrors()
                    .stream()
                    .map(e -> e.getDefaultMessage())
                    .findFirst()
                    .orElse("Invalid request.");

            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", message));
        }

        @ExceptionHandler(HttpMessageNotReadableException.class)
        public ResponseEntity<Map<String, Object>> handleBadBody(
                HttpMessageNotReadableException ex) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "success", false,
                            "message", "Request body is missing or not valid JSON."
                    ));
        }
    }
}
