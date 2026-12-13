package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.RouteTrackerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/route-tracker")
public class RouteTrackerController {

    private final RouteTrackerService service;

    public RouteTrackerController(RouteTrackerService service) {
        this.service = service;
    }

    /**
     * Returns the current linked list route traversal.
     */
    @GetMapping("/route")
    public List<Map<String, Object>> getCurrentRoute() {
        return service.getCurrentRoute();
    }

    /**
     * Returns the El Niño risk summary for the corridor.
     */
    @GetMapping("/risk-summary")
    public Map<String, Object> getRiskSummary() {
        return service.getElNinoRiskSummary();
    }

    /**
     * Reroutes the corridor around a disrupted hub (El Niño event).
     * Demonstrates O(1) pointer reassignment on the linked list.
     */
    @PostMapping("/reroute/{nodeId}")
    public Map<String, Object> rerouteAroundHub(@PathVariable String nodeId) {
        boolean success = service.rerouteAroundHub(nodeId);
        Map<String, Object> response = Map.of(
                "success", success,
                "message", success ? "Route rerouted successfully around " + nodeId : "Node not found: " + nodeId,
                "newRoute", service.getCurrentRoute()
        );
        return response;
    }

    /**
     * Marks a hub as disrupted without rerouting.
     */
    @PostMapping("/disrupt/{nodeId}")
    public Map<String, Object> disruptHub(@PathVariable String nodeId,
                                           @RequestParam(required = false, defaultValue = "El Niño disruption") String reason) {
        boolean success = service.markHubDisrupted(nodeId, reason);
        Map<String, Object> response = Map.of(
                "success", success,
                "message", success ? "Hub marked as disrupted: " + nodeId : "Node not found: " + nodeId,
                "route", service.getCurrentRoute()
        );
        return response;
    }

    /**
     * Resets the route to the original primary corridor.
     */
    @PostMapping("/reset")
    public Map<String, Object> resetRoute() {
        service.resetToPrimaryRoute();
        Map<String, Object> response = Map.of(
                "success", true,
                "message", "Route reset to primary corridor",
                "route", service.getCurrentRoute()
        );
        return response;
    }

    /**
     * Gets all shipments at a specific hub.
     */
    @GetMapping("/hub/{hubName}/shipments")
    public List<Map<String, Object>> getShipmentsAtHub(@PathVariable String hubName) {
        List<Map<String, Object>> shipments = service.getShipmentsAtHub(hubName).stream()
                .map(s -> Map.<String, Object>of(
                        "shipmentId", s.getShipmentId(),
                        "originHub", s.getOriginHub(),
                        "destinationHub", s.getDestinationHub(),
                        "quantityTonnes", s.getQuantityTonnes(),
                        "harvestDate", s.getHarvestDate(),
                        "expectedDeliveryDate", s.getExpectedDeliveryDate(),
                        "elNinoRiskLevel", s.getElNinoRiskLevel(),
                        "currentStatus", s.getCurrentStatus(),
                        "notes", s.getNotes()
                ))
                .toList();
        return shipments;
    }
}