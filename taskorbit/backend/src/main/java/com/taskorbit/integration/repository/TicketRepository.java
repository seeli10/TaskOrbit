
package com.taskorbit.integration.repository;

import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.BoardModel.TicketRequest;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class TicketRepository {

    private final JdbcTemplate jdbcTemplate;

    public TicketRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Get all tickets
    public List<Ticket> findAll() {
        String sql = "SELECT * FROM tickets ORDER BY id";

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapTicket(rs)
        );
    }

    // Get ticket by ID
    public Optional<Ticket> findById(long id) {
        String sql = "SELECT * FROM tickets WHERE id = ?";

        List<Ticket> tickets = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapTicket(rs),
                id
        );

        return tickets.stream().findFirst();
    }

    // Generate next ticket number for the year
    public int nextTicketNumber(int year) {
        return jdbcTemplate.queryForObject("""
                INSERT INTO ticket_counters (year, last_number)
                VALUES (?, 1)
                ON CONFLICT (year) DO UPDATE
                SET last_number = ticket_counters.last_number + 1
                RETURNING last_number
                """, Integer.class, year);
    }

    // Create new ticket
    public Ticket create(TicketRequest request, String code) {

        String sql = """
                INSERT INTO tickets
                (code, title, description, type, priority, status,
                 assigned_to_id, iteration_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {

            PreparedStatement ps = connection.prepareStatement(
                    sql,
                    new String[]{"id"}
            );

            ps.setString(1, code);
            ps.setString(2, request.title().trim());

            ps.setString(
                    3,
                    request.description() == null
                            ? ""
                            : request.description().trim()
            );

            ps.setString(4, defaultValue(request.type(), "STORY"));
            ps.setString(5, defaultValue(request.priority(), "MEDIUM"));
            ps.setString(6, defaultValue(request.status(), "TODO"));

            ps.setObject(7, request.assignedToId());
            ps.setObject(8, request.iterationId());

            return ps;

        }, keyHolder);

        Map<String, Object> keys = keyHolder.getKeys();

        Number generatedId = keys != null
                && keys.get("id") instanceof Number
                ? (Number) keys.get("id")
                : null;

        if (generatedId == null) {
            throw new IllegalStateException(
                    "Ticket ID was not generated."
            );
        }

        return findById(generatedId.longValue()).orElseThrow();
    }

    // Update ticket
    public Optional<Ticket> update(
            long id,
            TicketRequest request
    ) {

        String sql = """
                UPDATE tickets
                SET title = ?,
                    description = ?,
                    type = ?,
                    priority = ?,
                    status = ?,
                    assigned_to_id = ?,
                    iteration_id = ?
                WHERE id = ?
                """;

        int rows = jdbcTemplate.update(
                sql,
                request.title().trim(),
                request.description() == null
                        ? ""
                        : request.description().trim(),
                defaultValue(request.type(), "STORY"),
                defaultValue(request.priority(), "MEDIUM"),
                defaultValue(request.status(), "TODO"),
                request.assignedToId(),
                request.iterationId(),
                id
        );

        return rows == 0
                ? Optional.empty()
                : findById(id);
    }

    // Delete ticket
    public boolean delete(long id) {
        String sql = "DELETE FROM tickets WHERE id = ?";
        return jdbcTemplate.update(sql, id) > 0;
    }

    // Read nullable integer/bigint values
    private Long getNullableLong(
            ResultSet rs,
            String columnName
    ) throws SQLException {

        Object value = rs.getObject(columnName);

        return value == null
                ? null
                : ((Number) value).longValue();
    }

    // Read timestamp only if the column exists
    private Instant getNullableInstant(
            ResultSet rs,
            String columnName
    ) throws SQLException {

        ResultSetMetaData metadata = rs.getMetaData();

        boolean columnExists = false;

        for (int i = 1; i <= metadata.getColumnCount(); i++) {
            if (metadata.getColumnLabel(i)
                    .equalsIgnoreCase(columnName)) {
                columnExists = true;
                break;
            }
        }

        if (!columnExists) {
            return null;
        }

        Timestamp timestamp = rs.getTimestamp(columnName);

        return timestamp == null
                ? null
                : timestamp.toInstant();
    }

    // Map database row to Ticket
    private Ticket mapTicket(ResultSet rs) throws SQLException {

        return new Ticket(
                rs.getLong("id"),
                rs.getString("code"),
                rs.getString("title"),
                rs.getString("description"),
                rs.getString("type"),
                rs.getString("priority"),
                rs.getString("status"),
                getNullableLong(rs, "assigned_to_id"),
                getNullableLong(rs, "iteration_id"),
                getNullableInstant(rs, "created_at"),
                getNullableInstant(rs, "updated_at")
        );
    }

    // Default values
    private String defaultValue(
            String value,
            String defaultValue
    ) {
        return value == null || value.isBlank()
                ? defaultValue
                : value.trim().toUpperCase().replace(' ', '_');
    }
}
