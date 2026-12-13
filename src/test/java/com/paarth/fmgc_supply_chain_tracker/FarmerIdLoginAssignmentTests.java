package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.SugarMill;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarMillRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import com.paarth.fmgc_supply_chain_tracker.service.FarmerIdGenerator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key=",
        "app.mill.payout-excel-path=${java.io.tmpdir}/mahacane-test-farmerid-payouts.xlsx"
})
@Transactional
class FarmerIdLoginAssignmentTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AccountService accounts;

    @Autowired
    private AppUserRepository users;

    @Autowired
    private SugarMillRepository mills;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void generatorProducesTenCharMixedLettersNumbersAndSymbols() {
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < 100; i++) {
            String id = FarmerIdGenerator.generate();
            assertEquals(10, id.length());
            assertTrue(FarmerIdGenerator.isValidGeneratedId(id), "Invalid generated ID: " + id);
            seen.add(id);
        }
        assertTrue(seen.size() > 95);
    }

    @Test
    void farmerLoginAssignsPersistentTenCharIdAndMillPayoutReflectsInProfile() throws Exception {
        String farmerEmail = "login-farmer-" + UUID.randomUUID() + "@example.test";
        String millEmail = "login-mill-" + UUID.randomUUID() + "@example.test";
        String password = "secure-password-123";

        accounts.register(farmerEmail, password, "FARMER", "Asha Patil",
                "F-OLD-1", "Karveer plot, Kolhapur", null, null, null, null);
        accounts.register(millEmail, password, "MILL", "Mill Operator",
                null, null, null, null, "Datta Mill", "MH-LIC-501");

        SugarMill mill = mills.findAll().stream().findFirst().orElseThrow();
        AppUser millUser = users.findByEmailIgnoreCase(millEmail).orElseThrow();
        millUser.setMillId(mill.getId());
        users.save(millUser);

        MvcResult login1 = mockMvc.perform(post("/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", farmerEmail)
                        .param("password", password))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"))
                .andReturn();

        AppUser afterFirstLogin = users.findByEmailIgnoreCase(farmerEmail).orElseThrow();
        String assignedId = afterFirstLogin.getFarmerId();
        assertNotNull(assignedId);
        assertEquals(10, assignedId.length());
        assertTrue(FarmerIdGenerator.isValidGeneratedId(assignedId), "Expected 10-char mixed ID, got: " + assignedId);

        // Logging in again keeps the same assigned ID
        mockMvc.perform(post("/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", farmerEmail)
                        .param("password", password))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"));
        assertEquals(assignedId, users.findByEmailIgnoreCase(farmerEmail).orElseThrow().getFarmerId());

        // Mill confirms payout using the farmer's assigned 10-character ID
        String payload = """
                {
                  "farmerId": "%s",
                  "farmerName": "Asha Patil",
                  "caneVariety": "Co 86032",
                  "grossWeightMt": 50.0,
                  "tareWeightMt": 10.0,
                  "trashDeductionPct": 2.0,
                  "polPct": 14.0,
                  "brixPct": 20.0,
                  "reducingSugarsPct": 0.35,
                  "dextranPpm": 100
                }
                """.formatted(assignedId);

        MvcResult savedResult = mockMvc.perform(post("/api/mill/weighbridge")
                        .with(user(millEmail).roles("MILL"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.farmerId").value(assignedId))
                .andExpect(jsonPath("$.payoutConfirmed").value(true))
                .andReturn();

        JsonNode savedJson = mapper.readTree(savedResult.getResponse().getContentAsString());
        String batchId = savedJson.get("batchId").asText();

        // Farmer's profile (/dashboard) shows both the 10-char Farmer ID and the confirmed mill payout
        MockHttpSession farmerSession = (MockHttpSession) login1.getRequest().getSession(false);
        assertNotNull(farmerSession);
        mockMvc.perform(get("/dashboard").session(farmerSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(assignedId)))
                .andExpect(content().string(containsString(batchId)))
                .andExpect(content().string(containsString("Confirmed Mill Payouts")));
    }
}
