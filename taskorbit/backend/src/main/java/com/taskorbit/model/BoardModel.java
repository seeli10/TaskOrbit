package com.taskorbit.model;

import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

/** Data classes for the "Kanban Board" section (tickets, users) + the temporary in-memory Store. */
public final class BoardModel {

    private BoardModel() {}

    public static final List<String> STATUSES = List.of("TODO", "IN_PROGRESS", "TESTING", "DONE");
    public static final Map<String, String> STATUS_LABELS = Map.of(
            "TODO", "To Do", "IN_PROGRESS", "In Progress", "TESTING", "Testing", "DONE", "Done");
    public static final List<String> PRIORITIES = List.of("HIGH", "MEDIUM", "LOW");
    public static final List<String> TYPES = List.of("STORY", "DEFECT", "FEATURE", "TASK");

    /** "in progress" / "In_Progress" -> "IN_PROGRESS" */
    public static String norm(String s) {
        return s == null ? "" : s.trim().toUpperCase().replace(' ', '_');
    }

    // ---------- data classes ----------

    /** A ticket, in the same shape the React board uses. */
    public record Ticket(
            long id,              // 44         (drag & drop, status changes)
            String code,          // "TKT-044"  (shown on the card)
            String title,
            String description,
            String type,          // STORY / DEFECT / FEATURE / TASK
            String priority,      // HIGH / MEDIUM / LOW
            String status,        // TODO / IN_PROGRESS / TESTING / DONE
            Long assignedToId,    // user id, or null = Unassigned
            Long iterationId,     // sprint folder id, or null = Backlog
            Instant createdAt,
            Instant updatedAt
    ) {
        public Ticket(
                long id,
                String code,
                String title,
                String description,
                String type,
                String priority,
                String status,
                Long assignedToId,
                Long iterationId
        ) {
            this(id, code, title, description, type, priority, status,
                    assignedToId, iterationId, null, null);
        }
    }

    /**
     * Body for creating (POST) or editing (PUT) a ticket. Only "title" is required.
     * Defaults on create: STORY, MEDIUM, TODO, unassigned, Backlog.
     * On edit, a missing status / iterationId is kept as it was.
     */
    public record TicketRequest(
            @NotBlank(message = "Enter a ticket title before saving.") String title,
            String description,
            String type,
            String priority,
            String status,
            Long assignedToId,
            Long iterationId
    ) {}

    /** { "status": "TESTING" } */
    public record StatusRequest(
            @NotBlank(message = "Status is required.") String status
    ) {}

    /** { "iterationId": 2 }  (null = Backlog) */
    public record MoveRequest(Long iterationId) {}

    /** Progress bar, e.g. "0/3 Done (0%)". */
    public record TicketProgress(int done, int total, int percentage) {}

    /** A person tickets can be assigned to. */
    public record UserSummary(
            long id,
            String username,  // login name, e.g. "admin"
            String name,      // display name
            String email,
            String employeeId,
            String department,
            String designation,
            String role,      // EMPLOYEE / ADMIN
            boolean active,
            Map<String, Boolean> permissions
    ) {
        public UserSummary(long id, String username, String name, String role, boolean active) {
            this(id, username, name, username, username, "Unassigned",
                    "Team Member", role, active, Map.of());
        }
    }

    public record UserCreateRequest(
            @NotBlank(message = "Enter a username.") String username,
            @NotBlank(message = "Enter a password.")
            @Size(min = 8, message = "Password must contain at least 8 characters.")
            String password,
            @NotBlank(message = "Enter a name.") String name,
            @NotBlank(message = "Enter an email.") String email,
            @NotBlank(message = "Enter an employee ID.") String employeeId,
            @NotBlank(message = "Enter a department.") String department,
            @NotBlank(message = "Enter a designation.") String designation,
            @Pattern(regexp = "EMPLOYEE|ADMIN", message = "Role must be EMPLOYEE or ADMIN.")
            String role,
            boolean active
    ) {}

    public record UserUpdateRequest(
            @NotBlank(message = "Enter a name.") String name,
            @NotBlank(message = "Enter an email.") String email,
            @NotBlank(message = "Enter an employee ID.") String employeeId,
            @NotBlank(message = "Enter a department.") String department,
            @NotBlank(message = "Enter a designation.") String designation,
            @Pattern(regexp = "EMPLOYEE|ADMIN", message = "Role must be EMPLOYEE or ADMIN.")
            String role,
            boolean active
    ) {}

    public record ActiveRequest(boolean active) {}

    public record PermissionsRequest(
            @NotNull(message = "Permissions are required.")
            Map<String, Boolean> permissions
    ) {}

    public record PasswordUpdateRequest(
            @NotBlank(message = "Enter a password.")
            @Size(min = 8, message = "Password must contain at least 8 characters.")
            String password
    ) {}

