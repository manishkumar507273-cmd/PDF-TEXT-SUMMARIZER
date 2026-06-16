package com.docsummarizer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO returned after a successful authentication (login or register).
 * <p>
 * Contains the JWT token and the authenticated user's username.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AuthResponse {

    /** JWT access token for subsequent authenticated requests. */
    private String token;

    /** Username of the authenticated user. */
    private String username;
}
