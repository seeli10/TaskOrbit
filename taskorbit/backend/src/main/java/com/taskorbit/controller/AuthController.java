package com.taskorbit.controller;

import com.taskorbit.model.User;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.authentication.logout.CookieClearingLogoutHandler;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final int sessionInactivitySeconds;

    public AuthController(
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository,
            @Value("${taskorbit.session.inactivity-seconds:1800}")
            int sessionInactivitySeconds
    ) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.sessionInactivitySeconds = sessionInactivitySeconds;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody User user,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        String username = user.getUsername().trim();

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    username,
                                    user.getPassword()
                            )
                    );
            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            request.getSession(true)
                    .setMaxInactiveInterval(sessionInactivitySeconds);
            request.changeSessionId();
            securityContextRepository.saveContext(
                    context,
                    request,
                    response
            );
            SecurityContextHolder.setContext(context);

            return ResponseEntity.ok(
                    loginResponse((User) authentication.getPrincipal())
            );
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid username or password."));
        }
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) {
        new SecurityContextLogoutHandler()
                .logout(request, response, authentication);
        new CookieClearingLogoutHandler("TASKORBIT_SESSION")
                .logout(request, response, authentication);
        return ResponseEntity.ok(
                Map.of("success", true, "message", "Logout successful.")
        );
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

    private Map<String, Object> loginResponse(User authenticated) {
        String actualRole = "ADMIN".equalsIgnoreCase(
                authenticated.getRole() == null ? "" : authenticated.getRole().trim()
        ) ? "ADMIN" : "EMPLOYEE";

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("id", authenticated.getId());
        response.put("username", authenticated.getUsername());
        response.put("name", authenticated.getName());
        response.put("email", authenticated.getEmail());
        response.put("role", actualRole);
        response.put("active", authenticated.isActive());
        response.put("permissions", authenticated.getPermissions());
        return response;
    }
}