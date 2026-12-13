package com.paarth.fmgc_supply_chain_tracker;

import com.mahacane.service.FrpCalculatorService;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class LegacyFrpCalculatorVectorsTest {
    @Test void statutoryFrpMatches2026SeasonVectors() {
        double[][] vectors = {{10.25, 3650}, {11.25, 4006}, {10.00, 3561}, {9.50, 3383}, {9.00, 3383}};
        for (double[] vector : vectors)
            assertEquals(vector[1], FrpCalculatorService.statutoryFrpPerMt(vector[0]), 0.001);
    }
}
