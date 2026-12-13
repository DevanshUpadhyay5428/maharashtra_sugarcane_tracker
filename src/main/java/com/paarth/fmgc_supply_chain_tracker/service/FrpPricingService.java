package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import org.springframework.stereotype.Service;

@Service
public class FrpPricingService {
    private final SeasonParameterService seasonParameters;
    private final PricingPolicyService policies;
    public FrpPricingService(SeasonParameterService seasonParameters, PricingPolicyService policies) { this.seasonParameters = seasonParameters; this.policies=policies; }

    public WeighbridgeBatch calculate(WeighbridgeBatch input) {
        double gross = input.getGrossWeightMt(), tare = input.getTareWeightMt();
        if (!Double.isFinite(gross) || !Double.isFinite(tare) || gross <= 0 || tare < 0 || gross <= tare)
            throw new IllegalArgumentException("Gross weight must be positive and greater than tare weight");
        double raw = Math.round((gross - tare) * 1000) / 1000.0;
        double trash = Math.min(25, Math.max(0, val(input.getTrashDeductionPct(), 0)));
        double trashMt = Math.round(raw * trash * 10) / 1000.0;
        double net = Math.max(0, Math.round((raw - trashMt) * 1000) / 1000.0);
        double pol = Math.max(5, Math.min(20, val(input.getPolPct(), 13.8)));
        double brix = Math.max(pol + .5, Math.min(26, val(input.getBrixPct(), 20.2)));
        double recovery = Math.max(7.5, Math.round((pol - .4 * (brix - pol)) * .74 * 100) / 100.0);
        double reducing = Math.max(.1, val(input.getReducingSugarsPct(), .42));
        double dextran = Math.max(20, val(input.getDextranPpm(), 160));
        var params = seasonParameters.current(java.time.LocalDate.now());
        double base = params.frpPerMt().doubleValue();
        double statutory = computeStatutoryFrpPerMt(recovery, params);
        double premium = Math.round((statutory - base) * 100) / 100.0;
        double quality = dextran <= 150 && reducing <= .40 ? 0 :
                dextran > 300 || reducing > .65 ? -Math.min(180, Math.round(Math.max(0, dextran - 250) * .25 + (reducing - .5) * 60)) : 0;
        double freshness=policies.adjustment(input.getDeltaTHours());
        double rate = Math.max(params.floorFrpPerMt().doubleValue(), Math.round((statutory + quality + freshness) * 100) / 100.0);
        input.setRawCaneMt(raw); input.setTrashDeductionPct(trash); input.setTrashDeductionMt(trashMt);
        input.setNetPayableMt(net); input.setNetPayableQuintals(Math.round(net * 10 * 100) / 100.0);
        input.setPolPct(pol); input.setBrixPct(brix); input.setPurityPct(Math.round(pol / brix * 10000) / 100.0);
        input.setEstimatedRecoveryPct(recovery); input.setReducingSugarsPct(reducing); input.setDextranPpm(dextran);
        input.setBaseFrpPerMt(base); input.setRecoveryPremiumPerMt(premium); input.setQualityAdjPerMt(quality);
        input.setFreshnessAdjPerMt(Math.round(freshness*100)/100.0); input.setFreshnessClass(policies.freshnessClass(input.getDeltaTHours()));
        input.setFinalRatePerMt(rate); input.setTotalPayableInr(Math.round(net * rate * 100) / 100.0);
        return input;
    }

    public static double computeStatutoryFrpPerMt(double recovery, SeasonParameterService.CurrentParameters params) {
        double base = params.frpPerQuintal().doubleValue();
        double min = params.minRecoveryPct().doubleValue();
        double statutoryPerQuintal;
        if (recovery < min) statutoryPerQuintal = params.floorFrpPerQuintal().doubleValue();
        else {
            double steps = (recovery - params.baseRecoveryPct().doubleValue()) / 0.1;
            statutoryPerQuintal = base + steps * params.premiumPerTenthPctPerQuintal().doubleValue();
        }
        return Math.round(statutoryPerQuintal * 1000) / 100.0;
    }
    private static double val(Double value, double fallback) { return value == null ? fallback : value; }
}
