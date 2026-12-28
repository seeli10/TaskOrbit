
package com.taskorbit.service;

import com.taskorbit.integration.repository.UserRepository;
import com.taskorbit.model.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String login(String username, String password) {
        authenticate(username, password);
        return "Login success";
    }

    public User authenticate(String username, String password) {
        return authenticateWithPassword(username, password);
    }

    @Override
    public User loadUserByUsername(String username) {
        return userRepository.findByUsernameOrEmail(username)
                .filter(User::isEnabled)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Invalid username or password"
                        ));
    }

    public String encodePassword(String password) {
        return passwordEncoder.encode(password);
    }

    public boolean matches(String rawPassword, String encodedPassword) {
        return passwordEncoder.matches(rawPassword, encodedPassword);
    }

    public boolean isSelf(long userId) {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof User user)) {
            return false;
        }

        return user.getId() != null && user.getId() == userId;
    }

    private User authenticatePassword(User user, String password) {
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException(
                    "Invalid username or password"
            );
        }
        return user;
    }

    public User authenticateWithPassword(String username, String password) {
        return userRepository.findByUsernameOrEmail(username)
                .filter(User::isEnabled)
                .map(user -> authenticatePassword(user, password))
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid username or password"
                        ));
    }
}
