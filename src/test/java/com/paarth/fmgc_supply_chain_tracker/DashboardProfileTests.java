package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key="
})
@Transactional
class DashboardProfileTests {

    private static final byte[] SAMPLE_PNG = new byte[] {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    };

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AccountService accounts;

    @Autowired
    private AppUserRepository users;

    @Test
    void farmerAndLogisticsUsersCanSaveValidMobileNumberOnOverview() throws Exception {
        for (String role : new String[] { "FARMER", "LOGISTICS" }) {
            String email = "mobile-" + role.toLowerCase() + "-" + UUID.randomUUID() + "@example.test";
            accounts.register(email, "secure-password-123", role, "Test User",
                    "F-101", "Karveer plot", "MH-09-AB-1234", "Deccan Transport", null, null);

            mockMvc.perform(get("/dashboard").with(user(email).roles(role)))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("<span>01</span>Profile</a>")))
                    .andExpect(content().string(containsString("Not added")))
                    .andExpect(content().string(containsString("Add mobile no.")));

            MvcResult invalid = mockMvc.perform(post("/dashboard/profile/mobile")
                            .with(user(email).roles(role))
                            .with(SecurityMockMvcRequestPostProcessors.csrf())
                            .param("mobileNumber", "123"))
                    .andExpect(status().is3xxRedirection())
                    .andExpect(redirectedUrl("/dashboard"))
                    .andReturn();

            mockMvc.perform(get("/dashboard").with(user(email).roles(role)).flashAttrs(invalid.getFlashMap()))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("Enter a valid mobile number")));

            MvcResult saved = mockMvc.perform(post("/dashboard/profile/mobile")
                            .with(user(email).roles(role))
                            .with(SecurityMockMvcRequestPostProcessors.csrf())
                            .param("mobileNumber", "+91 98224 51902"))
                    .andExpect(status().is3xxRedirection())
                    .andExpect(redirectedUrl("/dashboard"))
                    .andReturn();

            mockMvc.perform(get("/dashboard").with(user(email).roles(role)).flashAttrs(saved.getFlashMap()))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("+91 98224 51902")))
                    .andExpect(content().string(containsString("Mobile number updated.")));

            AppUser persisted = users.findByEmailIgnoreCase(email).orElseThrow();
            assertEquals("+91 98224 51902", persisted.getMobileNumber());
        }
    }

    @Test
    void userCanUploadFetchAndRemoveProfilePhotoAndInvalidFilesAreRejected() throws Exception {
        String email = "avatar-" + UUID.randomUUID() + "@example.test";
        accounts.register(email, "secure-password-123", "LOGISTICS", "Zubin Carrier",
                null, null, "MH-10-XY-9999", "Sahyadri Freight", null, null);

        mockMvc.perform(get("/dashboard/profile/avatar").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isNotFound());

        MockMultipartFile svgUpload = new MockMultipartFile(
                "avatar", "evil.svg", "image/svg+xml", "<svg></svg>".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/dashboard/profile/avatar")
                        .file(svgUpload)
                        .header("Accept", "application/json")
                        .with(user(email).roles("LOGISTICS"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Upload a valid PNG, JPEG, or WebP image."));

        MockMultipartFile pngUpload = new MockMultipartFile(
                "avatar", "photo.png", "image/png", SAMPLE_PNG);
        mockMvc.perform(multipart("/dashboard/profile/avatar")
                        .file(pngUpload)
                        .header("Accept", "application/json")
                        .with(user(email).roles("LOGISTICS"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true));

        mockMvc.perform(get("/dashboard").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("/dashboard/profile/avatar")))
                .andExpect(content().string(containsString("Change photo")));

        mockMvc.perform(get("/dashboard/profile/avatar").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andExpect(content().bytes(SAMPLE_PNG));

        mockMvc.perform(post("/dashboard/profile/avatar/remove")
                        .with(user(email).roles("LOGISTICS"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"));

        mockMvc.perform(get("/dashboard").with(user(email).roles("LOGISTICS")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Upload photo")))
                .andExpect(content().string(not(containsString("Change photo"))));
    }

    @Test
    void millOperatorMenuStillShowsOverview() throws Exception {
        String email = "mill-menu-" + UUID.randomUUID() + "@example.test";
        accounts.register(email, "secure-password-123", "MILL", "Mill Operator",
                null, null, null, null, "Test Mill", "MH-LIC-101");

        mockMvc.perform(get("/dashboard").with(user(email).roles("MILL")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<span>01</span>Overview</a>")))
                .andExpect(content().string(not(containsString("<span>01</span>Profile</a>"))));
    }
}
