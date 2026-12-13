package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.repository.PlotRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.VehicleRepository;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
@RestController
public class SavedResourcesController {
 private final PlotRepository plots; private final VehicleRepository vehicles;
 public SavedResourcesController(PlotRepository plots,VehicleRepository vehicles){this.plots=plots;this.vehicles=vehicles;}
 @GetMapping("/api/plots") public Object plots(Authentication auth){return plots.findByOwnerEmailOrderByLabel(DomainEventService.email(auth));}
 @GetMapping("/api/vehicles") public Object vehicles(Authentication auth){return vehicles.findByOwnerEmailOrderByRegNo(DomainEventService.email(auth));}
}
