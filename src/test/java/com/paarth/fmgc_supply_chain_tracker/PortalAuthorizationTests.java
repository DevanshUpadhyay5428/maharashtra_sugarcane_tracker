package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key="
})
@Transactional
class PortalAuthorizationTests {
    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private AccountService accounts;
    @Autowired private TripRepository trips;

    @Test
    void seasonParametersAreAvailableToEachPortalRoleOnly() throws Exception {
        mockMvc.perform(get("/api/season-parameters/current"))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login"));
        for (String role : new String[] {"FARMER", "LOGISTICS", "MILL"}) {
            mockMvc.perform(get("/api/season-parameters/current").with(user("season-" + role).roles(role)))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.seasonLabel").value("2026-27"))
                    .andExpect(jsonPath("$.frpPerQuintal").value(365.0));
        }
    }

    @Test
    @WithMockUser(roles = "FARMER")
    void farmerCanOnlySeeAndAccessFarmerPortal() throws Exception {
        assertPortalAccess("/portal/farmer", "/portal/logistics", "/portal/mill");
        mockMvc.perform(get("/portal/farmer"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Shipments")))
                .andExpect(content().string(not(containsString("href=\"/shipments\""))));
        mockMvc.perform(get("/shipments")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/sugarcane-shipments")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "LOGISTICS")
    void logisticsCanOnlySeeAndAccessLogisticsPortal() throws Exception {
        assertPortalAccess("/portal/logistics", "/portal/farmer", "/portal/mill");
        mockMvc.perform(get("/portal/logistics"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Shipments")))
                .andExpect(content().string(not(containsString("href=\"/shipments\""))));
        mockMvc.perform(get("/shipments")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/sugarcane-shipments")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "MILL")
    void millCanOnlySeeAndAccessMillPortal() throws Exception {
        assertPortalAccess("/portal/mill", "/portal/farmer", "/portal/logistics");
        mockMvc.perform(get("/portal/mill"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("href=\"/shipments\"")))
                .andExpect(content().string(containsString("id=\"mill-ledger-form\"")))
                .andExpect(content().string(containsString("id=\"mill-ledger-rows\"")))
                .andExpect(content().string(containsString("Track your mill's yearly production")));
        mockMvc.perform(get("/shipments")).andExpect(status().isOk());
        mockMvc.perform(get("/api/sugarcane-shipments")).andExpect(status().isOk())
                .andExpect(jsonPath("$", org.hamcrest.Matchers.hasSize(0)));
    }

    @Test
    void signInRedirectsEveryRoleToOverview() throws Exception {
        assertLoginRedirect("FARMER");
        assertLoginRedirect("LOGISTICS");
        assertLoginRedirect("MILL");
    }

    @Test
    void manualSignupCreatesAndSignsInEachRole() throws Exception {
        assertManualSignup("FARMER", "farmerId", "F-77", "plotAddress", "Karveer plot");
        assertManualSignup("LOGISTICS", "vehicleNumber", "MH-09-AA-1234", "contractorName", "Deccan Movers");
        assertManualSignup("MILL", "millName", "Sahyadri Sugar", "millLicense", "MH-MILL-77");
    }

    @Test
    void signupCompletionIsRequiredOnlyForIncompleteProfiles() throws Exception {
        mockMvc.perform(get("/signup/complete")).andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login"));

        AppUser incomplete = accounts.resolveGoogleUser("google-new@example.test", "Google New", "FARMER");
        mockMvc.perform(get("/dashboard").with(user(incomplete)))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/signup/complete"));
        mockMvc.perform(get("/signup/complete").with(user(incomplete)))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("google-new@example.test")))
                .andExpect(content().string(containsString("Farmer ID")));
        mockMvc.perform(post("/signup/complete").with(user(incomplete)).with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("farmerId", "F-88").param("plotAddress", "Satara plot"))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/dashboard"));
        mockMvc.perform(get("/dashboard").with(user(incomplete))).andExpect(status().isOk());
    }

    @Test
    void duplicateSignupKeepsValuesButNeverThePasswordAndLoginErrorIsGeneric() throws Exception {
        String email = registerUser("FARMER");
        MvcResult result = mockMvc.perform(post("/register").with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", email).param("password", "secret-password-999").param("role", "FARMER")
                        .param("displayName", "Keep This Name").param("farmerId", "F-KEEP")
                        .param("plotAddress", "Keep This Plot"))
                .andExpect(status().is3xxRedirection()).andReturn();
        mockMvc.perform(get("/signup/details").param("role", "FARMER").flashAttrs(result.getFlashMap()))
                .andExpect(status().isOk()).andExpect(content().string(containsString(email)))
                .andExpect(content().string(containsString("Keep This Name")))
                .andExpect(content().string(not(containsString("secret-password-999"))));

        mockMvc.perform(post("/login").with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", email).param("password", "wrong-password"))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login?error=login"));
        mockMvc.perform(get("/login").param("error", "login"))
                .andExpect(status().isOk()).andExpect(content().string(containsString("Incorrect email or password")))
                .andExpect(content().string(not(containsString("No account exists"))));
    }

    @Test
    void googleSignupStoresTheChosenRoleInTheSession() throws Exception {
        MvcResult result = mockMvc.perform(post("/signup/google").with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("role", "MILL"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/oauth2/authorization/google"))
                .andReturn();
        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        org.junit.jupiter.api.Assertions.assertNotNull(session);
        org.junit.jupiter.api.Assertions.assertEquals("MILL", session.getAttribute("pendingSignupRole"));
    }

    @Test
    void publicLandingAndSignedInRoleProfilesRenderTheExpectedFlow() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Track sugarcane from farm to mill")))
                .andExpect(content().string(containsString("/signup?role=FARMER")))
                .andExpect(content().string(containsString("/signup?role=LOGISTICS")))
                .andExpect(content().string(containsString("/signup?role=MILL")))
                .andExpect(content().string(not(containsString("data-snapshot-synopsis"))))
                .andExpect(content().string(containsString("href=\"/analytics\">Analytics</a>")));
        mockMvc.perform(get("/analytics"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("canvas-enso-trend")))
                .andExpect(content().string(not(containsString("id=\"sidebar\""))))
                .andExpect(content().string(not(containsString("data-menu"))))
                .andExpect(content().string(not(containsString("New shipment"))))
                .andExpect(content().string(containsString("analytics-back-link")))
                .andExpect(content().string(containsString("aria-label=\"Back to landing page\"")));
        mockMvc.perform(get("/analytics").with(user("farmer@test").roles("FARMER")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("id=\"sidebar\"")))
                .andExpect(content().string(containsString("data-menu")))
                .andExpect(content().string(containsString("New shipment")))
                .andExpect(content().string(not(containsString("Back to landing page"))));
        mockMvc.perform(get("/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Create an account")))
                .andExpect(content().string(not(containsString("portalRole"))))
                .andExpect(content().string(not(containsString("Choose your workspace"))));
        mockMvc.perform(get("/signup").param("role", "LOGISTICS"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("value=\"LOGISTICS\" required")))
                .andExpect(content().string(containsString("checked=\"checked\"")));
        mockMvc.perform(get("/signup/details").param("role", "FARMER"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Farmer ID")))
                .andExpect(content().string(not(containsString("Mill license number"))));
        mockMvc.perform(get("/signup/details").param("role", "BAD"))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/signup"));
        mockMvc.perform(get("/signup/details")).andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/signup"));
        mockMvc.perform(get("/auth")).andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login"));
        mockMvc.perform(get("/auth").param("mode", "register").param("role", "MILL"))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/signup?role=MILL"));
        mockMvc.perform(get("/dashboard"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/login"));

        assertDashboardProfile("FARMER", "Farmer", "Farmer ID");
        assertDashboardProfile("LOGISTICS", "Transporter / Logistics", "Vehicle registration");
        assertDashboardProfile("MILL", "Sugar mill operator", "Mill name");
    }

    @Test
    void weatherAndRouteApisRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/weather").param("lat", "16.7").param("lng", "74.2"))
                .andExpect(status().is3xxRedirection());
        mockMvc.perform(get("/api/route").param("fromLat", "16.7").param("fromLng", "74.2")
                        .param("toLat", "17.0").param("toLng", "75.0"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    @WithMockUser(roles = "FARMER")
    void weatherAndRouteApisRejectOutOfRangeCoordinates() throws Exception {
        mockMvc.perform(get("/api/weather").param("lat", "91").param("lng", "74.2"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/route").param("fromLat", "16.7").param("fromLng", "74.2")
                        .param("toLat", "17.0").param("toLng", "181"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "FARMER")
    void weatherAndRouteApisUseFallbackWhenKeysAreMissing() throws Exception {
        mockMvc.perform(get("/api/weather").param("lat", "16.7").param("lng", "74.2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source", org.hamcrest.Matchers.anyOf(
                        org.hamcrest.Matchers.is("Open-Meteo"),
                        org.hamcrest.Matchers.is("OpenWeather"))));
        mockMvc.perform(get("/api/route").param("fromLat", "16.7").param("fromLng", "74.2")
                        .param("toLat", "17.0").param("toLng", "75.0"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source", org.hamcrest.Matchers.anyOf(
                        org.hamcrest.Matchers.is("osrm"),
                        org.hamcrest.Matchers.is("estimate"))))
                .andExpect(jsonPath("$.distanceKm", org.hamcrest.Matchers.greaterThan(0.0)));
    }

    @Test
    void newWorkflowEndpointsAreRoleGated() throws Exception {
        mockMvc.perform(get("/api/trips")).andExpect(status().is3xxRedirection());
        mockMvc.perform(get("/api/me")).andExpect(status().is3xxRedirection());
        mockMvc.perform(get("/api/health/integrations").with(user("farmer@test").roles("FARMER")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/trips").with(user("farmer@test").roles("FARMER"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/trips").with(user("logistics@test").roles("LOGISTICS"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/trips").with(user("mill@test").roles("MILL"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/alerts").with(user("farmer@test").roles("FARMER"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/mill/weighbridge").with(user("farmer@test").roles("FARMER"))).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/mill/weighbridge").with(user("mill@test").roles("MILL"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/me").with(user("farmer@test").roles("FARMER"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/events").with(user("farmer@test").roles("FARMER"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/health/integrations").with(user("mill@test").roles("MILL"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/trips/none/bids").with(user("mill@test").roles("MILL"))).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/mill/weighbridge").with(user("logistics@test").roles("LOGISTICS"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()).contentType("application/json").content("{}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/demo/reset").with(user("mill@test").roles("MILL")).with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/trips/none/bids").with(user("farmer@test").roles("FARMER")).with(SecurityMockMvcRequestPostProcessors.csrf()).contentType("application/json").content("{\"proposedFareInr\":1}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/trips/none/award").with(user("logistics@test").roles("LOGISTICS")).with(SecurityMockMvcRequestPostProcessors.csrf()).contentType("application/json").content("{\"bidId\":\"none\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void farmerCannotReadAnotherFarmersTrip() throws Exception {
        String ownerEmail = "farmer-a-" + UUID.randomUUID() + "@example.test";
        accounts.register(ownerEmail, "secure-password-123", "FARMER", "Trusted Farmer", "MH-OWN", "Own plot", null, null, null, null);
        MvcResult created = mockMvc.perform(post("/api/trips").with(user(ownerEmail).roles("FARMER"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf()).contentType("application/json")
                        .content("{\"plotId\":\"plot-1\",\"plotAddress\":\"Test plot\",\"district\":\"Satara\",\"caneVariety\":\"Co 86032\",\"cropType\":\"Adsali\",\"harvestDate\":\"2026-12-10\",\"harvestWindow\":\"06:00-10:00\",\"targetMillId\":\"MILL-003\",\"quantityMt\":5,\"plotLat\":17.68,\"plotLng\":74.01,\"farmerName\":\"Forged Name\",\"farmerId\":\"FORGED\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.farmerName").value("Trusted Farmer")).andReturn();
        String tripId = new tools.jackson.databind.ObjectMapper().readTree(created.getResponse().getContentAsString()).path("tripId").asString();
        mockMvc.perform(get("/api/trips/" + tripId).with(user("farmer-b-" + UUID.randomUUID() + "@example.test").roles("FARMER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void millMasterAndSavedResourceRoutesAreRoleLimited() throws Exception {
        for (String role : new String[]{"FARMER", "LOGISTICS", "MILL"}) {
            mockMvc.perform(get("/api/mills").with(user("mills-" + role).roles(role))).andExpect(status().isOk());
        }
        mockMvc.perform(get("/api/plots").with(user("plots-farmer").roles("FARMER"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/plots").with(user("plots-mill").roles("MILL"))).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/vehicles").with(user("vehicles-logistics").roles("LOGISTICS"))).andExpect(status().isOk());
        mockMvc.perform(get("/api/vehicles").with(user("vehicles-farmer").roles("FARMER"))).andExpect(status().isForbidden());
    }

    @Test
    void onlyMillAccountsCanLinkToAReferenceMill() throws Exception {
        String email="mill-link-"+UUID.randomUUID()+"@example.test";
        accounts.register(email,"secure-password-123","MILL","Mill Link Operator",null,null,null,null,"Test Sugar Mill","MH-LICENSE-1");
        mockMvc.perform(post("/api/me/mill").with(user(email).roles("MILL")).with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType("application/json").content("{\"millId\":\"MILL-003\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.millId").value("MILL-003"));
        mockMvc.perform(post("/api/me/mill").with(user("farmer-link").roles("FARMER")).with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType("application/json").content("{\"millId\":\"MILL-003\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void tripGetDoesNotMutateSeededOwnershipAndValidationReturnsMessage() throws Exception {
        var before = trips.findAll().stream().collect(java.util.stream.Collectors.toMap(t -> t.getTripId(), t -> t.getFarmerEmail()));
        mockMvc.perform(get("/api/trips").with(user("read-only-" + UUID.randomUUID() + "@example.test").roles("FARMER"))).andExpect(status().isOk());
        var after = trips.findAll().stream().collect(java.util.stream.Collectors.toMap(t -> t.getTripId(), t -> t.getFarmerEmail()));
        org.junit.jupiter.api.Assertions.assertEquals(before, after);
        String email="validation-"+UUID.randomUUID()+"@example.test";
        accounts.register(email,"secure-password-123","FARMER","Validation Farmer","MH-VAL","Plot",null,null,null,null);
        mockMvc.perform(post("/api/trips").with(user(email).roles("FARMER")).with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType("application/json").content("{\"plotId\":\"p\",\"plotAddress\":\"A\",\"district\":\"B\",\"harvestDate\":\"bad\",\"targetMillId\":\"MILL-003\",\"quantityMt\":-1,\"plotLat\":0,\"plotLng\":0}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
    }

    @Test
    void awardedTripIsVisibleOnlyToOwnerWinnerAndHidesOtherEmails() throws Exception {
        String suffix=UUID.randomUUID().toString();
        String farmer="owner-"+suffix+"@example.test", winner="winner-"+suffix+"@example.test", other="other-"+suffix+"@example.test";
        accounts.register(farmer,"secure-password-123","FARMER","Owner Farmer","F-1","Farm",null,null,null,null);
        accounts.register(winner,"secure-password-123","LOGISTICS","Winning Carrier",null,null,"MH-01-AA-1000","Fleet",null,null);
        accounts.register(other,"secure-password-123","LOGISTICS","Other Carrier",null,null,"MH-01-AA-2000","Fleet",null,null);
        MvcResult created=mockMvc.perform(post("/api/trips").with(user(farmer).roles("FARMER")).with(SecurityMockMvcRequestPostProcessors.csrf())
                .contentType("application/json").content("{\"plotId\":\"P-1\",\"plotAddress\":\"Farm road\",\"district\":\"Satara\",\"harvestDate\":\"2026-12-12\",\"targetMillId\":\"MILL-003\",\"quantityMt\":10,\"plotLat\":17.68,\"plotLng\":74.01,\"farmerName\":\"Forged\"}"))
                .andExpect(status().isOk()).andReturn();
        String tripId=new tools.jackson.databind.ObjectMapper().readTree(created.getResponse().getContentAsString()).path("tripId").asString();
        MvcResult bid=mockMvc.perform(post("/api/trips/"+tripId+"/bids").with(user(winner).roles("LOGISTICS")).with(SecurityMockMvcRequestPostProcessors.csrf())
                .contentType("application/json").content("{\"proposedFareInr\":5000,\"etaPickupHrs\":2,\"vehicleType\":\"Truck\",\"vehicleRegNo\":\"MH-01-AA-1000\",\"transporterName\":\"Forged Carrier\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.transporterName").value("Winning Carrier"))
                .andExpect(jsonPath("$.transporterEmail").value(org.hamcrest.Matchers.nullValue())).andReturn();
        String bidId=new tools.jackson.databind.ObjectMapper().readTree(bid.getResponse().getContentAsString()).path("bidId").asString();
        mockMvc.perform(post("/api/trips/"+tripId+"/award").with(user(farmer).roles("FARMER")).with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType("application/json").content("{\"bidId\":\""+bidId+"\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/trips/"+tripId).with(user(winner).roles("LOGISTICS")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.awardedFareInr").value(5000.0)).andExpect(jsonPath("$.gatePassCode").isNotEmpty())
                .andExpect(jsonPath("$.farmerEmail").value(org.hamcrest.Matchers.nullValue()));
        mockMvc.perform(get("/api/trips/"+tripId).with(user(other).roles("LOGISTICS"))).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/trips/"+tripId+"/bids").with(user(other).roles("LOGISTICS"))).andExpect(status().isOk()).andExpect(jsonPath("$", org.hamcrest.Matchers.hasSize(0)));
    }

    private void assertDashboardProfile(String role, String roleLabel, String detailLabel) throws Exception {
        String email = registerUser(role);
        MvcResult login = mockMvc.perform(post("/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", email)
                        .param("password", "secure-password-123"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"))
                .andReturn();
        MockHttpSession session = (MockHttpSession) login.getRequest().getSession(false);
        mockMvc.perform(get("/dashboard").session(session))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Portal Test User")))
                .andExpect(content().string(containsString(email)))
                .andExpect(content().string(containsString(roleLabel)))
                .andExpect(content().string(containsString(detailLabel)))
                .andExpect(content().string(not(containsString("secure-password-123"))));
    }

    private void assertLoginRedirect(String role) throws Exception {
        String email = registerUser(role);
        MockHttpServletRequestBuilder login = post("/login")
                .with(SecurityMockMvcRequestPostProcessors.csrf())
                .param("email", email)
                .param("password", "secure-password-123");

        mockMvc.perform(login)
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/dashboard"));
    }

    private void assertManualSignup(String role, String firstDetail, String firstValue,
                                    String secondDetail, String secondValue) throws Exception {
        String email = "signup-" + UUID.randomUUID() + "@example.test";
        MvcResult result = mockMvc.perform(post("/register").with(SecurityMockMvcRequestPostProcessors.csrf())
                        .param("email", email).param("password", "secure-password-123")
                        .param("displayName", "New Account User").param("role", role)
                        .param(firstDetail, firstValue).param(secondDetail, secondValue))
                .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/dashboard")).andReturn();
        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        mockMvc.perform(get("/dashboard").session(session))
                .andExpect(status().isOk()).andExpect(content().string(containsString(email)))
                .andExpect(content().string(containsString("New Account User")));
    }

    private String registerUser(String role) {
        String email = "portal-" + UUID.randomUUID() + "@example.test";
        accounts.register(email, "secure-password-123", role, "Portal Test User",
                "FARMER-TEST", "Test plot", "MH-TEST-1234", "Test Transport",
                "Test Mill", "MILL-TEST");
        return email;
    }

    private void assertPortalAccess(String ownPortal, String firstRestrictedPortal,
                                    String secondRestrictedPortal) throws Exception {
        mockMvc.perform(get(ownPortal))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("href=\"" + ownPortal + "\"")))
                .andExpect(content().string(not(containsString("href=\"" + firstRestrictedPortal + "\""))))
                .andExpect(content().string(not(containsString("href=\"" + secondRestrictedPortal + "\""))));

        mockMvc.perform(get(firstRestrictedPortal)).andExpect(status().isForbidden());
        mockMvc.perform(get(secondRestrictedPortal)).andExpect(status().isForbidden());
    }
}
