package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.InsightsService;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import tools.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.*;

class InsightsServiceTest {
    @Test void historicalReferenceCorrelationsReproduceExpectedPairs() {
        var insights=new InsightsService(new ObjectMapper(),new ClassPathResource("analytics/historical-data.json")).calculate();
        assertEquals(4,insights.size());
        assertEquals(13,insights.get(0).n());assertEquals(.74,insights.get(0).r(),.005);
        assertEquals(14,insights.get(1).n());assertEquals(-.12,insights.get(1).r(),.005);
        assertEquals(12,insights.get(2).n());assertEquals(-.46,insights.get(2).r(),.005);
        assertEquals(14,insights.get(3).n());assertEquals(.97,insights.get(3).r(),.005);
    }

    @Test void parsesAllSupportedSeasonYearLabels() {
        assertEquals(2012,InsightsService.year("2012"));
        assertEquals(2026,InsightsService.year("2026 YTD"));
        assertEquals(2012,InsightsService.year("2012–13"));
        assertEquals(2012,InsightsService.year("12-13"));
    }
}
