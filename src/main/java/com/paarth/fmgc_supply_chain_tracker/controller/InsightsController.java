package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.service.InsightsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
@RestController public class InsightsController {
    private final InsightsService insights;
    public InsightsController(InsightsService insights){this.insights=insights;}
    @GetMapping("/api/analytics/insights") public List<InsightsService.Insight> get(){return insights.calculate();}
}
