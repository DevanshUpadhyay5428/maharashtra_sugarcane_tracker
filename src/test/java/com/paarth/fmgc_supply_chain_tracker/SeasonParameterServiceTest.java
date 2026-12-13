package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.repository.SeasonParameterRepository;
import com.paarth.fmgc_supply_chain_tracker.service.FrpPricingService;
import com.paarth.fmgc_supply_chain_tracker.service.SeasonParameterService;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SeasonParameterServiceTest {
    private final SeasonParameterRepository repository = mock(SeasonParameterRepository.class);
    private final SeasonParameterService service = new SeasonParameterService(repository);

    @Test void picksLatestEffectiveRow() {
        var row = SeasonParameterService.defaults();
        when(repository.findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate.of(2026, 12, 1))).thenReturn(Optional.of(row));
        var current = service.current(LocalDate.of(2026, 12, 1));
        assertFalse(current.stale());
        assertEquals("3650.00", current.frpPerMt().toPlainString());
    }

    @Test void fallsBackToMostRecentFutureRowAsStale() {
        when(repository.findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(any())).thenReturn(Optional.empty());
        var row = SeasonParameterService.defaults(); row.setEffectiveFrom(LocalDate.of(2027, 10, 1));
        when(repository.findFirstByOrderByEffectiveFromDesc()).thenReturn(Optional.of(row));
        assertTrue(service.current(LocalDate.of(2026, 12, 1)).stale());
    }

    @Test void returnsBuiltInDefaultsWhenEmpty() {
        when(repository.findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(any())).thenReturn(Optional.empty());
        when(repository.findFirstByOrderByEffectiveFromDesc()).thenReturn(Optional.empty());
        var current = service.current(LocalDate.of(2026, 12, 1));
        assertEquals("built-in default", current.source());
        assertEquals("2026-27", current.seasonLabel());
        assertFalse(current.stale());
    }

    @Test void statutoryFrpVectorsUseSeasonRow() {
        var params = service.current(LocalDate.of(2026, 12, 1));
        double[][] vectors = {{10.25, 3650}, {11.25, 4006}, {10.00, 3561}, {9.50, 3383}, {9.00, 3383}};
        for (double[] vector : vectors)
            assertEquals(vector[1], FrpPricingService.computeStatutoryFrpPerMt(vector[0], params), 0.001);
    }
}
