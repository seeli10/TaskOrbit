package com.example.service;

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

    @Test
    void validCredentials_success() {
        when(userRepository.findByEmail("a@x.com"))
            .thenReturn(Optional.of(new User("a@x.com", "pass123")));
        assertEquals("Login success", authService.login("a@x.com", "pass123"));
    }

    @Test
    void wrongEmail_throws() {
        when(userRepository.findByEmail("wrong@x.com")).thenReturn(Optional.empty());
        assertThrows(InvalidCredentialsException.class,
            () -> authService.login("wrong@x.com", "pass123"));
    }

    @Test
    void wrongPassword_throws() {
        when(userRepository.findByEmail("a@x.com"))
            .thenReturn(Optional.of(new User("a@x.com", "pass123")));
        assertThrows(InvalidCredentialsException.class,
            () -> authService.login("a@x.com", "wrong"));
    }
}
