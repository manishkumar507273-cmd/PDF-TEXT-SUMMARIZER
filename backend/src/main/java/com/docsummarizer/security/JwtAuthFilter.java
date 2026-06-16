package com.docsummarizer.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT authentication filter that intercepts every HTTP request once.
 *
 * <p>Extracts the Bearer token from the {@code Authorization} header,
 * validates it, and populates the {@link SecurityContextHolder} with
 * the authenticated user's details so that downstream filters and
 * controllers can access the principal.</p>
 *
 * @author DocSummarizer
 * @since 1.0
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    /** Prefix expected before the JWT in the Authorization header. */
    private static final String BEARER_PREFIX = "Bearer ";

    /** Utility for JWT token operations (generate, parse, validate). */
    private final JwtUtil jwtUtil;

    /** Service to load user details from the database by username. */
    private final CustomUserDetailsService customUserDetailsService;

    /**
     * Filters each incoming request to authenticate via JWT.
     *
     * <p>Processing steps:</p>
     * <ol>
     *   <li>Read the {@code Authorization} header.</li>
     *   <li>If it starts with "Bearer ", extract the raw JWT token.</li>
     *   <li>Extract the username from the token.</li>
     *   <li>If the username is valid and no authentication exists yet in
     *       the security context, load the {@link UserDetails} and verify
     *       the token.</li>
     *   <li>On successful validation, set the authentication in the
     *       {@link SecurityContextHolder}.</li>
     * </ol>
     *
     * @param request     the incoming HTTP request
     * @param response    the outgoing HTTP response
     * @param filterChain the remaining filter chain to continue processing
     * @throws ServletException if a servlet error occurs
     * @throws IOException      if an I/O error occurs
     */
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        // Step 1: Retrieve the Authorization header
        String authHeader = request.getHeader("Authorization");

        // Step 2: Check for Bearer prefix; skip filter if absent
        if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        // Step 3: Extract the JWT token and the username it contains
        String token = authHeader.substring(BEARER_PREFIX.length());
        String username = jwtUtil.extractUsername(token);

        // Step 4: Authenticate if username is present and no auth exists yet
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            // 4a: Load user details from the database
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);

            // 4b: Validate the token against the loaded user
            if (jwtUtil.isTokenValid(token, userDetails.getUsername())) {

                // Create an authentication token with user details and authorities
                var authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );

                // 4c: Attach request-specific details (remote address, session, etc.)
                authToken.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request)
                );

                // 4d: Store the authentication in the security context
                SecurityContextHolder.getContext().setAuthentication(authToken);

                log.debug("Authenticated user '{}' via JWT", username);
            }
        }

        // Step 5: Continue the filter chain regardless of authentication outcome
        filterChain.doFilter(request, response);
    }
}
