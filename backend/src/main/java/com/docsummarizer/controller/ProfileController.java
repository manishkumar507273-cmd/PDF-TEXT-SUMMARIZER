package com.docsummarizer.controller;

import com.docsummarizer.entity.User;
import com.docsummarizer.exception.ResourceNotFoundException;
import com.docsummarizer.repository.DocumentRepository;
import com.docsummarizer.repository.SummaryRepository;
import com.docsummarizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * REST controller for user profile management.
 * Allows authenticated users to view their profile details
 * (including document and summary counts) and update their
 * email or password.
 */
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;
    private final DocumentRepository documentRepository;
    private final SummaryRepository summaryRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Retrieves the authenticated user's profile, including
     * aggregate counts of their documents and summaries.
     *
     * @return 200 OK with profile details as a map
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile() {
        User user = getAuthenticatedUser();

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("createdAt", user.getCreatedAt());
        profile.put("documentCount", documentRepository.countByUserId(user.getId()));
        profile.put("summaryCount", summaryRepository.countByDocumentUserId(user.getId()));

        return ResponseEntity.ok(profile);
    }

    /**
     * Updates the authenticated user's profile.
     * Supports changing email and password. The current password
     * must be provided and verified before any changes are applied.
     *
     * @param updates a map with optional keys: "email", "currentPassword", "newPassword"
     * @return 200 OK with updated profile details
     * @throws RuntimeException if the current password does not match
     */
    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(@RequestBody Map<String, String> updates) {
        User user = getAuthenticatedUser();

        // Verify the current password before allowing any changes
        String currentPassword = updates.get("currentPassword");
        if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        // Update email if a new value is provided
        String newEmail = updates.get("email");
        if (newEmail != null && !newEmail.isBlank()) {
            user.setEmail(newEmail);
        }

        // Update password if a new value is provided
        String newPassword = updates.get("newPassword");
        if (newPassword != null && !newPassword.isBlank()) {
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        userRepository.save(user);

        // Return the refreshed profile data
        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("createdAt", user.getCreatedAt());
        profile.put("documentCount", documentRepository.countByUserId(user.getId()));
        profile.put("summaryCount", summaryRepository.countByDocumentUserId(user.getId()));

        return ResponseEntity.ok(profile);
    }

    // ── Helper ──────────────────────────────────────────────────────────

    /**
     * Resolves the currently authenticated user from the security context.
     *
     * @return the authenticated {@link User} entity
     * @throws ResourceNotFoundException if the user cannot be found
     */
    private User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }
}
