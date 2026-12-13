package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key=",
        "app.twa.sha256-fingerprints="
})
@Transactional
class PwaAndAssetLinksTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AccountService accounts;

    @Test
    void manifestServiceWorkerAndPwaAssetsArePubliclyServed() throws Exception {
        mockMvc.perform(get("/manifest.webmanifest"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("\"MahaCane Tracker\"")))
                .andExpect(content().string(containsString("\"standalone\"")))
                .andExpect(content().string(containsString("/images/icon-192.png")));

        mockMvc.perform(get("/sw.js"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/offline.html"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/js/pwa-register.js"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/images/icon-192.png"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/images/icon-512.png"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/images/icon-maskable-512.png"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/images/apple-touch-icon.png"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/images/mahacane-icon.svg"))
                .andExpect(status().isOk());
    }

    @Test
    void loginPageIncludesManifestAndPwaRegistration() throws Exception {
        mockMvc.perform(get("/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("manifest.webmanifest")))
                .andExpect(content().string(containsString("pwa-register.js")));
    }

    @Test
    void assetLinksReturnsEmptyJsonArrayWhenFingerprintsUnset() throws Exception {
        mockMvc.perform(get("/.well-known/assetlinks.json"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json("[]"));
    }

    @Test
    void incompleteProfileUserIsNotRedirectedOnPwaAndAssetLinksEndpoints() throws Exception {
        String email = "incomplete-pwa-" + UUID.randomUUID() + "@example.test";
        accounts.resolveGoogleUser(email, "Incomplete User", "LOGISTICS");

        mockMvc.perform(get("/dashboard").with(user(email).roles("LOGISTICS")))
                .andExpect(status().is3xxRedirection());

        mockMvc.perform(get("/.well-known/assetlinks.json").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));

        mockMvc.perform(get("/manifest.webmanifest").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("MahaCane Tracker")));

        mockMvc.perform(get("/sw.js").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/offline.html").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk());
    }
}
