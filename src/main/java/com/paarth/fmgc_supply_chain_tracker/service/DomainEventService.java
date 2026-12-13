package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DomainEventService {
    private static final int MAX_CONNECTIONS_PER_USER = 5;
    private final Set<Subscriber> subscribers = ConcurrentHashMap.newKeySet();

    public SseEmitter subscribe(Authentication authentication) {
        String email = email(authentication);
        String role = authentication.getAuthorities().stream().map(a -> a.getAuthority()).filter(a -> a.startsWith("ROLE_")).findFirst().orElse("");
        SseEmitter emitter = new SseEmitter(30 * 60_000L);
        Subscriber subscriber = new Subscriber(email, role, emitter);
        synchronized (subscribers) {
            long activeForUser = subscribers.stream().filter(s -> s.email.equalsIgnoreCase(email)).count();
            if (activeForUser >= MAX_CONNECTIONS_PER_USER) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many live-update connections open for this account");
            }
            subscribers.add(subscriber);
        }
        emitter.onCompletion(() -> subscribers.remove(subscriber));
        emitter.onTimeout(() -> { subscribers.remove(subscriber); emitter.complete(); });
        emitter.onError(error -> subscribers.remove(subscriber));
        return emitter;
    }

    public void publish(String type, String tripId, String farmerEmail, String transporterEmail, String millEmail) {
        for (Subscriber subscriber : subscribers) {
            if (!canReceive(subscriber.role, subscriber.email, type, farmerEmail, transporterEmail, millEmail)) continue;
            boolean sharedMarketplaceRefresh = subscriber.role.equals("ROLE_LOGISTICS") && type.equals("trip-created");
            Map<String, String> data = sharedMarketplaceRefresh ? Map.of("action", "refresh") : Map.of("action", "refresh", "tripId", tripId == null ? "" : tripId);
            try { subscriber.emitter.send(SseEmitter.event().name(type).data(data)); }
            catch (IOException | IllegalStateException disconnected) { subscribers.remove(subscriber); }
        }
    }

    public static boolean canReceive(String role, String email, String type, String farmer, String transporter, String mill) {
        return switch (role) {
            case "ROLE_FARMER" -> email.equalsIgnoreCase(farmer == null ? "" : farmer);
            case "ROLE_LOGISTICS" -> type.equals("trip-created") || type.equals("mill-trip-created") || email.equalsIgnoreCase(transporter == null ? "" : transporter);
            case "ROLE_MILL" -> email.equalsIgnoreCase(mill == null ? "" : mill);
            default -> false;
        };
    }

    @Scheduled(fixedRate = 25_000)
    public void heartbeat() {
        subscribers.removeIf(s -> {
            try { s.emitter.send(SseEmitter.event().name("heartbeat").data("ok")); return false; }
            catch (IOException | IllegalStateException disconnected) { s.emitter.complete(); return true; }
        });
    }

    public static String email(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof AppUser user) return user.getEmail();
        if (principal instanceof OAuth2User user) return user.getAttribute("email");
        return authentication.getName();
    }

    private record Subscriber(String email, String role, SseEmitter emitter) {}
}
