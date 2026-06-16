package com.docsummarizer.security;

import com.docsummarizer.entity.User;
import com.docsummarizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

/**
 * Custom implementation of Spring Security's {@link UserDetailsService}.
 *
 * <p>Bridges the application's {@link User} entity with Spring Security
 * by loading user records from the database and converting them into
 * {@link UserDetails} instances that the framework can use for
 * authentication and authorization.</p>
 *
 * @author DocSummarizer
 * @since 1.0
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    /** Repository for querying user records from the database. */
    private final UserRepository userRepository;

    /**
     * Loads a user by their username for authentication purposes.
     *
     * <p>Retrieves the {@link User} entity from the database via
     * {@link UserRepository#findByUsername(String)}. If no user is found,
     * a {@link UsernameNotFoundException} is thrown to signal Spring
     * Security that authentication should fail.</p>
     *
     * <p>The returned {@link UserDetails} object carries the user's
     * username, hashed password, and an empty authorities list (roles
     * can be added later as needed).</p>
     *
     * @param username the username identifying the user to load
     * @return a fully populated {@link UserDetails} instance
     * @throws UsernameNotFoundException if no user exists with the given username
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        log.debug("Loading user details for username: {}", username);

        // Fetch the user entity or throw if not found
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> {
                    log.warn("Authentication failed — user not found: {}", username);
                    return new UsernameNotFoundException(
                            "User not found with username: " + username
                    );
                });

        // Convert the domain entity to a Spring Security UserDetails object
        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                Collections.emptyList()   // No granted authorities for now
        );
    }
}
