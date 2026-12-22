package com.freesolo.api.config;

import com.freesolo.api.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            // Picks up the CorsConfigurationSource bean from WebConfig. Without
            // this the security chain rejects browser preflights before CORS is
            // ever applied, which surfaces in the client as a 403.
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // CORS preflights carry no credentials by design — they must be
                // answered before any authorization rule applies.
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // Public auth endpoints
                .requestMatchers("/api/auth/**").permitAll()
                // Public read endpoints
                .requestMatchers(HttpMethod.GET, "/api/experiences").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/experiences/featured").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/experiences/{id}").permitAll()
                // Signed-in owner's own venues; listed before the public {id} read it would match.
                .requestMatchers(HttpMethod.GET, "/api/businesses/mine").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/businesses").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/businesses/{id}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/reviews").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/users/{id}").permitAll()
                // Trip planner: anyone can search places and preview routes (rate-limited)
                .requestMatchers(HttpMethod.GET, "/api/routing/status", "/api/routing/places").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/routing/directions").permitAll()
                // The history game: anyone can browse cities and play free lessons
                .requestMatchers(HttpMethod.GET, "/api/play/ranks", "/api/play/cities", "/api/play/cities/{id}",
                        "/api/play/lessons/{id}", "/api/play/leaderboard").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/play/journeys", "/api/play/lessons/{id}/attempts").permitAll()
                // Application submission (unauthenticated)
                .requestMatchers(HttpMethod.POST, "/api/applications").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/applications/{reference}/status").permitAll()
                // Unsubscribe (unauthenticated)
                .requestMatchers(HttpMethod.GET, "/api/unsubscribe").permitAll()
                // Health check
                .requestMatchers("/actuator/health").permitAll()
                // Metrics answer only when MANAGEMENT_ENDPOINTS exposes them; keep the
                // path private at the proxy (see docs/observability.md).
                .requestMatchers(HttpMethod.GET, "/actuator/prometheus").permitAll()
                // OpenAPI. /v3/api-docs.yaml is a sibling path, not a child of
                // /v3/api-docs, so it needs its own matcher; /webjars/** serves
                // the Swagger UI assets.
                .requestMatchers(
                        "/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml",
                        "/swagger-ui", "/swagger-ui/**", "/swagger-ui.html",
                        "/webjars/**").permitAll()
                // Admin GET endpoints: accessible to admin + business dashboard users
                .requestMatchers(HttpMethod.GET, "/api/admin/**").hasAnyRole("ADMIN", "BUSINESS")
                // Admin mutating endpoints: admin only
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // Everything else requires auth
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
