
package com.taskorbit.integration.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class IterationRepository {

    private final JdbcTemplate jdbcTemplate;

    public IterationRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> findAll() {

        String sql = """
                SELECT id, name, start_date, end_date, description
                FROM iterations
                ORDER BY id
                """;

        return jdbcTemplate.queryForList(sql);
    }
}

