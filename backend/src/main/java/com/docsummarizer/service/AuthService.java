package com.docsummarizer.service;

import com.docsummarizer.dto.AuthResponse;
import com.docsummarizer.dto.LoginRequest;
import com.docsummarizer.dto.RegisterRequest;
import com.docsummarizer.entity.User;
import com.docsummarizer.exception.ResourceNotFoundException;
import com.docsummarizer.repository.UserRepository;
import com.docsummarizer.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Service responsible for user authentication and registration.
 * Handles credential validation, password encoding, and JWT token generation.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    /**
     * Registers a new user after validating uniqueness of username and email.
     * The password is encoded before persisting, and a JWT token is returned
     * upon successful registration.
     *
     * @param request the registration request containing username, email, and password
     * @return an {@link AuthResponse} containing the generated JWT token and username
     * @throws RuntimeException if the username or email is already taken
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Ensure the username is not already in use
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username '" + request.getUsername() + "' is already taken");
        }

        // Ensure the email is not already in use
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email '" + request.getEmail() + "' is already registered");
        }

        // Build the new user entity with an encoded password
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .createdAt(LocalDateTime.now())
                .build();

        userRepository.save(user);

        // Generate a JWT token for the newly registered user
        String token = jwtUtil.generateToken(user.getUsername());

        return new AuthResponse(token, user.getUsername());
    }

    /**
     * Authenticates a user by verifying the supplied credentials.
     * Returns a JWT token on successful authentication.
     *
     * @param request the login request containing username and password
     * @return an {@link AuthResponse} containing the generated JWT token and username
     * @throws ResourceNotFoundException if no user exists with the given username
     * @throws RuntimeException          if the password does not match
     */
    public AuthResponse login(LoginRequest request) {
        // Look up the user by username, throwing if not found
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with username: " + request.getUsername()));

        // Verify the raw password against the stored encoded password
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        // Generate a JWT token for the authenticated user
        String token = jwtUtil.generateToken(user.getUsername());

        return new AuthResponse(token, user.getUsername());
    }
}
