package com.docsummarizer.config;

import com.docsummarizer.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Central security configuration for the application.
 *
 * <p>Configures the Spring Security filter chain with:</p>
 * <ul>
 *   <li>CSRF protection disabled (stateless JWT-based auth).</li>
 *   <li>CORS policy allowing the React frontend at {@code localhost:5173}.</li>
 *   <li>Stateless session management — no HTTP sessions are created.</li>
 *   <li>Public access to authentication endpoints ({@code /api/auth/**}).</li>
 *   <li>JWT filter inserted before the default username/password filter.</li>
 * </ul>
 *
 * @author DocSummarizer
 * @since 1.0
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    /** JWT authentication filter to be added to the security filter chain. */
    private final JwtAuthFilter jwtAuthFilter;

    /**
     * Defines the main security filter chain.
     *
     * <p>Disables CSRF (not needed for stateless APIs), enables CORS,
     * enforces stateless session management, opens up auth endpoints,
     * and registers the {@link JwtAuthFilter} ahead of Spring's default
     * {@link UsernamePasswordAuthenticationFilter}.</p>
     *
     * @param http the {@link HttpSecurity} builder
     * @return the configured {@link SecurityFilterChain}
     * @throws Exception if an error occurs during configuration
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // Disable CSRF — not required for stateless JWT authentication
                .csrf(AbstractHttpConfigurer::disable)

                // Enable CORS with the configured source
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // Use stateless sessions — no server-side session storage
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // Define authorization rules
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints: authentication routes
                        .requestMatchers("/api/auth/**").permitAll()
                        // All other endpoints require authentication
                        .anyRequest().authenticated()
                )

                // Insert JWT filter before the default authentication filter
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)

                .build();
    }

    /**
     * Provides a {@link PasswordEncoder} bean using BCrypt hashing.
     *
     * <p>BCrypt automatically handles salt generation and is considered
     * a strong, adaptive hashing algorithm suitable for password storage.</p>
     *
     * @return a {@link BCryptPasswordEncoder} instance
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Exposes the {@link AuthenticationManager} as a Spring bean.
     *
     * <p>Delegates to Spring's {@link AuthenticationConfiguration} to
     * obtain the default manager, which is wired with our
     * {@link com.docsummarizer.security.CustomUserDetailsService} and
     * {@link PasswordEncoder} automatically.</p>
     *
     * @param authenticationConfiguration Spring's auth configuration
     * @return the configured {@link AuthenticationManager}
     * @throws Exception if the manager cannot be obtained
     */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authenticationConfiguration
    ) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    /**
     * Configures CORS to allow the React development server to communicate
     * with this backend.
     *
     * <p>Allowed settings:</p>
     * <ul>
     *   <li><strong>Origins:</strong> {@code http://localhost:5173}</li>
     *   <li><strong>Methods:</strong> GET, POST, PUT, DELETE, OPTIONS</li>
     *   <li><strong>Headers:</strong> all</li>
     *   <li><strong>Credentials:</strong> enabled (cookies / auth headers)</li>
     * </ul>
     *
     * @return a {@link CorsConfigurationSource} applied to all paths
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        var configuration = new CorsConfiguration();

        // Allow the React dev server origins (Vite may use either port)
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:5174"));

        // Allow common HTTP methods
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        // Allow all request headers
        configuration.setAllowedHeaders(List.of("*"));

        // Allow credentials (cookies, Authorization header)
        configuration.setAllowCredentials(true);

        // Apply the configuration to all URL paths
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
