package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.controller.AnalyticsController;
import com.paarth.fmgc_supply_chain_tracker.service.EnsoService;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AnalyticsControllerTest {
    @Test void keepsHistoricalOnISeparateFromLiveRoni() throws Exception {
        EnsoService enso = mock(EnsoService.class);
        var latest = new EnsoService.Latest("OND", 2026, 0.7, "El Niño", "Weak");
        var response = new EnsoService.EnsoResponse("RONI", latest,
                List.of(new EnsoService.Observation(2026, "OND", 0.7, "El Niño", "Weak")),
                null, null, "NOAA CPC", "2026-12-06T00:00:00Z", false);
        when(enso.snapshot(false)).thenReturn(response);

        var result = new AnalyticsController(enso, new ObjectMapper()).historicalData(false).getBody();
        assertEquals(2015, result.path("ENSO_DATA").get(0).path("year").asInt());
        assertEquals(1.4, result.path("ENSO_DATA").get(11).path("oniPeak").asDouble());
        assertEquals("RONI", result.path("ENSO_LIVE").path("index").asString());
    }
}
