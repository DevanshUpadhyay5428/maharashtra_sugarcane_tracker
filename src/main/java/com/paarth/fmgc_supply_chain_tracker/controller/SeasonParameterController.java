package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.SeasonParameterService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/season-parameters")
public class SeasonParameterController {
    private final SeasonParameterService service;
    public SeasonParameterController(SeasonParameterService service) { this.service = service; }
    @GetMapping("/current")
    public SeasonParameterService.CurrentParameters current() { return service.current(LocalDate.now()); }
}
