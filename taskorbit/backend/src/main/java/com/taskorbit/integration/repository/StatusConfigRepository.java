package com.taskorbit.integration.repository;

import com.taskorbit.model.BoardModel.StatusConfig;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Collections;

@Repository
public class StatusConfigRepository {

    private final JdbcTemplate jdbcTemplate;

    public StatusConfigRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<StatusConfig> findAll() {
        return jdbcTemplate.query(
                "SELECT id, label, color, locked FROM kanban_statuses ORDER BY sort_order",
                (rs, rowNum) -> new StatusConfig(
                        rs.getString("id"),
                        rs.getString("label"),
                        rs.getString("color"),
                        rs.getBoolean("locked")
                )
        );
    }

    @Transactional
    public void replaceAll(List<StatusConfig> statuses) {
        String placeholders = String.join(
                ",",
                Collections.nCopies(statuses.size(), "?")
        );
        Object[] statusIds = statuses.stream()
                .map(StatusConfig::id)
                .toArray();
        jdbcTemplate.update(
                "UPDATE tickets SET status = 'TODO' " +
                        "WHERE status NOT IN (" + placeholders + ")",
                statusIds
        );
        jdbcTemplate.update("DELETE FROM kanban_statuses");
        jdbcTemplate.batchUpdate(
                """
                INSERT INTO kanban_statuses (id, label, color, locked, sort_order)
                VALUES (?, ?, ?, ?, ?)
                """,
                statuses,
                statuses.size(),
                (ps, status) -> {
                    ps.setString(1, status.id());
                    ps.setString(2, status.label());
                    ps.setString(3, status.color());
                    ps.setBoolean(4, status.locked());
                    ps.setInt(5, statuses.indexOf(status));
                }
        );
    }
}
