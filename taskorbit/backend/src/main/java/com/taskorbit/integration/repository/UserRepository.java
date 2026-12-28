
package com.taskorbit.integration.repository;

import com.taskorbit.model.BoardModel.UserCreateRequest;
import com.taskorbit.model.BoardModel.UserUpdateRequest;
import com.taskorbit.model.User;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<User> findByUsername(String username) {
        List<User> users = jdbcTemplate.query(
                userSelect() + " WHERE LOWER(username) = LOWER(?)",
                (rs, rowNum) -> mapUser(rs),
                username.trim()
        );
        return users.stream().findFirst();
    }

    // Login using either username or email
    public Optional<User> findByUsernameOrEmail(String login) {
        List<User> users = jdbcTemplate.query(
                userSelect() +
                        " WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)",
                (rs, rowNum) -> mapUser(rs),
                login.trim(),
                login.trim()
        );
        return users.stream().findFirst();
    }

    public List<User> findAll() {
        return jdbcTemplate.query(
                userSelect() + " ORDER BY id",
                (rs, rowNum) -> mapUser(rs)
        );
    }

    public Optional<User> findById(long id) {
        List<User> users = jdbcTemplate.query(
                userSelect() + " WHERE id = ?",
                (rs, rowNum) -> mapUser(rs),
                id
        );
        return users.stream().findFirst();
    }

    public User create(UserCreateRequest request, String encodedPassword) {
        String sql = """
                INSERT INTO users
                (username, password_hash, name, email, employee_id, department,
                 designation, role, active, can_create_ticket, can_edit_ticket,
                 can_create_edit_sprint, can_move_sprint, can_manage_kanban_statuses,
                 password_hash_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    sql,
                    new String[]{"id"}
            );
            ps.setString(1, request.username().trim());
            ps.setString(2, encodedPassword);
            ps.setString(3, request.name().trim());
            ps.setString(4, request.email().trim());
            ps.setString(5, request.employeeId().trim());
            ps.setString(6, request.department().trim());
            ps.setString(7, request.designation().trim());
            ps.setString(8, request.role() == null ? "EMPLOYEE" : request.role());
            ps.setBoolean(9, request.active());
            ps.setBoolean(10, true);
            ps.setBoolean(11, true);
            ps.setBoolean(12, true);
            ps.setBoolean(13, true);
            ps.setBoolean(14, true);
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKeys() == null
                ? null
                : (Number) keyHolder.getKeys().get("id");

        if (generatedId == null) {
            throw new IllegalStateException("User ID was not generated.");
        }

        return findById(generatedId.longValue()).orElseThrow();
    }

    public Optional<User> update(long id, UserUpdateRequest request) {
        int rows = jdbcTemplate.update("""
                        UPDATE users
                        SET name = ?, email = ?, employee_id = ?, department = ?,
                            designation = ?, role = ?, active = ?
                        WHERE id = ?
                        """,
                request.name().trim(),
                request.email().trim(),
                request.employeeId().trim(),
                request.department().trim(),
                request.designation().trim(),
                request.role() == null ? "EMPLOYEE" : request.role(),
                request.active(),
                id
        );

        return rows == 0 ? Optional.empty() : findById(id);
    }

    public boolean updatePassword(long id, String encodedPassword) {
        return jdbcTemplate.update(
                """
                UPDATE users
                SET password_hash = ?, password_hash_version = 2,
                    password_migrated_at = NOW()
                WHERE id = ?
                """,
                encodedPassword,
                id
        ) > 0;
    }

    public List<User> findPasswordMigrationCandidates() {
        return jdbcTemplate.query(
                userSelect() + " WHERE password_hash_version = 0",
                (rs, rowNum) -> mapUser(rs)
        );
    }

    public boolean markPasswordHashMigrated(
            long id,
            String passwordHash,
            int version
    ) {
        return jdbcTemplate.update(
                """
                UPDATE users
                SET password_hash = ?, password_hash_version = ?,
                    password_migrated_at = NOW()
                WHERE id = ? AND password_hash_version = 0
                """,
                passwordHash,
                version,
                id
        ) > 0;
    }

    public boolean setActive(long id, boolean active) {
        return jdbcTemplate.update(
                "UPDATE users SET active = ? WHERE id = ?",
                active,
                id
        ) > 0;
    }

    public boolean updatePermissions(
            long id,
            Map<String, Boolean> permissions
    ) {
        int rows = jdbcTemplate.update("""
                        UPDATE users
                        SET can_create_ticket = ?,
                            can_edit_ticket = ?,
                            can_create_edit_sprint = ?,
                            can_move_sprint = ?,
                            can_manage_kanban_statuses = ?
                        WHERE id = ?
                        """,
                permissions.getOrDefault("canCreateTicket", true),
                permissions.getOrDefault("canEditTicket", true),
                permissions.getOrDefault("canCreateEditSprint", true),
                permissions.getOrDefault("canMoveSprint", true),
                permissions.getOrDefault("canManageKanbanStatuses", true),
                id
        );

        return rows > 0;
    }

    public boolean delete(long id) {
        return jdbcTemplate.update(
                "DELETE FROM users WHERE id = ?",
                id
        ) > 0;
    }

    private String userSelect() {
        return """
                SELECT id, username, password_hash, name, email, employee_id,
                       department, designation, role, active,
                       can_create_ticket, can_edit_ticket,
                       can_create_edit_sprint, can_move_sprint,
                       can_manage_kanban_statuses, password_hash_version
                FROM users
                """;
    }

    private User mapUser(ResultSet rs) throws SQLException {
        User user = new User(
                rs.getString("username"),
                rs.getString("password_hash")
        );

        user.setId(rs.getLong("id"));
        user.setName(rs.getString("name"));
        user.setEmail(rs.getString("email"));
        user.setEmployeeId(rs.getString("employee_id"));
        user.setDepartment(rs.getString("department"));
        user.setDesignation(rs.getString("designation"));
        user.setRole(rs.getString("role"));
        user.setActive(rs.getBoolean("active"));

        user.setPermissions(Map.of(
                "canCreateTicket", rs.getBoolean("can_create_ticket"),
                "canEditTicket", rs.getBoolean("can_edit_ticket"),
                "canCreateEditSprint", rs.getBoolean("can_create_edit_sprint"),
                "canMoveSprint", rs.getBoolean("can_move_sprint"),
                "canManageKanbanStatuses",
                rs.getBoolean("can_manage_kanban_statuses")
        ));

        user.setPasswordHashVersion(
                rs.getInt("password_hash_version")
        );

        return user;
    }
}
