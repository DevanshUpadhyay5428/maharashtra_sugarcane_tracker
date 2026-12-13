package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.Location;
import com.paarth.fmgc_supply_chain_tracker.entity.SugarcaneShipment;
import com.paarth.fmgc_supply_chain_tracker.linkedlist.ShipmentNode;
import com.paarth.fmgc_supply_chain_tracker.linkedlist.ShipmentRouteTracker;
import com.paarth.fmgc_supply_chain_tracker.repository.LocationRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarcaneShipmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RouteTrackerService {
    private static final Logger log = LoggerFactory.getLogger(RouteTrackerService.class);

    private final SugarcaneShipmentRepository shipmentRepository;
    private final LocationRepository locationRepository;
    private final ShipmentRouteTracker routeTracker;

    public RouteTrackerService(SugarcaneShipmentRepository shipmentRepository,
                                LocationRepository locationRepository) {
        this.shipmentRepository = shipmentRepository;
        this.locationRepository = locationRepository;
        this.routeTracker = new ShipmentRouteTracker();
    }

    /**
     * Initializes the linked list from database shipments on startup.
     * Builds the primary corridor: Satara Sugar Hub -> Pune Warehouse -> Mumbai Port (JNPT) -> Nagpur Export Terminal
     */
    public void initializeRouteTracker() {
        // Only initialize if empty
        if (routeTracker.size() > 0) {
            return;
        }

        // Create nodes for each hub in the corridor
        List<String> corridorNodes = List.of(
                "Satara Sugar Hub",
                "Pune Warehouse",
                "Mumbai Port (JNPT)",
                "Nagpur Export Terminal"
        );

        for (int i = 0; i < corridorNodes.size(); i++) {
            String hubName = corridorNodes.get(i);
            Location location = locationRepository.findAll().stream()
                    .filter(loc -> loc.getName().equals(hubName))
                    .findFirst()
                    .orElse(null);

            ShipmentNode node = new ShipmentNode("NODE-" + (i + 1), location);
            routeTracker.append(node);
        }

        log.info("RouteTracker initialized with {} corridor nodes", routeTracker.size());
    }

    public ShipmentRouteTracker getRouteTracker() {
        return routeTracker;
    }

    /**
     * Returns the current route as a list of nodes with their details.
     */
    public List<Map<String, Object>> getCurrentRoute() {
        ensureRouteTrackerInitialized();
        List<ShipmentNode> nodes = routeTracker.traverse();
        List<Map<String, Object>> route = new ArrayList<>();

        for (int i = 0; i < nodes.size(); i++) {
            ShipmentNode node = nodes.get(i);
            Map<String, Object> nodeInfo = new HashMap<>();
            nodeInfo.put("index", i);
            nodeInfo.put("nodeId", node.getNodeId());
            nodeInfo.put("locationName", node.getCurrentLocation() != null ? node.getCurrentLocation().getName() : "Unknown");
            nodeInfo.put("locationCity", node.getCurrentLocation() != null ? node.getCurrentLocation().getCity() : "Unknown");
            nodeInfo.put("disrupted", node.isDisrupted());
            nodeInfo.put("disruptionReason", node.getDisruptionReason());
            nodeInfo.put("nextNodeId", node.getNext() != null ? node.getNext().getNodeId() : null);
            route.add(nodeInfo);
        }

        return route;
    }

    /**
     * Reroutes the corridor around a disrupted hub (El Niño event).
     * This is the core O(1) pointer reassignment operation.
     */
    public boolean rerouteAroundHub(String nodeId) {
        ShipmentNode target = routeTracker.find(nodeId);
        if (target != null) {
            target.setDisrupted(true);
            target.setDisruptionReason("El Niño disruption: Hub bypassed via dynamic pointer reassignment");
        }
        boolean success = routeTracker.rerouteAround(nodeId);
        return success;
    }

    /**
     * Marks a hub as disrupted without rerouting (for monitoring).
     */
    public boolean markHubDisrupted(String nodeId, String reason) {
        return routeTracker.markDisrupted(nodeId, reason);
    }

    /**
     * Resets the route to the original corridor (removes all disruptions).
     */
    public void resetToPrimaryRoute() {
        routeTracker.clear();
        initializeRouteTracker();
    }

    private void ensureRouteTrackerInitialized() {
        if (routeTracker.isEmpty()) {
            initializeRouteTracker();
        }
    }

    /**
     * Gets all shipments at a specific hub location.
     */
    public List<SugarcaneShipment> getShipmentsAtHub(String hubName) {
        return shipmentRepository.findAll().stream()
                .filter(s -> s.getOriginHub().equals(hubName) || s.getDestinationHub().equals(hubName))
                .collect(Collectors.toList());
    }

    /**
     * Gets El Niño risk summary for the corridor.
     */
    public Map<String, Object> getElNinoRiskSummary() {
        ensureRouteTrackerInitialized();
        List<SugarcaneShipment> allShipments = shipmentRepository.findAll();
        long highRisk = allShipments.stream().filter(s -> "HIGH".equals(s.getElNinoRiskLevel())).count();
        long mediumRisk = allShipments.stream().filter(s -> "MEDIUM".equals(s.getElNinoRiskLevel())).count();
        long lowRisk = allShipments.stream().filter(s -> "LOW".equals(s.getElNinoRiskLevel())).count();
        long disrupted = routeTracker.traverse().stream().filter(node -> node.isDisrupted()).count();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalShipments", allShipments.size());
        summary.put("highRiskCount", highRisk);
        summary.put("mediumRiskCount", mediumRisk);
        summary.put("lowRiskCount", lowRisk);
        summary.put("disruptedHubs", disrupted);
        summary.put("corridorNodes", routeTracker.size());

        return summary;
    }
}
