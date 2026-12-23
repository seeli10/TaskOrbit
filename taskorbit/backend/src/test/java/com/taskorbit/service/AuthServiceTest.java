package com.taskorbit.service;

import com.taskorbit.model.User;
import com.taskorbit.integration.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @InjectMocks AuthService authService;

    private User user(String username, String password) {
        User u = new User();
        u.setUsername(username);
        u.setPassword(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(password));
        return u;
    }

    @Test
    void validLogin_success() {
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user("admin", "admin123")));
        assertEquals("Login success", authService.login("admin", "admin123"));
    }

    @Test
    void wrongUsername_throws() {
        when(userRepository.findByUsername("nobody")).thenReturn(Optional.empty());
        assertThrows(IllegalArgumentException.class, () -> authService.login("nobody", "admin123"));
    }

    @Test
    void wrongPassword_throws() {
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user("admin", "admin123")));
        assertThrows(IllegalArgumentException.class, () -> authService.login("admin", "wrong"));
    }
}
