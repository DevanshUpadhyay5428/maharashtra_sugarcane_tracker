package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.entity.PricingPolicy;
import com.paarth.fmgc_supply_chain_tracker.service.PricingPolicyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
@RestController public class PricingPolicyController {
    private final PricingPolicyService policies;
    public PricingPolicyController(PricingPolicyService policies){this.policies=policies;}
    @GetMapping("/api/pricing-policy/current") public Map<String,Object> current(){PricingPolicy p=policies.current();return Map.of("freshHours",p.getFreshHours(),"graceHours",p.getGraceHours(),"staleHours",p.getStaleHours(),"freshBonusPerMt",p.getFreshBonusPerMt(),"penaltyPerHourBeyondGrace",p.getPenaltyPerHourBeyondGrace(),"maxFreshnessPenaltyPerMt",p.getMaxFreshnessPenaltyPerMt(),"polLossUnitsPerDay",p.getPolLossUnitsPerDay(),"note",p.getNote());}
}
