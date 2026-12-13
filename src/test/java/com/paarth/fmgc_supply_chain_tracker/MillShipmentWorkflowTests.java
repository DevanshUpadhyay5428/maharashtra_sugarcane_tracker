package com.paarth.fmgc_supply_chain_tracker;

import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MillShipmentWorkflowTests {

    @Autowired
    MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    private MockHttpSession registerAndLogin(String role, String email, String name, String extraField, String extraVal) throws Exception {
        var req = post("/register")
                .with(csrf())
                .with(r -> { r.setRemoteAddr("10.10.0.1"); return r; })
                .param("email", email)
                .param("password", "Pass@12345")
                .param("role", role)
                .param("displayName", name);
        if ("FARMER".equals(role)) {
            req.param("farmerId", "F-OUT-101").param("plotAddress", extraVal);
        } else if ("LOGISTICS".equals(role)) {
            req.param("vehicleNumber", extraVal).param("contractorName", "Fleet Co");
        } else if ("MILL".equals(role)) {
            req.param("millName", extraVal).param("millLicense", "LIC-123");
        }
        MvcResult res = mockMvc.perform(req).andExpect(redirectedUrl("/dashboard")).andReturn();
        return (MockHttpSession) res.getRequest().getSession(false);
    }

    @Test
    void millOutboundShipmentWorkflowIsSeparateFromFarmerAndHasNoDummyData() throws Exception {
        MockHttpSession millSession = registerAndLogin("MILL", "mill-outbound@mahacane.test", "Mill Ops", "millName", "Kolhapur Sugar Mill");
        MockHttpSession logisticsSession = registerAndLogin("LOGISTICS", "log-outbound@mahacane.test", "Highway Carriers", "vehicleNumber", "MH-09-TR-7777");
        MockHttpSession farmerSession = registerAndLogin("FARMER", "farmer-outbound@mahacane.test", "Farmer One", "plotAddress", "Karveer Plot 1");

        // Starts empty (no dummy data)
        MvcResult emptyRes = mockMvc.perform(get("/api/mill-shipments").session(millSession))
                .andExpect(status().isOk())
                .andReturn();
        assertEquals(0, mapper.readTree(emptyRes.getResponse().getContentAsString()).size());

        // Farmer cannot access mill-shipments channel
        mockMvc.perform(get("/api/mill-shipments").session(farmerSession))
                .andExpect(status().isForbidden());

        // Mill creates an outbound shipment to EXPORT_PORT with user-entered addresses
        String createBody = """
                {
                  "originAddress": "Kolhapur Sugar Mill Gate 2",
                  "destinationCategory": "EXPORT_PORT",
                  "destinationAddress": "JNPT Nhava Sheva Terminal, Navi Mumbai",
                  "cargoType": "Refined White Sugar",
                  "quantityMt": 30.0,
                  "pickupDate": "2026-12-20",
                  "pickupWindow": "08:00 AM - 11:00 AM"
                }
                """;
        MvcResult createdRes = mockMvc.perform(post("/api/mill-shipments")
                        .session(millSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.channel").value("MILL_OUTBOUND"))
                .andExpect(jsonPath("$.destinationCategory").value("EXPORT_PORT"))
                .andExpect(jsonPath("$.status").value("open"))
                .andReturn();

        String shipmentTripId = mapper.readTree(createdRes.getResponse().getContentAsString()).get("shipmentTripId").asText();
        assertTrue(shipmentTripId.startsWith("MTRIP-"));

        // Logistics sees it and submits a bid
        mockMvc.perform(get("/api/mill-shipments").session(logisticsSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(shipmentTripId)));

        String bidBody = """
                {
                  "proposedFareInr": 24000,
                  "vehicleRegNo": "MH-09-TR-7777",
                  "vehicleType": "Multi-Axle Bulk Carrier (35 MT)",
                  "etaPickupHrs": 3.0,
                  "notes": "Containerized sugar haulage"
                }
                """;
        MvcResult bidRes = mockMvc.perform(post("/api/mill-shipments/" + shipmentTripId + "/bids")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bidBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("pending"))
                .andReturn();

        String bidId = mapper.readTree(bidRes.getResponse().getContentAsString()).get("bidId").asText();

        // Mill awards the bid
        mockMvc.perform(post("/api/mill-shipments/" + shipmentTripId + "/award")
                        .session(millSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bidId\":\"" + bidId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("awarded"))
                .andExpect(jsonPath("$.gatePassCode").exists());

        // Logistics marks in_transit
        mockMvc.perform(patch("/api/mill-shipments/" + shipmentTripId + "/status")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"in_transit\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("in_transit"));

        // Mill marks delivered
        mockMvc.perform(post("/api/mill-shipments/" + shipmentTripId + "/deliver")
                        .session(millSession)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("delivered"));

        // UI pages render cleanly
        mockMvc.perform(get("/shipments").session(millSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("mill-shipments-root")));
        mockMvc.perform(get("/portal/logistics").session(logisticsSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("logistics_portal.js")));
    }
}
