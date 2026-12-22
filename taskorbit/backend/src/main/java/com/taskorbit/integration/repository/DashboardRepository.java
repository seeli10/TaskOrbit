
package com.taskorbit.integration.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class DashboardRepository {

    private final JdbcTemplate jdbcTemplate;

    public DashboardRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> findSprintSummaries() {

        String sql = """
                SELECT name, description, start_date, end_date
                FROM iterations
                ORDER BY start_date DESC
                """;

        return jdbcTemplate.queryForList(sql);
    }

    public List<Map<String, Object>> findTaskStatistics() {

        String sql = """
                SELECT status, COUNT(*) AS total
                FROM tickets
                GROUP BY status
                ORDER BY status
                """;

        return jdbcTemplate.queryForList(sql);
    }
}
