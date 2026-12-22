
package com.taskorbit.integration.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class TrackerRepository {

    private final JdbcTemplate jdbcTemplate;

    public TrackerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> findTicketCountsByType() {

        String sql = """
                SELECT type, COUNT(*) AS ticket_count
                FROM tickets
                GROUP BY type
                ORDER BY type
                """;

        return jdbcTemplate.queryForList(sql);
    }
}