    public record StatusConfig(
            @NotBlank(message = "Status ID is required.") String id,
            @NotBlank(message = "Status label is required.") String label,
            @NotBlank(message = "Status color is required.") String color,
            boolean locked
    ) {}

    // ---------- temporary in-memory data ----------

    /**
     * Temporary in-memory data (resets when the backend restarts).
     * Later this is replaced by a service + repository + PostgreSQL.
     */
    @Component
    public static class Store {

        private final Map<Long, Ticket> tickets = new TreeMap<>();
        private final Map<Long, Iteration> iterations = new TreeMap<>();
        private final List<UserSummary> users = new ArrayList<>();
        private long ticketCounter = 51;     // next ticket = 52 -> TKT-052
        private long iterationCounter = 2;   // next iteration = 3

        public Store() {
            LocalDate today = LocalDate.now();

            users.add(new UserSummary(1, "demo", "Demo Employee", "EMPLOYEE", true));
            users.add(new UserSummary(2, "jeyasili", "Jeyasili", "EMPLOYEE", true));
            users.add(new UserSummary(3, "rajasri", "Raja Sri", "EMPLOYEE", true));
            users.add(new UserSummary(4, "bencyregilin", "Bencyregilin", "EMPLOYEE", true));
            users.add(new UserSummary(5, "amalaanisha", "Amalaanisha", "EMPLOYEE", true));
            users.add(new UserSummary(6, "jebastin", "Jebastin", "EMPLOYEE", true));
            users.add(new UserSummary(7, "admin", "Admin", "ADMIN", true));

            iterations.put(1L, new Iteration(1, "Sprint 01", today.minusDays(7), today.plusDays(7),
                    "Ship the login flow and the dashboard."));
            iterations.put(2L, new Iteration(2, "Sprint 02", today.plusDays(8), today.plusDays(21),
                    "Kanban board and ticket editing."));

            // Backlog (iterationId = null)
            seed(44, "Fix login validation",        "DEFECT",  "HIGH",   "TODO",        1L, null);
            seed(48, "Create reusable ticket card", "FEATURE", "LOW",    "TODO",        2L, null);
            seed(51, "Check date formatting",       "DEFECT",  "LOW",    "TODO",        4L, null);
            // Sprint 01
            seed(1,  "Build dashboard",             "STORY",   "MEDIUM", "TODO",        4L, 1L);
            seed(42, "Build login screen",          "STORY",   "MEDIUM", "IN_PROGRESS", 4L, 1L);
            seed(43, "Build folder screen",         "STORY",   "MEDIUM", "IN_PROGRESS", 4L, 1L);
            seed(45, "Build login API",             "FEATURE", "HIGH",   "DONE",        1L, 1L);
            seed(46, "Connect React to backend",    "TASK",    "MEDIUM", "IN_PROGRESS", 2L, 1L);
            seed(47, "Create dashboard cards",      "FEATURE", "HIGH",   "IN_PROGRESS", 1L, 1L);
            seed(49, "Fix sprint countdown",        "DEFECT",  "HIGH",   "TESTING",     2L, 1L);
            seed(50, "Set up PostgreSQL tables",    "TASK",    "HIGH",   "DONE",        2L, 1L);
        }

        private void seed(long id, String title, String type, String priority, String status,
                          Long assignedToId, Long iterationId) {
            tickets.put(id, new Ticket(id, code(id), title, "", type, priority, status, assignedToId, iterationId));
        }

        private static String code(long id) {
            return String.format("TKT-%03d", id);
        }

        // ----- tickets -----

        /** iterationId: null/blank = all, "backlog" = Backlog only, "3" = that sprint folder. */
        public synchronized List<Ticket> findAll(String search, String status, String priority,
                                                 String type, Long assignedToId, String iterationId) {
            Long wantedIteration = null;
            boolean onlyBacklog = false;
            if (!blank(iterationId)) {
                if (iterationId.trim().equalsIgnoreCase("backlog")) {
                    onlyBacklog = true;
                } else {
                    try {
                        wantedIteration = Long.parseLong(iterationId.trim());
                    } catch (NumberFormatException e) {
                        return List.of();
                    }
                }
            }
            final boolean backlogOnly = onlyBacklog;
            final Long wanted = wantedIteration;

            return tickets.values().stream()
                    .filter(t -> blank(status) || t.status().equals(norm(status)))
                    .filter(t -> blank(priority) || t.priority().equals(norm(priority)))
                    .filter(t -> blank(type) || t.type().equals(norm(type)))
                    .filter(t -> assignedToId == null || assignedToId.equals(t.assignedToId()))
                    .filter(t -> !backlogOnly || t.iterationId() == null)
                    .filter(t -> wanted == null || wanted.equals(t.iterationId()))
                    .filter(t -> blank(search)
                            || t.title().toLowerCase().contains(search.trim().toLowerCase())
                            || t.code().toLowerCase().contains(search.trim().toLowerCase()))
                    .toList();
        }

