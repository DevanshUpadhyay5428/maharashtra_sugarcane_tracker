package com.paarth.fmgc_supply_chain_tracker.service;
import com.paarth.fmgc_supply_chain_tracker.entity.PricingPolicy;
import com.paarth.fmgc_supply_chain_tracker.repository.PricingPolicyRepository;
import org.springframework.stereotype.Service;
@Service public class PricingPolicyService {
    public static final String NOTE="Illustrative defaults; calibrate with mill or VSI data.";
    private final PricingPolicyRepository repository;
    public PricingPolicyService(PricingPolicyRepository repository){this.repository=repository;}
    public PricingPolicy current(){return repository.findFirstByOrderByIdAsc().orElseGet(PricingPolicyService::defaults);}
    public double adjustment(Double deltaHours){PricingPolicy p=current();if(deltaHours==null)return 0;if(deltaHours<=p.getFreshHours())return p.getFreshBonusPerMt();if(deltaHours<=p.getGraceHours())return 0;return -Math.min(p.getMaxFreshnessPenaltyPerMt(),p.getPenaltyPerHourBeyondGrace()*(deltaHours-p.getGraceHours()));}
    public String freshnessClass(Double deltaHours){PricingPolicy p=current();if(deltaHours==null)return "NOT_RECORDED";if(deltaHours<=p.getFreshHours())return "FRESH";if(deltaHours<=p.getGraceHours())return "OK";if(deltaHours<=p.getStaleHours())return "AT_RISK";return "STALE";}
    public static PricingPolicy defaults(){return new PricingPolicy(12,24,48,50,10,300,1.5,NOTE);}
}
