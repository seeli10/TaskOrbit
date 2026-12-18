
package com.taskorbit.integration.repository;

import com.taskorbit.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<User> findByUsername(String username) {

        String sql = "SELECT username, password_hash FROM users WHERE username = ?";

        try {
            User user = jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> new User(
                    rs.getString("username"),
                    rs.getString("password_hash")
                ),
                username
            );

            return Optional.ofNullable(user);

        } catch (org.springframework.dao.EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }
}
