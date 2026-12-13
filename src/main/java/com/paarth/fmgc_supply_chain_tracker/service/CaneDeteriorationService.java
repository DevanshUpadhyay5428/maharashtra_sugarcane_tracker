package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Map;

@Service
public class CaneDeteriorationService {
    private final PricingPolicyService policies;
    public CaneDeteriorationService(PricingPolicyService policies) { this.policies=policies; }
    public Map<String,Object> calculate(Trip trip) {
        var policy=policies.current(); OffsetDateTime harvested=trip.getHarvestedAt()!=null?trip.getHarvestedAt():trip.getDispatchedAt();
        if(harvested==null) return Map.of("hoursSinceHarvest",0,"estimatedLossPct",0,"hoursLeft",policy.getFreshHours(),"urgency","OK","assumptionText",label(policy),"cutTimeRecorded",false);
        double hours=Math.max(0, Duration.between(harvested, OffsetDateTime.now()).toMinutes()/60.0);
        double left=policy.getFreshHours()-hours;
        return Map.of("hoursSinceHarvest",round(hours),"estimatedLossPct",round(hours*policy.getPolLossUnitsPerDay()/24),"hoursLeft",round(left),"urgency",hours>policy.getGraceHours()?"CRITICAL":hours>policy.getFreshHours()?"WARN":"OK","assumptionText",label(policy),"cutTimeRecorded",trip.getHarvestedAt()!=null);
    }
    private static String label(com.paarth.fmgc_supply_chain_tracker.entity.PricingPolicy policy){return "Estimate, based on "+policy.getPolLossUnitsPerDay()+"% loss per 24h (illustrative assumption)";}
    public static double elapsedHours(OffsetDateTime start,OffsetDateTime end){return Math.max(0,Duration.between(start,end).toMinutes()/60.0);}
    private static double round(double n){return Math.round(n*10)/10.0;}
}
