package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.repository.PricingPolicyRepository;
import com.paarth.fmgc_supply_chain_tracker.service.CaneDeteriorationService;
import com.paarth.fmgc_supply_chain_tracker.service.PricingPolicyService;
import org.junit.jupiter.api.Test;
import java.time.OffsetDateTime;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FreshnessPricingTests {
    private PricingPolicyService policy() {
        PricingPolicyRepository repo = mock(PricingPolicyRepository.class);
        when(repo.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());
        return new PricingPolicyService(repo);
    }

    @Test void freshnessAdjustmentsAndClassesCoverThresholdsAndCap() {
        var p=policy();
        assertEquals(50,p.adjustment(12d)); assertEquals("FRESH",p.freshnessClass(12d));
        assertEquals(0,p.adjustment(24d)); assertEquals("OK",p.freshnessClass(24d));
        assertEquals(-10,p.adjustment(25d)); assertEquals("AT_RISK",p.freshnessClass(48d));
        assertEquals(-300,p.adjustment(55d)); assertEquals("STALE",p.freshnessClass(48.1));
        assertEquals(0,p.adjustment(null)); assertEquals("NOT_RECORDED",p.freshnessClass(null));
        assertNull(com.paarth.fmgc_supply_chain_tracker.service.AlertService.delayedSeverity(12,12,24));
        assertEquals("WARNING",com.paarth.fmgc_supply_chain_tracker.service.AlertService.delayedSeverity(24,12,24));
        assertEquals("CRITICAL",com.paarth.fmgc_supply_chain_tracker.service.AlertService.delayedSeverity(48,12,24));
    }

    @Test void deteriorationFallsBackToDispatchAndMarksMissingCutTime() {
        var service=new CaneDeteriorationService(policy());
        Trip trip=new Trip(); trip.setStatus("in_transit");
        assertEquals(false,service.calculate(trip).get("cutTimeRecorded"));
        trip.setDispatchedAt(OffsetDateTime.now().minusHours(13));
        assertEquals(false,service.calculate(trip).get("cutTimeRecorded"));
        assertEquals("WARN",service.calculate(trip).get("urgency"));
    }

    @Test void elapsedTimeNeverGoesNegative() {
        assertEquals(0,CaneDeteriorationService.elapsedHours(OffsetDateTime.now(),OffsetDateTime.now().minusHours(1)));
        assertEquals(12,CaneDeteriorationService.elapsedHours(OffsetDateTime.now().minusHours(12),OffsetDateTime.now()),0.1);
    }

    @Test void statutoryFloorStillAppliesAfterLabQualityPenalty() {
        var season=new com.paarth.fmgc_supply_chain_tracker.service.SeasonParameterService(mock(com.paarth.fmgc_supply_chain_tracker.repository.SeasonParameterRepository.class));
        var pricing=new com.paarth.fmgc_supply_chain_tracker.service.FrpPricingService(season,policy());
        var batch=new com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch();batch.setGrossWeightMt(50d);batch.setTareWeightMt(5d);batch.setPolPct(5d);batch.setBrixPct(26d);batch.setDextranPpm(1000d);batch.setReducingSugarsPct(2d);
        assertEquals(3383d,pricing.calculate(batch).getFinalRatePerMt());
    }
}
