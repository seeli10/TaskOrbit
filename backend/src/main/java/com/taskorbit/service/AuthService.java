package com.taskorbit.service;

import com.taskorbit.integration.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String login(String username, String password) {
        return userRepository.findByUsername(username)
                .filter(user -> user.getPassword().equals(password))
                .map(user -> "Login success")
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));
    }
}
