package com.paarth.fmgc_supply_chain_tracker.config;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Locale;

@Configuration
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    UserDetailsService userDetailsService(AppUserRepository users) {
        return email -> users.findByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new UsernameNotFoundException("Account not found"));
    }

    @Bean
    OAuth2UserService<OAuth2UserRequest, OAuth2User> googleUserService(AccountService accounts) {
        DefaultOAuth2UserService google = new DefaultOAuth2UserService();
        return request -> {
            OAuth2User profile = google.loadUser(request);
            String pendingRole = pendingSignupRole();
            if (!Boolean.TRUE.equals(profile.getAttribute("email_verified"))) {
                throw new OAuth2AuthenticationException(new OAuth2Error("unverified_email"));
            }
            String email = profile.getAttribute("email");
            AppUser user;
            try {
                user = accounts.resolveGoogleUser(email, profile.getAttribute("name"), pendingRole);
            } catch (AccountService.NoGoogleAccountException noAccount) {
                throw new OAuth2AuthenticationException(new OAuth2Error("no_google_account"), noAccount);
            } catch (AccountService.GoogleRoleMismatchException roleMismatch) {
                throw new OAuth2AuthenticationException(new OAuth2Error("google_role_mismatch"), roleMismatch);
            } catch (IllegalArgumentException invalidProfile) {
                throw new OAuth2AuthenticationException(new OAuth2Error("invalid_google_profile"), invalidProfile);
            }
            return new DefaultOAuth2User(user.getAuthorities(), profile.getAttributes(), "sub");
        };
    }

    @Bean
    AuthenticationSuccessHandler roleSuccessHandler(ProfileService profiles, AuthRateLimitService rateLimits) {
        return (request, response, authentication) -> {
            String role = authentication.getAuthorities().stream()
                    .map(authority -> authority.getAuthority())
                    .filter(authority -> authority.equals("ROLE_FARMER") || authority.equals("ROLE_LOGISTICS") || authority.equals("ROLE_MILL"))
                    .findFirst()
                    .orElse(null);
            if (role == null) {
                response.sendRedirect("/login?error=role");
                return;
            }
            rateLimits.recordLoginSuccess(request.getRemoteAddr(), authentication.getName());
            profiles.ensureFarmerIdOnLogin(authentication);
            response.sendRedirect(profiles.isComplete(authentication) ? "/dashboard" : "/signup/complete");
        };
    }

    @Bean
    AuthenticationFailureHandler loginFailureHandler(AuthRateLimitService rateLimits) {
        return (request, response, exception) -> {
            boolean blocked = rateLimits.recordLoginFailure(request.getRemoteAddr(), request.getParameter("email"));
            response.sendRedirect(blocked ? "/login?error=rate_limit" : "/login?error=login");
        };
    }

    @Bean
    AuthenticationFailureHandler googleFailureHandler() {
        return (request, response, exception) -> response.sendRedirect(
                hasOAuthError(exception, "no_google_account")
                        ? "/signup?notice=no-google-account"
                        : hasOAuthError(exception, "google_role_mismatch")
                        ? "/signup?notice=google-role-mismatch" : "/login?error=google");
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http,
                                           AuthenticationSuccessHandler roleSuccessHandler,
                                           AuthenticationFailureHandler loginFailureHandler,
                                           AuthRateLimitFilter authRateLimitFilter,
                                           OAuth2UserService<OAuth2UserRequest, OAuth2User> googleUserService,
                                           ObjectProvider<ClientRegistrationRepository> registrations) throws Exception {
        http.addFilterBefore(authRateLimitFilter, UsernamePasswordAuthenticationFilter.class)
                .headers(headers -> headers.contentSecurityPolicy(csp -> csp.policyDirectives(
                        "default-src 'self'; "
                                + "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
                                + "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                                + "font-src 'self' data: https://fonts.gstatic.com; "
                                + "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://tile.openstreetmap.org https://*.basemaps.cartocdn.com; "
                                + "connect-src 'self' https://router.project-osrm.org https://api.open-meteo.com; "
                                + "frame-ancestors 'self'; "
                                + "base-uri 'self'; "
                                + "form-action 'self' https://accounts.google.com")))
                .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/analytics", "/auth", "/login", "/register", "/signup", "/signup/details", "/signup/google", "/hello", "/css/**", "/js/**", "/images/**", "/vendor/**", "/manifest.webmanifest", "/sw.js", "/offline.html", "/.well-known/**", "/oauth2/**", "/login/oauth2/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/analytics/historical").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/enso").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/integration-status").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/info").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/analytics/insights").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/season-parameters/current").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers(HttpMethod.GET, "/api/pricing-policy/current").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/api/me", "/api/events").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/mills").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers(HttpMethod.POST, "/api/me/mill").hasRole("MILL")
                        .requestMatchers(HttpMethod.GET, "/api/plots").hasRole("FARMER")
                        .requestMatchers(HttpMethod.GET, "/api/farmer/payouts/**").hasRole("FARMER")
                        .requestMatchers(HttpMethod.GET, "/api/vehicles").hasRole("LOGISTICS")
                        .requestMatchers(HttpMethod.GET, "/api/trips/*/bids").hasAnyRole("FARMER", "LOGISTICS")
                        .requestMatchers(HttpMethod.POST, "/api/trips/*/bids").hasRole("LOGISTICS")
                        .requestMatchers(HttpMethod.POST, "/api/trips/*/award").hasRole("FARMER")
                        .requestMatchers(HttpMethod.POST, "/api/trips/*/cancel").hasRole("FARMER")
                        .requestMatchers(HttpMethod.POST, "/api/trips/*/harvest-start").hasRole("FARMER")
                        .requestMatchers(HttpMethod.PATCH, "/api/trips/*/status").hasRole("LOGISTICS")
                        .requestMatchers(HttpMethod.PATCH, "/api/trips/*/schedule").hasRole("FARMER")
                        .requestMatchers(HttpMethod.POST, "/api/trips/*/reschedule-request").hasRole("LOGISTICS")
                        .requestMatchers(HttpMethod.POST, "/api/trips").hasRole("FARMER")
                        .requestMatchers(HttpMethod.GET, "/api/trips", "/api/trips/*", "/api/trips/*/pass.pdf").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/api/mill/weighbridge/**").hasRole("MILL")
                        .requestMatchers("/api/alerts/**").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/api/health/integrations").hasRole("MILL")
                        .requestMatchers("/api/demo/reset").hasRole("MILL")
                        .requestMatchers(HttpMethod.GET, "/api/weather", "/api/route").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/portal/farmer", "/portal/farmer/**").hasRole("FARMER")
                        .requestMatchers("/portal/logistics", "/portal/logistics/**", "/route-tracker").hasRole("LOGISTICS")
                        .requestMatchers("/portal/mill", "/portal/mill/**", "/locations", "/api/locations/**").hasRole("MILL")
                        .requestMatchers("/alerts").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/api/analytics/**", "/api/mill/**").hasRole("MILL")
                        .requestMatchers(HttpMethod.GET, "/api/route-tracker/**").hasAnyRole("FARMER", "LOGISTICS", "MILL")
                        .requestMatchers("/api/route-tracker/**").hasRole("LOGISTICS")
                        .requestMatchers("/shipments", "/api/sugarcane-shipments/**").hasRole("MILL")
                        .requestMatchers(HttpMethod.GET, "/api/mill-shipments", "/api/mill-shipments/*", "/api/mill-shipments/*/bids", "/api/mill-shipments/*/history").hasAnyRole("MILL", "LOGISTICS")
                        .requestMatchers(HttpMethod.POST, "/api/mill-shipments", "/api/mill-shipments/*/award", "/api/mill-shipments/*/deliver", "/api/mill-shipments/*/cancel").hasRole("MILL")
                        .requestMatchers(HttpMethod.PATCH, "/api/mill-shipments/*/schedule").hasRole("MILL")
                        .requestMatchers(HttpMethod.POST, "/api/mill-shipments/*/bids", "/api/mill-shipments/*/reschedule-request").hasRole("LOGISTICS")
                        .requestMatchers(HttpMethod.PATCH, "/api/mill-shipments/*/status").hasRole("LOGISTICS")
                        .anyRequest().authenticated())
                .exceptionHandling(errors -> errors.accessDeniedHandler(apiAccessDeniedHandler()))
                .formLogin(form -> form.loginPage("/login")
                        .loginProcessingUrl("/login")
                        .usernameParameter("email")
                        .successHandler(roleSuccessHandler)
                        .failureHandler(loginFailureHandler)
                        .permitAll())
                .logout(logout -> logout
                        .clearAuthentication(true)
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                        .logoutSuccessUrl("/login?logout")
                        .permitAll());

        if (isGoogleConfigured(registrations.getIfAvailable())) {
            http.oauth2Login(oauth -> oauth
                    .loginPage("/login")
                    .userInfoEndpoint(userInfo -> userInfo.userService(googleUserService))
                    .successHandler(roleSuccessHandler)
                    .failureHandler(googleFailureHandler()));
        }
        return http.build();
    }

    public static boolean isGoogleConfigured(ClientRegistrationRepository registrations) {
        if (registrations == null) return false;
        var google = registrations.findByRegistrationId("google");
        if (google == null) return false;
        String clientId = google.getClientId();
        String clientSecret = google.getClientSecret();
        return clientId != null && !clientId.isBlank() && !clientId.startsWith("replace-with-")
                && clientSecret != null && !clientSecret.isBlank() && !clientSecret.startsWith("replace-with-");
    }

    private static String pendingSignupRole() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs)) return null;
        HttpServletRequest request = attrs.getRequest();
        var session = request.getSession(false);
        if (session == null) return null;
        Object role = session.getAttribute("pendingSignupRole");
        session.removeAttribute("pendingSignupRole");
        return role instanceof String value ? value : null;
    }

    private static boolean hasOAuthError(Throwable error, String code) {
        for (Throwable current = error; current != null; current = current.getCause()) {
            if (current instanceof OAuth2AuthenticationException oauth && code.equals(oauth.getError().getErrorCode())) return true;
        }
        return false;
    }

    private static AccessDeniedHandler apiAccessDeniedHandler() {
        return (request, response, exception) -> {
            if (request.getRequestURI().startsWith("/api/")) {
                response.setStatus(403); response.setContentType("application/json");
                response.getWriter().write("{\"message\":\"Access denied\"}");
            } else response.sendError(403);
        };
    }
}
