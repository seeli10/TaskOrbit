package com.taskorbit.controller;

import com.taskorbit.model.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    // Temporary users for testing. Later, replace with a call to AuthService.
    private static final Map<String, String> USERS = Map.of(
            "admin", "admin123",
            "demo", "demo123");

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody User user) {
        String username = user.getUsername().trim();

        // TODO: later -> String result = authService.login(username, user.getPassword());
        String expected = USERS.get(username);
        boolean valid = expected != null && expected.equals(user.getPassword());

        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid username or password."));
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Login successful",
                "username", username));
    }

    // Blank username/password -> 400 with a message the React page can show
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", "Please enter both username and password."));
    }

    // Missing or broken JSON body -> 400
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleBadBody(HttpMessageNotReadableException ex) {
        return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", "Request body must be JSON with username and password."));
    }
}
