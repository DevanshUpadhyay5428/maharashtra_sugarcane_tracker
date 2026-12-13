package com.paarth.fmgc_supply_chain_tracker.config;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory rate limiter and short-lockout tracker for authentication endpoints.
 */
@Service
public class AuthRateLimitService {
    private static final int MAX_LOGIN_FAILURES = 5;
    private static final int MAX_IP_AUTH_REQUESTS = 20;
    private static final int MAX_SIGNUP_REQUESTS = 10;
    private static final Duration WINDOW = Duration.ofMinutes(10);
    private static final Duration LOCKOUT = Duration.ofMinutes(5);
    private static final int MAX_TRACKED_KEYS = 10_000;

    private static final class WindowState {
        int count;
        Instant windowStart;
        Instant blockedUntil;

        WindowState(Instant now) {
            this.windowStart = now;
        }
    }

    private final ConcurrentHashMap<String, WindowState> states = new ConcurrentHashMap<>();

    public boolean isLoginBlocked(String ip, String email) {
        Instant now = Instant.now();
        if (isKeyBlocked("ip-login:" + safe(ip), now)) {
            return true;
        }
        String normalizedEmail = normalizeEmail(email);
        return !normalizedEmail.isEmpty() && isKeyBlocked("acct:" + safe(ip) + "|" + normalizedEmail, now);
    }

    public boolean recordLoginFailure(String ip, String email) {
        Instant now = Instant.now();
        boolean ipBlocked = incrementAndCheck("ip-login:" + safe(ip), MAX_IP_AUTH_REQUESTS, now);
        String normalizedEmail = normalizeEmail(email);
        boolean acctBlocked = !normalizedEmail.isEmpty()
                && incrementAndCheck("acct:" + safe(ip) + "|" + normalizedEmail, MAX_LOGIN_FAILURES, now);
        return ipBlocked || acctBlocked;
    }

    public void recordLoginSuccess(String ip, String email) {
        String normalizedEmail = normalizeEmail(email);
        if (!normalizedEmail.isEmpty()) {
            states.remove("acct:" + safe(ip) + "|" + normalizedEmail);
        }
    }

    public boolean allowSignupAttempt(String ip, String endpoint) {
        Instant now = Instant.now();
        String key = "signup:" + endpoint + ":" + safe(ip);
        if (isKeyBlocked(key, now)) {
            return false;
        }
        return !incrementAndCheck(key, MAX_SIGNUP_REQUESTS, now);
    }

    private boolean isKeyBlocked(String key, Instant now) {
        WindowState state = states.get(key);
        if (state == null) {
            return false;
        }
        synchronized (state) {
            if (state.blockedUntil != null && now.isBefore(state.blockedUntil)) {
                return true;
            }
            if (state.blockedUntil != null && !now.isBefore(state.blockedUntil)) {
                state.blockedUntil = null;
                state.count = 0;
                state.windowStart = now;
            }
            return false;
        }
    }

    private boolean incrementAndCheck(String key, int limit, Instant now) {
        if (states.size() > MAX_TRACKED_KEYS) {
            states.entrySet().removeIf(entry -> now.isAfter(entry.getValue().windowStart.plus(WINDOW))
                    && (entry.getValue().blockedUntil == null || now.isAfter(entry.getValue().blockedUntil)));
        }
        WindowState state = states.computeIfAbsent(key, ignored -> new WindowState(now));
        synchronized (state) {
            if (state.blockedUntil != null && now.isBefore(state.blockedUntil)) {
                return true;
            }
            if (now.isAfter(state.windowStart.plus(WINDOW))) {
                state.windowStart = now;
                state.count = 0;
                state.blockedUntil = null;
            }
            state.count++;
            if (state.count >= limit) {
                state.blockedUntil = now.plus(LOCKOUT);
                return true;
            }
            return false;
        }
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String safe(String ip) {
        return ip == null || ip.isBlank() ? "unknown" : ip.trim();
    }
}
