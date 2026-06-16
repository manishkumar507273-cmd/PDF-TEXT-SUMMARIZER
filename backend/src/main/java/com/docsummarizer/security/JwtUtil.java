package com.docsummarizer.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Utility component for JSON Web Token (JWT) operations.
 *
 * <p>Provides methods to generate, parse, and validate JWTs used for
 * stateless authentication. Tokens are signed with HMAC-SHA256 using
 * a configurable secret key and expiration duration.</p>
 *
 * @author DocSummarizer
 * @since 1.0
 */
@Slf4j
@Component
public class JwtUtil {

    /** Secret key used for signing and verifying JWT tokens. */
    @Value("${app.jwt.secret}")
    private String secret;

    /** Token expiration duration in milliseconds. */
    @Value("${app.jwt.expiration}")
    private long expiration;

    /**
     * Generates a JWT token for the given username.
     *
     * <p>The token includes the username as its subject, the current
     * timestamp as the issued-at date, and an expiration computed
     * from the configured duration.</p>
     *
     * @param username the username to embed as the token subject
     * @return a compact, URL-safe JWT string
     */
    public String generateToken(String username) {
        log.debug("Generating JWT token for user: {}", username);

        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Extracts the username (subject) from the given JWT token.
     *
     * @param token the JWT token to parse
     * @return the username stored as the token's subject claim
     */
    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    /**
     * Validates whether the given token is valid for the specified username.
     *
     * <p>A token is considered valid if its embedded subject matches the
     * provided username and the token has not yet expired.</p>
     *
     * @param token    the JWT token to validate
     * @param username the expected username to match against the token's subject
     * @return {@code true} if the token is valid; {@code false} otherwise
     */
    public boolean isTokenValid(String token, String username) {
        String extractedUsername = extractUsername(token);
        boolean isValid = extractedUsername.equals(username) && !isTokenExpired(token);

        log.debug("Token validation for user '{}': {}", username, isValid);
        return isValid;
    }

    // ──────────────────────────────────────────────────────────────
    // Private helpers
    // ──────────────────────────────────────────────────────────────

    /**
     * Checks whether the token's expiration date is before the current time.
     *
     * @param token the JWT token to inspect
     * @return {@code true} if the token has expired
     */
    private boolean isTokenExpired(String token) {
        return extractAllClaims(token)
                .getExpiration()
                .before(new Date());
    }

    /**
     * Parses and returns all claims contained in the JWT token.
     *
     * @param token the JWT token to parse
     * @return the {@link Claims} payload from the token
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Derives the HMAC-SHA signing key from the configured secret string.
     *
     * @return a {@link SecretKey} suitable for HS256 signing and verification
     */
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
}
