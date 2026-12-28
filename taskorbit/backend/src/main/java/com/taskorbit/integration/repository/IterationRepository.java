package com.taskorbit.integration.repository;

import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Repository
public class IterationRepository {

    private final JdbcTemplate jdbcTemplate;

    public IterationRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Iteration> findAll() {
        return jdbcTemplate.query(
                "SELECT id, name, start_date, end_date, description FROM iterations ORDER BY id",
                (rs, rowNum) -> mapIteration(rs)
        );
    }

    public Optional<Iteration> findById(long id) {
        List<Iteration> iterations = jdbcTemplate.query(
                "SELECT id, name, start_date, end_date, description FROM iterations WHERE id = ?",
                (rs, rowNum) -> mapIteration(rs),
                id
        );
        return iterations.stream().findFirst();
    }

    public Iteration create(IterationRequest request) {
        String sql = """
                INSERT INTO iterations (name, start_date, end_date, description)
                VALUES (?, ?, ?, ?)
                """;
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    sql,
                    new String[]{"id"}
            );
            ps.setString(1, request.name().trim());
            ps.setObject(2, request.startDate());
            ps.setObject(3, request.endDate());
            ps.setString(4, request.description() == null ? "" : request.description().trim());
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKeys() == null
                ? null
                : (Number) keyHolder.getKeys().get("id");
        if (generatedId == null) {
            throw new IllegalStateException("Iteration ID was not generated.");
        }
        return findById(generatedId.longValue()).orElseThrow();
    }

    public Optional<Iteration> update(long id, IterationRequest request) {
        int rows = jdbcTemplate.update("""
                        UPDATE iterations
                        SET name = ?, start_date = ?, end_date = ?, description = ?
                        WHERE id = ?
                        """,
                request.name().trim(),
                request.startDate(),
                request.endDate(),
                request.description() == null ? "" : request.description().trim(),
                id
        );
        return rows == 0 ? Optional.empty() : findById(id);
    }

    public boolean delete(long id) {
        return jdbcTemplate.update("DELETE FROM iterations WHERE id = ?", id) > 0;
    }

    private Iteration mapIteration(ResultSet rs) throws SQLException {
        return new Iteration(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getDate("start_date").toLocalDate(),
                rs.getDate("end_date").toLocalDate(),
                rs.getString("description")
        );
    }
}
