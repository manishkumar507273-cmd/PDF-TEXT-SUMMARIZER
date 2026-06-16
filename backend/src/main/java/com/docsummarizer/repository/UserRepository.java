package com.docsummarizer.repository;

import com.docsummarizer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Spring Data JPA repository for {@link User} entities.
 * <p>
 * Provides CRUD operations and custom query methods for
 * looking up users by username or email, as well as existence checks
 * to support registration validation.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /** Find a user by their unique username. */
    Optional<User> findByUsername(String username);

    /** Find a user by their unique email address. */
    Optional<User> findByEmail(String email);

    /** Check whether a username is already taken. */
    boolean existsByUsername(String username);

    /** Check whether an email is already registered. */
    boolean existsByEmail(String email);
}
