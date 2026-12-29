
package com.taskorbit.controller;

import com.taskorbit.integration.repository.IterationRepository;
import com.taskorbit.integration.repository.StatusConfigRepository;
import com.taskorbit.integration.repository.TicketRepository;
import com.taskorbit.service.TicketService;
import com.taskorbit.integration.repository.UserRepository;
import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.ActiveRequest;
import com.taskorbit.model.BoardModel.MoveRequest;
import com.taskorbit.model.BoardModel.PermissionsRequest;
import com.taskorbit.model.BoardModel.PasswordUpdateRequest;
import com.taskorbit.model.BoardModel.StatusRequest;
import com.taskorbit.model.BoardModel.StatusConfig;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketProgress;
import com.taskorbit.model.BoardModel.TicketRequest;
import com.taskorbit.model.BoardModel.UserCreateRequest;
import com.taskorbit.model.BoardModel.UserSummary;
import com.taskorbit.model.BoardModel.UserUpdateRequest;
import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import com.taskorbit.model.User;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api")
public class BoardController {

    private static final Set<String> PERMISSION_KEYS = Set.of(
            "canCreateTicket",
            "canEditTicket",
            "canCreateEditSprint",
            "canMoveSprint",
            "canManageKanbanStatuses"
    );

    private final TicketRepository ticketRepository;
    private final TicketService ticketService;
    private final UserRepository userRepository;
    private final IterationRepository iterationRepository;
    private final StatusConfigRepository statusConfigRepository;
    private final PasswordEncoder passwordEncoder;

