package com.paarth.fmgc_supply_chain_tracker.linkedlist;

import com.paarth.fmgc_supply_chain_tracker.entity.Location;

/**
 * A node in the singly linked list that tracks a sugarcane shipment along
 * its transit corridor across Maharashtra during El Niño disruptions.
 *
 * Each node represents a route waypoint and points to the next
 * {@link ShipmentNode} in the route via the {@code next} pointer.
 *
 * <p>When an El Niño disruption closes a hub, the pointer of the preceding
 * node is reassigned in O(1) time to skip the affected node entirely.</p>
 */
public class ShipmentNode {

    private final String nodeId;
    private Location currentLocation;
    private ShipmentNode next;
    private boolean disrupted;
    private String disruptionReason;

    public ShipmentNode(String nodeId, Location currentLocation) {
        this.nodeId = nodeId;
        this.currentLocation = currentLocation;
        this.disrupted = false;
        this.disruptionReason = null;
    }

    public String getNodeId() {
        return nodeId;
    }

    public Location getCurrentLocation() {
        return currentLocation;
    }

    public void setCurrentLocation(Location currentLocation) {
        this.currentLocation = currentLocation;
    }

    public ShipmentNode getNext() {
        return next;
    }

    public void setNext(ShipmentNode next) {
        this.next = next;
    }

    public boolean isDisrupted() {
        return disrupted;
    }

    public void setDisrupted(boolean disrupted) {
        this.disrupted = disrupted;
    }

    public String getDisruptionReason() {
        return disruptionReason;
    }

    public void setDisruptionReason(String disruptionReason) {
        this.disruptionReason = disruptionReason;
    }

    @Override
    public String toString() {
        return "ShipmentNode{" +
                "nodeId='" + nodeId + '\'' +
                ", location=" + (currentLocation != null ? currentLocation.getName() : "null") +
                ", disrupted=" + disrupted +
                ", next=" + (next != null ? next.getNodeId() : "null") +
                '}';
    }
}
