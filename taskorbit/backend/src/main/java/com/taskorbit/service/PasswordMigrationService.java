package com.taskorbit.service;

import com.taskorbit.integration.repository.UserRepository;
import com.taskorbit.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@ConditionalOnProperty(
        name = "taskorbit.password-migration.enabled",
        havingValue = "true"
)
public class PasswordMigrationService {

    private static final Logger LOGGER =
            LoggerFactory.getLogger(PasswordMigrationService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public PasswordMigrationService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void migratePasswords() {
        List<User> candidates =
                userRepository.findPasswordMigrationCandidates();

        int plaintextMigrated = 0;
        int existingHashesMarked = 0;

        for (User user : candidates) {
            String storedPassword = user.getPassword();
            if (isStructurallyValidBcryptHash(storedPassword)) {
                if (userRepository.markPasswordHashMigrated(
                        user.getId(),
                        storedPassword,
                        2
                )) {
                    existingHashesMarked++;
                }
            } else {
                String encodedPassword =
                        passwordEncoder.encode(storedPassword);
                if (userRepository.markPasswordHashMigrated(
                        user.getId(),
                        encodedPassword,
                        2
                )) {
                    plaintextMigrated++;
                }
            }
        }

        LOGGER.info(
                "Password migration completed: {} plaintext passwords hashed, "
                        + "{} existing BCrypt hashes marked.",
                plaintextMigrated,
                existingHashesMarked
        );
    }

    private boolean isStructurallyValidBcryptHash(String value) {
        if (value == null ||
                !value.matches("\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}")) {
            return false;
        }
        try {
            passwordEncoder.matches(UUID.randomUUID().toString(), value);
            return true;
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }
}
