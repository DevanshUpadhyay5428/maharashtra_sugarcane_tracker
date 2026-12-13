package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.FarmerPayoutService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Exposes confirmed mill payouts for the signed-in farmer so payouts appear
 * directly in the Farmer Portal and Profile as soon as a mill confirms them.
 */
@RestController
@RequestMapping("/api/farmer/payouts")
public class FarmerPayoutController {

    private final FarmerPayoutService payouts;

    public FarmerPayoutController(FarmerPayoutService payouts) {
        this.payouts = payouts;
    }

    @GetMapping
    public List<Map<String, Object>> list(Authentication auth) {
        return payouts.confirmedPayoutsForFarmer(DomainEventService.email(auth));
    }
}
