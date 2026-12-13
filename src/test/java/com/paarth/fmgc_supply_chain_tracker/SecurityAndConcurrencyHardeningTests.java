package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityAndConcurrencyHardeningTests {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    DomainEventService events;

    @Test
    void cspHeaderIsPresentAndVendoredAssetsAreServedLocally() throws Exception {
        mockMvc.perform(get("/login"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Security-Policy", containsString("default-src 'self'")))
                .andExpect(header().string("Content-Security-Policy", containsString("script-src 'self'")));

        mockMvc.perform(get("/vendor/daisyui.css")).andExpect(status().isOk());
        mockMvc.perform(get("/vendor/leaflet/leaflet.js")).andExpect(status().isOk());
        mockMvc.perform(get("/vendor/chart.umd.min.js")).andExpect(status().isOk());
        mockMvc.perform(get("/vendor/lucide.js")).andExpect(status().isOk());
    }

    @Test
    void loginLocksOutAfterRepeatedFailedAttempts() throws Exception {
        String email = "bruteforce-check@mahacane.test";
        for (int i = 0; i < 4; i++) {
            mockMvc.perform(post("/login")
                            .with(csrf())
                            .with(req -> { req.setRemoteAddr("10.0.0.55"); return req; })
                            .param("email", email)
                            .param("password", "wrong-pass"))
                    .andExpect(status().is3xxRedirection())
                    .andExpect(redirectedUrl("/login?error=login"));
        }

        // 5th failure triggers lockout; subsequent attempt is blocked before auth
        mockMvc.perform(post("/login")
                        .with(csrf())
                        .with(req -> { req.setRemoteAddr("10.0.0.55"); return req; })
                        .param("email", email)
                        .param("password", "wrong-pass"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/login?error=rate_limit"));

        mockMvc.perform(post("/login")
                        .with(csrf())
                        .with(req -> { req.setRemoteAddr("10.0.0.55"); return req; })
                        .param("email", email)
                        .param("password", "wrong-pass"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/login?error=rate_limit"));
    }

    @Test
    void sseSubscriptionsAreCappedPerUser() {
        Authentication auth = new UsernamePasswordAuthenticationToken(
                "sse-cap@mahacane.test",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_FARMER")));

        var emitters = new java.util.ArrayList<org.springframework.web.servlet.mvc.method.annotation.SseEmitter>();
        try {
            for (int i = 0; i < 5; i++) {
                emitters.add(events.subscribe(auth));
            }
            ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> events.subscribe(auth));
            assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
        } finally {
            emitters.forEach(org.springframework.web.servlet.mvc.method.annotation.SseEmitter::complete);
        }
    }
}
