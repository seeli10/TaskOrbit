package com.taskorbit.controller;

import com.taskorbit.model.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    // username -> BCrypt hash (demo store; replace with a DB later)
    private final Map<String, String> credentials = new ConcurrentHashMap<>();

    public AuthController() {
        credentials.put("admin", encoder.encode("admin123"));
        credentials.put("demo", encoder.encode("demo123"));
    }

    // Called when the Login form is submitted
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody User user) {
        String hash = credentials.get(user.getUsername().trim());

        if (hash == null || !encoder.matches(user.getPassword(), hash)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid username or password"));
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Login successful",
                "username", user.getUsername().trim()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(e -> e.getField(), e -> e.getDefaultMessage(), (a, b) -> a));
        return ResponseEntity.badRequest().body(errors);
    }
}
