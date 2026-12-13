package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import com.paarth.fmgc_supply_chain_tracker.service.AlertService;
import com.paarth.fmgc_supply_chain_tracker.service.CaneDeteriorationService;
import com.paarth.fmgc_supply_chain_tracker.service.FrpPricingService;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.SeasonParameterService;
import com.paarth.fmgc_supply_chain_tracker.service.PricingPolicyService;
import com.paarth.fmgc_supply_chain_tracker.repository.SeasonParameterRepository;
import org.junit.jupiter.api.Test;
import java.time.OffsetDateTime;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class WorkflowCalculationTests {
    @Test void alertThresholdsAndWindWarningsAreStable() {
        assertNull(AlertService.alertSeverity(9.9, 20, 10, 25, 45));
        assertEquals("WARNING", AlertService.alertSeverity(10, 20, 10, 25, 45));
        assertEquals("SEVERE", AlertService.alertSeverity(25, 20, 10, 25, 45));
        assertEquals("WARNING", AlertService.alertSeverity(0, 46, 10, 25, 45));
    }

    @Test void deteriorationUsesConfiguredRateAndWindow() {
        CaneDeteriorationService service = new CaneDeteriorationService(new PricingPolicyService(mock(com.paarth.fmgc_supply_chain_tracker.repository.PricingPolicyRepository.class)));
        Trip trip = new Trip(); trip.setStatus("in_transit"); trip.setHarvestedAt(OffsetDateTime.now().minusHours(9));
        var clock = service.calculate(trip);
        assertEquals("OK", clock.get("urgency"));
        assertEquals(0.6, (Double) clock.get("estimatedLossPct"), .1);
        assertTrue(((String) clock.get("assumptionText")).contains("1.5% loss per 24h"));
    }

    @Test void frpCalculationMatchesLegacyRecoveryAndRejectsInvalidWeight() {
        WeighbridgeBatch batch = new WeighbridgeBatch(); batch.setGrossWeightMt(48.0); batch.setTareWeightMt(8.0);
        batch.setPolPct(13.8); batch.setBrixPct(20.2); batch.setTrashDeductionPct(2.0);
        FrpPricingService pricing = new FrpPricingService(new SeasonParameterService(mock(SeasonParameterRepository.class)),new PricingPolicyService(mock(com.paarth.fmgc_supply_chain_tracker.repository.PricingPolicyRepository.class)));
        WeighbridgeBatch result = pricing.calculate(batch);
        assertEquals(8.32, result.getEstimatedRecoveryPct());
        assertEquals(39.2, result.getNetPayableMt());
        WeighbridgeBatch invalid = new WeighbridgeBatch(); invalid.setGrossWeightMt(10.0); invalid.setTareWeightMt(10.0);
        assertThrows(IllegalArgumentException.class, () -> pricing.calculate(invalid));
    }

    @Test void liveEventsAreScopedToRoleOwnership() {
        assertTrue(DomainEventService.canReceive("ROLE_FARMER","a@test","trip-status","a@test","b@test","m@test"));
        assertFalse(DomainEventService.canReceive("ROLE_FARMER","b@test","trip-status","a@test","b@test","m@test"));
        assertTrue(DomainEventService.canReceive("ROLE_LOGISTICS","b@test","bid-created","a@test","b@test","m@test"));
        assertFalse(DomainEventService.canReceive("ROLE_MILL","x@test","weighbridge-entry","a@test","b@test","m@test"));
    }
}
