package com.docsummarizer.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO for user login requests.
 * <p>
 * Captures the credentials required for authentication.
 */
@Data
public class LoginRequest {

    /** Username used for authentication. */
    @NotBlank(message = "Username is required")
    private String username;

    /** Plain-text password to be verified against the stored hash. */
    @NotBlank(message = "Password is required")
    private String password;
}
