package com.docsummarizer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO for user registration requests.
 * <p>
 * Captures the required fields for creating a new account.
 * Validation constraints are enforced by Spring's {@code @Valid} mechanism.
 */
@Data
public class RegisterRequest {

    /** Desired username — must not be blank. */
    @NotBlank(message = "Username is required")
    private String username;

    /** User's email address — must be a valid email format. */
    @Email(message = "Email must be valid")
    @NotBlank(message = "Email is required")
    private String email;

    /** Account password — minimum 6 characters for security. */
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}
