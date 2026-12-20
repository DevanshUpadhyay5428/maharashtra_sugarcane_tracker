package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.service.RouteService;
import com.paarth.fmgc_supply_chain_tracker.service.TripPassPdfService;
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

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TripPassPdfTests {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    RouteService routeService;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void serviceGeneratesValidPdfBytes() {
        Trip trip = new Trip();
        trip.setTripId("TRIP-PDF-1");
        trip.setGatePassCode("GP-MH-TEST1234");
        trip.setFarmerName("Rajendra Patil");
        trip.setPlotAddress("Shirol, Gat No. 142/B");
        trip.setDistrict("Kolhapur");
        trip.setCaneVariety("Co 86032 (Nira / Nayana)");
        trip.setQuantityMt(48.0);
        trip.setTargetMillName("Varana Cooperative Sugar Factory");
        trip.setHarvestDate("2026-10-18");
        trip.setHarvestWindow("05:30 AM - 09:30 AM");
        trip.setStatus("awarded");

        Bid bid = new Bid();
        bid.setTransporterName("Sahyadri Cane Carriers");
        bid.setVehicleRegNo("MH-09-CV-4821");
        bid.setVehicleType("16T Multi-Axle Truck");
        bid.setProposedFareInr(14500.0);
        bid.setStatus("accepted");

        byte[] pdf = new TripPassPdfService().generatePassPdf(trip, bid);
        assertNotNull(pdf);
        assertTrue(pdf.length > 500);
        String head = new String(pdf, 0, Math.min(8, pdf.length), StandardCharsets.US_ASCII);
        assertTrue(head.startsWith("%PDF-1."), "Expected PDF header, got: " + head);
    }

    @Test
    void endpointStreamsPdfOnlyToAuthorizedParticipants() throws Exception {
        org.mockito.Mockito.when(routeService.getRoute(org.mockito.ArgumentMatchers.anyDouble(), org.mockito.ArgumentMatchers.anyDouble(), org.mockito.ArgumentMatchers.anyDouble(), org.mockito.ArgumentMatchers.anyDouble()))
                .thenReturn(new RouteService.RouteResponse(18.5, 32, new RouteService.GeoJsonLineString("LineString", java.util.List.of()), "estimate", false, false, "2026-12-20T00:00:00Z"));

        MockHttpSession ownerSession = (MockHttpSession) mockMvc.perform(post("/register")
                        .with(csrf())
                        .with(r -> { r.setRemoteAddr("10.30.0.1"); return r; })
                        .param("email", "pdf-farmer@mahacane.test")
                        .param("password", "Pass@12345")
                        .param("role", "FARMER")
                        .param("displayName", "PDF Farmer")
                        .param("farmerId", "F-PDF-101")
                        .param("plotAddress", "Karveer Plot 12"))
                .andExpect(status().is3xxRedirection())
                .andReturn().getRequest().getSession(false);

        MockHttpSession otherSession = (MockHttpSession) mockMvc.perform(post("/register")
                        .with(csrf())
                        .with(r -> { r.setRemoteAddr("10.30.0.2"); return r; })
                        .param("email", "pdf-other@mahacane.test")
                        .param("password", "Pass@12345")
                        .param("role", "FARMER")
                        .param("displayName", "Other Farmer")
                        .param("farmerId", "F-PDF-102")
                        .param("plotAddress", "Shirol Plot 4"))
                .andExpect(status().is3xxRedirection())
                .andReturn().getRequest().getSession(false);

        String tripBody = """
                {
                  "plotId": "PLOT-PDF-1",
                  "plotAddress": "Karveer Plot 12",
                  "district": "Kolhapur",
                  "caneVariety": "Co 86032 (Nira / Nayana)",
                  "cropType": "Adsali",
                  "harvestDate": "2026-12-21",
                  "harvestWindow": "06:00 AM - 09:00 AM",
                  "targetMillId": "MILL-003",
                  "quantityMt": 25.0,
                  "plotLat": 16.6912,
                  "plotLng": 74.2448
                }
                """;
        MvcResult createRes = mockMvc.perform(post("/api/trips")
                        .session(ownerSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(tripBody))
                .andExpect(status().isOk())
                .andReturn();
        String tripId = mapper.readTree(createRes.getResponse().getContentAsString()).get("tripId").asText();

        byte[] pdfBytes = mockMvc.perform(get("/api/trips/" + tripId + "/pass.pdf").session(ownerSession))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.containsString("harvest-pass-" + tripId + ".pdf")))
                .andReturn().getResponse().getContentAsByteArray();
        assertTrue(new String(pdfBytes, 0, Math.min(8, pdfBytes.length), StandardCharsets.US_ASCII).startsWith("%PDF-1."));

        mockMvc.perform(get("/api/trips/" + tripId + "/pass.pdf").session(otherSession))
                .andExpect(status().isForbidden());
    }
}