        public synchronized Optional<Ticket> findById(long id) {
            return Optional.ofNullable(tickets.get(id));
        }

        public synchronized Ticket create(TicketRequest r) {
            long id = ++ticketCounter;
            Ticket t = new Ticket(id, code(id), r.title().trim(), text(r.description()),
                    blank(r.type()) ? "STORY" : norm(r.type()),
                    blank(r.priority()) ? "MEDIUM" : norm(r.priority()),
                    blank(r.status()) ? "TODO" : norm(r.status()),
                    r.assignedToId(), r.iterationId());
            tickets.put(id, t);
            return t;
        }

        /** Edit: status and iterationId are kept when the request does not send them. */
        public synchronized Optional<Ticket> update(long id, TicketRequest r) {
            Ticket old = tickets.get(id);
            if (old == null) return Optional.empty();
            Ticket t = new Ticket(id, old.code(), r.title().trim(), text(r.description()),
                    blank(r.type()) ? old.type() : norm(r.type()),
                    blank(r.priority()) ? old.priority() : norm(r.priority()),
                    blank(r.status()) ? old.status() : norm(r.status()),
                    r.assignedToId(),
                    r.iterationId() == null ? old.iterationId() : r.iterationId());
            tickets.put(id, t);
            return Optional.of(t);
        }

        public synchronized Optional<Ticket> updateStatus(long id, String status) {
            Ticket o = tickets.get(id);
            if (o == null) return Optional.empty();
            Ticket t = new Ticket(o.id(), o.code(), o.title(), o.description(), o.type(), o.priority(),
                    norm(status), o.assignedToId(), o.iterationId());
            tickets.put(id, t);
            return Optional.of(t);
        }

        public synchronized Optional<Ticket> moveToIteration(long id, Long iterationId) {
            Ticket o = tickets.get(id);
            if (o == null) return Optional.empty();
            Ticket t = new Ticket(o.id(), o.code(), o.title(), o.description(), o.type(), o.priority(),
                    o.status(), o.assignedToId(), iterationId);
            tickets.put(id, t);
            return Optional.of(t);
        }

        public synchronized boolean deleteTicket(long id) {
            return tickets.remove(id) != null;
        }

        // ----- users -----

        public synchronized List<UserSummary> users() {
            return List.copyOf(users);
        }

        public synchronized boolean userExists(long id) {
            return users.stream().anyMatch(u -> u.id() == id);
        }

        public synchronized Optional<UserSummary> findUserByUsername(String username) {
            return users.stream()
                    .filter(u -> u.username().equalsIgnoreCase(username.trim()))
                    .findFirst();
        }

        // ----- iterations -----

        public synchronized List<Iteration> iterations() {
            return List.copyOf(iterations.values());
        }

        public synchronized boolean iterationExists(long id) {
            return iterations.containsKey(id);
        }

        public synchronized boolean iterationNameTaken(String name, Long exceptId) {
            return iterations.values().stream()
                    .anyMatch(i -> i.name().equalsIgnoreCase(name.trim())
                            && (exceptId == null || i.id() != exceptId));
        }

        public synchronized Iteration addIteration(IterationRequest r) {
            long id = ++iterationCounter;
            Iteration i = new Iteration(id, r.name().trim(), r.startDate(), r.endDate(), text(r.description()));
            iterations.put(id, i);
            return i;
        }

        public synchronized Optional<Iteration> updateIteration(long id, IterationRequest r) {
            if (!iterations.containsKey(id)) return Optional.empty();
            Iteration i = new Iteration(id, r.name().trim(), r.startDate(), r.endDate(), text(r.description()));
            iterations.put(id, i);
            return Optional.of(i);
        }

        /** Deletes the sprint folder; its tickets go back to the Backlog. */
        public synchronized boolean deleteIteration(long id) {
            if (iterations.remove(id) == null) return false;
            for (Ticket t : List.copyOf(tickets.values())) {
                if (t.iterationId() != null && t.iterationId() == id) {
                    tickets.put(t.id(), new Ticket(t.id(), t.code(), t.title(), t.description(), t.type(),
                            t.priority(), t.status(), t.assignedToId(), null));
                }
            }
            return true;
        }

        /** The sprint folder whose dates include today (falls back to the first one). */
        public synchronized Optional<Iteration> activeIteration() {
            LocalDate today = LocalDate.now();
            return iterations.values().stream()
                    .filter(i -> !today.isBefore(i.startDate()) && !today.isAfter(i.endDate()))
                    .findFirst()
                    .or(() -> iterations.values().stream().findFirst());
        }

        // ----- helpers -----

        private static boolean blank(String s) {
            return s == null || s.isBlank();
        }

        private static String text(String s) {
            return s == null ? "" : s.trim();
        }
    }
}