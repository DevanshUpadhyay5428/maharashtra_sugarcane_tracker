package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.SugarMill;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarMillRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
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
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key=",
        "app.mill.payout-excel-path=${java.io.tmpdir}/mahacane-test-upi-payouts.xlsx"
})
@Transactional
class FarmerUpiPaymentTests {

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

    @Autowired
    private SugarMillRepository mills;

    @Test
    void farmerCanSaveUpiAndQrAndMillCanFetchBothBySymbolicFarmerId() throws Exception {
        String farmerId = "Ab@1#2$3%4";
        String farmerEmail = "upi-farmer-" + UUID.randomUUID() + "@example.test";
        String millEmail = "upi-mill-" + UUID.randomUUID() + "@example.test";
        String logisticsEmail = "upi-logistics-" + UUID.randomUUID() + "@example.test";

        accounts.register(farmerEmail, "secure-password-123", "FARMER", "Ramesh Patil",
                farmerId, "Karveer, Kolhapur", null, null, null, null);
        accounts.register(millEmail, "secure-password-123", "MILL", "Datta Mill Operator",
                null, null, null, null, "Datta Mill", "MH-LIC-888");
        accounts.register(logisticsEmail, "secure-password-123", "LOGISTICS", "Fleet Carrier",
                null, null, "MH-09-AB-1111", "Sahyadri Carriers", null, null);

        SugarMill mill = mills.findAll().stream().findFirst().orElseThrow();
        AppUser millUser = users.findByEmailIgnoreCase(millEmail).orElseThrow();
        millUser.setMillId(mill.getId());
        users.save(millUser);

        // Invalid UPI ID rejected
        MvcResult badUpi = mockMvc.perform(post("/dashboard/profile/upi")
                        .with(user(farmerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("upiId", "not-a-upi-id"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"))
                .andReturn();
        assertTrue(String.valueOf(badUpi.getFlashMap().get("upiError")).contains("valid UPI ID"));

        // Non-farmer cannot set farmer UPI ID
        MvcResult deniedUpi = mockMvc.perform(post("/dashboard/profile/upi")
                        .with(user(logisticsEmail).roles("LOGISTICS"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("upiId", "carrier@okaxis"))
                .andExpect(status().is3xxRedirection())
                .andReturn();
        assertTrue(String.valueOf(deniedUpi.getFlashMap().get("upiError")).contains("only available for farmer"));

        // Farmer saves valid UPI ID
        mockMvc.perform(post("/dashboard/profile/upi")
                        .with(user(farmerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("upiId", "ramesh.patil@okaxis"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"));

        AppUser savedFarmer = users.findByEmailIgnoreCase(farmerEmail).orElseThrow();
        assertEquals("ramesh.patil@okaxis", savedFarmer.getUpiId());

        // SVG QR upload rejected
        MockMultipartFile badQr = new MockMultipartFile(
                "qrCode", "bad.svg", "image/svg+xml", "<svg></svg>".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/dashboard/profile/upi-qr")
                        .file(badQr)
                        .header("Accept", "application/json")
                        .with(user(farmerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Upload a valid PNG, JPEG, or WebP QR code image."));

        // Valid PNG QR upload accepted and rendered on Overview
        MockMultipartFile goodQr = new MockMultipartFile(
                "qrCode", "upi-qr.png", "image/png", SAMPLE_PNG);
        mockMvc.perform(multipart("/dashboard/profile/upi-qr")
                        .file(goodQr)
                        .header("Accept", "application/json")
                        .with(user(farmerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true));

        mockMvc.perform(get("/dashboard").with(user(farmerEmail).roles("FARMER")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("ramesh.patil@okaxis")))
                .andExpect(content().string(containsString("/dashboard/profile/upi-qr")));

        // Mill looks up farmer payment info using symbolic Farmer ID
        mockMvc.perform(get("/api/mill/weighbridge/farmer-payment")
                        .queryParam("farmerId", farmerId)
                        .with(user(millEmail).roles("MILL")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.found").value(true))
                .andExpect(jsonPath("$.farmerId").value(farmerId))
                .andExpect(jsonPath("$.farmerName").value("Ramesh Patil"))
                .andExpect(jsonPath("$.upiId").value("ramesh.patil@okaxis"))
                .andExpect(jsonPath("$.hasUpiQr").value(true))
                .andExpect(jsonPath("$.qrUrl").value(containsString("/api/mill/weighbridge/farmer-qr?farmerId=")));

        // Mill fetches QR bytes cleanly with nosniff header
        mockMvc.perform(get("/api/mill/weighbridge/farmer-qr")
                        .queryParam("farmerId", farmerId)
                        .with(user(millEmail).roles("MILL")))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().contentType("image/png"))
                .andExpect(content().bytes(SAMPLE_PNG));

        // Non-mill roles cannot access mill UPI lookup endpoints
        mockMvc.perform(get("/api/mill/weighbridge/farmer-payment")
                        .queryParam("farmerId", farmerId)
                        .with(user(farmerEmail).roles("FARMER")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/mill/weighbridge/farmer-qr")
                        .queryParam("farmerId", farmerId)
                        .with(user(logisticsEmail).roles("LOGISTICS")))
                .andExpect(status().isForbidden());

        // Mill confirms payout for that farmer ID
        String payload = """
                {
                  "farmerId": "%s",
                  "farmerName": "Ramesh Patil",
                  "caneVariety": "Co 86032",
                  "grossWeightMt": 50.0,
                  "tareWeightMt": 10.0,
                  "trashDeductionPct": 2.0,
                  "polPct": 13.5,
                  "brixPct": 20.0,
                  "reducingSugarsPct": 0.35,
                  "dextranPpm": 120
                }
                """.formatted(farmerId);
        mockMvc.perform(post("/api/mill/weighbridge")
                        .with(user(millEmail).roles("MILL"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payoutConfirmed").value(true))
                .andExpect(jsonPath("$.farmerId").value(farmerId));

        // Farmer can remove QR cleanly
        mockMvc.perform(post("/dashboard/profile/upi-qr/remove")
                        .with(user(farmerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"));

        mockMvc.perform(get("/api/mill/weighbridge/farmer-qr")
                        .queryParam("farmerId", farmerId)
                        .with(user(millEmail).roles("MILL")))
                .andExpect(status().isNotFound());
    }
}