    public BoardController(
            TicketRepository ticketRepository, TicketService ticketService,
            UserRepository userRepository,
            IterationRepository iterationRepository,
            StatusConfigRepository statusConfigRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.ticketRepository = ticketRepository;
        this.ticketService = ticketService;
        this.userRepository = userRepository;
        this.iterationRepository = iterationRepository;
        this.statusConfigRepository = statusConfigRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // GET ALL TICKETS WITH FILTERS
    @GetMapping("/tickets")
    @PreAuthorize("isAuthenticated()")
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

    // GET TICKET PROGRESS
    @GetMapping("/tickets/progress")
    @PreAuthorize("isAuthenticated()")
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

    // GET TICKET OPTIONS
    @GetMapping("/tickets/options")
    @PreAuthorize("isAuthenticated()")
    public Map<String, Object> options() {
        List<StatusConfig> statuses = statusConfigRepository.findAll();
        return Map.of(
                "statuses", statuses.stream().map(StatusConfig::id).toList(),
                "statusLabels", statuses.stream().collect(
                        java.util.stream.Collectors.toMap(
                                StatusConfig::id,
                                StatusConfig::label
                        )
                ),
                "priorities", BoardModel.PRIORITIES,
                "types", BoardModel.TYPES
        );
    }

    // GET TICKET BY ID
    @GetMapping("/tickets/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> get(@PathVariable long id) {
        return ticketRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // CREATE TICKET - POSTGRESQL
    @PostMapping("/tickets")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canCreateTicket')")
    public ResponseEntity<?> create(
            @Valid @RequestBody TicketRequest request) {

        String error = check(request);
        if (error != null) {
            return badRequest(error);
        }

        Ticket ticket = ticketService.createTicket(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(ticket);
    }

    // UPDATE TICKET
    @PutMapping("/tickets/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canEditTicket')")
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
                request.iterationId()
        );

        return ticketRepository.update(id, updatedRequest)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // CHANGE TICKET STATUS
    @PatchMapping("/tickets/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canEditTicket')")
    public ResponseEntity<?> changeStatus(
            @PathVariable long id,
            @Valid @RequestBody StatusRequest request) {

        String status = BoardModel.norm(request.status());

        if (statusConfigRepository.findAll().stream()
                .noneMatch(config -> config.id().equals(status))) {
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

    // MOVE TICKET TO ITERATION
    @PatchMapping("/tickets/{id}/iteration")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canMoveSprint')")
    public ResponseEntity<?> move(
            @PathVariable long id,
            @RequestBody MoveRequest request) {

        if (request.iterationId() != null &&
                iterationRepository.findById(request.iterationId()).isEmpty()) {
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

    // DELETE TICKET
    @DeleteMapping("/tickets/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canEditTicket')")
    public ResponseEntity<?> delete(@PathVariable long id) {

        if (!ticketRepository.delete(id)) {
            return notFound(id);
        }

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Ticket deleted."));
    }

    // ITERATIONS
    @GetMapping("/iterations")
    @PreAuthorize("isAuthenticated()")
    public List<Iteration> iterations() {
        return iterationRepository.findAll();
    }

    @PostMapping("/iterations")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canCreateEditSprint')")
    public ResponseEntity<?> createIteration(
            @Valid @RequestBody IterationRequest request
    ) {
        if (request.endDate().isBefore(request.startDate())) {
            return badRequest("End date must be on or after the start date.");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(iterationRepository.create(request));
    }

    @PutMapping("/iterations/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canCreateEditSprint')")
    public ResponseEntity<?> updateIteration(
            @PathVariable long id,
            @Valid @RequestBody IterationRequest request
    ) {
        if (request.endDate().isBefore(request.startDate())) {
            return badRequest("End date must be on or after the start date.");
        }
        return iterationRepository.update(id, request)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Iteration not found.")));
    }

    @DeleteMapping("/iterations/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canCreateEditSprint')")
    public ResponseEntity<?> deleteIteration(@PathVariable long id) {
        if (!iterationRepository.delete(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Iteration not found."));
        }
        return ResponseEntity.ok(
                Map.of("success", true, "message", "Iteration deleted."));
    }

    // STATUS CONFIGURATION
    @GetMapping("/status-config")
    @PreAuthorize("isAuthenticated()")
    public List<StatusConfig> statusConfig() {
        return statusConfigRepository.findAll();
    }

    @PutMapping("/status-config")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('canManageKanbanStatuses')")
    public ResponseEntity<?> saveStatusConfig(
            @Valid @RequestBody List<StatusConfig> statuses
    ) {
        if (statuses.size() < 4 || statuses.size() > 10) {
            return badRequest("Kanban status count must be between 4 and 10.");
        }
        statusConfigRepository.replaceAll(statuses);
        return ResponseEntity.ok(statusConfigRepository.findAll());
    }

    // USERS
    @GetMapping("/users")
    @PreAuthorize("isAuthenticated()")
    public List<UserSummary> users() {
        return userRepository.findAll().stream()
                .map(this::toSummary)
                .toList();
    }

    @GetMapping("/users/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> me(Authentication authentication) {
        if (!(authentication.getPrincipal() instanceof User user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Authentication required."));
        }
        return userRepository.findById(user.getId())
                .map(this::toSummary)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body(Map.of(
                                        "success", false,
                                        "message", "Authenticated user not found."
                                )));
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createUser(
            @Valid @RequestBody UserCreateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toSummary(userRepository.create(
                        request,
                        passwordEncoder.encode(request.password())
                )));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(
            @PathVariable long id,
            @Valid @RequestBody UserUpdateRequest request
    ) {
        return userRepository.update(id, request)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(toSummary(user)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "User not found.")));
    }

    @PatchMapping("/users/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserActive(
            @PathVariable long id,
            @RequestBody ActiveRequest request
    ) {
        if (!userRepository.setActive(id, request.active())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "User not found."));
        }
        return userRepository.findById(id)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(toSummary(user)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "User not found.")));
    }

    @PatchMapping("/users/{id}/permissions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserPermissions(
            @PathVariable long id,
            @Valid @RequestBody PermissionsRequest request
    ) {
        if (!PERMISSION_KEYS.equals(request.permissions().keySet())) {
            return badRequest("Permissions payload contains unsupported keys.");
        }
        if (request.permissions().containsValue(null)) {
            return badRequest("Every permission must be true or false.");
        }
        if (!userRepository.updatePermissions(id, request.permissions())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "User not found."));
        }
        return userRepository.findById(id)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(toSummary(user)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "User not found.")));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable long id) {
        if (!userRepository.delete(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "User not found."));
        }
        return ResponseEntity.ok(
                Map.of("success", true, "message", "User deleted."));
    }

    @PatchMapping("/users/{id}/password")
    @PreAuthorize("hasRole('ADMIN') or @authService.isSelf(#id)")
    public ResponseEntity<?> updatePassword(
            @PathVariable long id,
            @Valid @RequestBody PasswordUpdateRequest request
    ) {
        if (!userRepository.updatePassword(
                id,
                passwordEncoder.encode(request.password())
        )) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "User not found."));
        }
        return ResponseEntity.ok(
                Map.of("success", true, "message", "Password updated.")
        );
    }

    // VALIDATION
    private UserSummary toSummary(User user) {
        return new UserSummary(
                user.getId(),
                user.getUsername(),
                user.getName(),
                user.getEmail(),
                user.getEmployeeId(),
                user.getDepartment(),
                user.getDesignation(),
                user.getRole(),
                user.isActive(),
                user.getPermissions()
        );
    }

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
                statusConfigRepository.findAll().stream()
                        .noneMatch(status -> status.id().equals(BoardModel.norm(r.status())))) {
            return "Status must be one of: " +
                    String.join(", ", BoardModel.STATUSES);
        }

        if (r.assignedToId() != null &&
                userRepository.findById(r.assignedToId()).isEmpty()) {
            return "User " + r.assignedToId() + " does not exist.";
        }

        if (r.iterationId() != null &&
                iterationRepository.findById(r.iterationId()).isEmpty()) {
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

        @ExceptionHandler(DuplicateKeyException.class)
        public ResponseEntity<Map<String, Object>> handleDuplicate(
                DuplicateKeyException ex
        ) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "success", false,
                            "message", "A user already uses this username, email, or employee ID."
                    ));
        }
    }
}
