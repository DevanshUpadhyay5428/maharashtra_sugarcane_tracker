package com.paarth.fmgc_supply_chain_tracker.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Enforces rate limits and short lockouts on /login, /register, and /signup/google.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {
    private final AuthRateLimitService rateLimits;

    public AuthRateLimitFilter(AuthRateLimitService rateLimits) {
        this.rateLimits = rateLimits;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        String contextPath = request.getContextPath();
        if (contextPath != null && !contextPath.isEmpty() && path.startsWith(contextPath)) {
            path = path.substring(contextPath.length());
        }

        String ip = request.getRemoteAddr();
        if ("/login".equals(path)) {
            String email = request.getParameter("email");
            if (rateLimits.isLoginBlocked(ip, email)) {
                response.sendRedirect(request.getContextPath() + "/login?error=rate_limit");
                return;
            }
        } else if ("/register".equals(path) || "/signup/google".equals(path)) {
            if (!rateLimits.allowSignupAttempt(ip, path)) {
                response.sendRedirect(request.getContextPath() + "/login?error=rate_limit");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
