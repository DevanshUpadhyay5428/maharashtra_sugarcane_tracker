package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.WeatherService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.ObjectMapper;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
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
class RiskAlertsAndRescheduleTests {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    WeatherService weatherService;

    private final ObjectMapper mapper = new ObjectMapper();

    private MockHttpSession registerAndLogin(String role, String email, String name, String extraVal) throws Exception {
        var req = post("/register")
                .with(csrf())
                .with(r -> { r.setRemoteAddr("10.20.0.1"); return r; })
                .param("email", email)
                .param("password", "Pass@12345")
                .param("role", role)
                .param("displayName", name);
        if ("FARMER".equals(role)) {
            req.param("farmerId", "F-ALT-101").param("plotAddress", extraVal);
        } else if ("LOGISTICS".equals(role)) {
            req.param("vehicleNumber", extraVal).param("contractorName", "Alert Fleet");
        } else if ("MILL".equals(role)) {
            req.param("millName", extraVal).param("millLicense", "LIC-ALT-1");
        }
        MvcResult res = mockMvc.perform(req).andExpect(redirectedUrl("/dashboard")).andReturn();
        return (MockHttpSession) res.getRequest().getSession(false);
    }

    @Test
    void routeWeatherAlertsAndReschedulePermissionsWorkAcrossAllThreeRoles() throws Exception {
        when(weatherService.getWeatherForDateWindow(anyDouble(), anyDouble(), anyString(), anyString()))
                .thenReturn(new WeatherService.RouteSlotWeather(37.5, 22.0, 15.0, 502, "heavy rain and fog", 500, "OpenWeather", true));

        MockHttpSession farmerSession = registerAndLogin("FARMER", "alert-farmer@mahacane.test", "Alert Farmer", "Karveer Plot 9");
        MockHttpSession logisticsSession = registerAndLogin("LOGISTICS", "alert-logistics@mahacane.test", "Alert Logistics", "MH-09-AL-1111");
        MockHttpSession millSession = registerAndLogin("MILL", "alert-mill@mahacane.test", "Alert Mill", "Kolhapur Mill");

        // Farmer creates an upcoming trip
        String farmerTripBody = """
                {
                  "plotId": "PLOT-ALT-1",
                  "plotAddress": "Karveer Plot 9",
                  "district": "Kolhapur",
                  "caneVariety": "Co 86032",
                  "cropType": "Adsali",
                  "harvestDate": "2026-12-21",
                  "harvestWindow": "06:00 AM - 09:00 AM",
                  "targetMillId": "MILL-003",
                  "quantityMt": 20.0,
                  "plotLat": 16.6912,
                  "plotLng": 74.2448
                }
                """;
        MvcResult tripRes = mockMvc.perform(post("/api/trips")
                        .session(farmerSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(farmerTripBody))
                .andExpect(status().isOk())
                .andReturn();
        String tripId = mapper.readTree(tripRes.getResponse().getContentAsString()).get("tripId").asText();

        // Alerts show SLIPPERY_ROADS and LOW_VISIBILITY for Farmer & Logistics
        mockMvc.perform(get("/api/alerts").session(farmerSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(tripId)))
                .andExpect(content().string(containsString("SLIPPERY_ROADS")))
                .andExpect(content().string(containsString("LOW_VISIBILITY")));

        // Logistics cannot reschedule directly (403)
        mockMvc.perform(patch("/api/trips/" + tripId + "/schedule")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"harvestDate\":\"2026-12-22\",\"harvestWindow\":\"08:00 AM\"}"))
                .andExpect(status().isForbidden());

        // Logistics can request a reschedule
        mockMvc.perform(post("/api/trips/" + tripId + "/reschedule-request")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\":\"Heavy rain & fog on highway\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tripId").value(tripId));

        // Farmer sees rescheduleRequested=true and reschedules
        mockMvc.perform(get("/api/alerts").session(farmerSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Heavy rain & fog on highway")));

        mockMvc.perform(patch("/api/trips/" + tripId + "/schedule")
                        .session(farmerSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"harvestDate\":\"2026-12-22\",\"harvestWindow\":\"07:00 AM - 10:00 AM\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.harvestDate").value("2026-12-22"));

        // Mill creates outbound shipment; heatwave detected when clear sky & >35C
        when(weatherService.getWeatherForDateWindow(anyDouble(), anyDouble(), anyString(), anyString()))
                .thenReturn(new WeatherService.RouteSlotWeather(38.2, 0.0, 12.0, 800, "clear sky", 10000, "OpenWeather", true));

        String millTripBody = """
                {
                  "originAddress": "Kolhapur Mill",
                  "originLat": 16.7325,
                  "originLng": 74.6042,
                  "destinationCategory": "WAREHOUSE",
                  "destinationAddress": "Pune Central Warehouse",
                  "destLat": 18.5204,
                  "destLng": 73.8567,
                  "cargoType": "Refined Sugar",
                  "quantityMt": 25.0,
                  "pickupDate": "2026-12-21",
                  "pickupWindow": "01:00 PM - 04:00 PM"
                }
                """;
        MvcResult millRes = mockMvc.perform(post("/api/mill-shipments")
                        .session(millSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(millTripBody))
                .andExpect(status().isOk())
                .andReturn();
        String millTripId = mapper.readTree(millRes.getResponse().getContentAsString()).get("shipmentTripId").asText();

        mockMvc.perform(get("/api/alerts").session(millSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(millTripId)))
                .andExpect(content().string(containsString("HEATWAVE")));

        // Logistics cannot reschedule mill shipment directly; can request reschedule
        mockMvc.perform(patch("/api/mill-shipments/" + millTripId + "/schedule")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pickupDate\":\"2026-12-23\",\"pickupWindow\":\"06:00 AM\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/mill-shipments/" + millTripId + "/reschedule-request")
                        .session(logisticsSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\":\"Heatwave >38C in afternoon\"}"))
                .andExpect(status().isOk());

        // Mill reschedules
        mockMvc.perform(patch("/api/mill-shipments/" + millTripId + "/schedule")
                        .session(millSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pickupDate\":\"2026-12-23\",\"pickupWindow\":\"06:00 AM - 09:00 AM\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pickupDate").value("2026-12-23"));

        // Alerts page only has trip weather alerts section (no old corridor/ENSO template link)
        mockMvc.perform(get("/alerts").session(logisticsSession))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Current &amp; Upcoming Trips")))
                .andExpect(content().string(not(containsString("Open Corridor status"))));
    }
}
