package com.taskorbit.service;

import com.taskorbit.integration.entity.User;
import com.taskorbit.integration.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            throw new IllegalArgumentException("Email and password required");
        }

        User user = userRepository.findByUsername(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email"));

        if (!user.getPassword().equals(password)) {
            throw new InvalidCredentialsException("Invalid password");
        }
        return "Login success";
    }
}
