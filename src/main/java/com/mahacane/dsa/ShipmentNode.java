package com.mahacane.dsa;

/**
 * A node in the Singly Linked List representing a corridor transit waypoint
 * across Maharashtra (e.g. Kolhapur -> Karad -> Satara -> Pune -> Baramati).
 *
 * <p>PBL Semester 3 Data Structures Requirement:
 * When an El Niño flood or road disruption closes a transit hub, the pointer
 * of the preceding node is reassigned in O(1) constant time to bypass the bottleneck.</p>
 */
public class ShipmentNode {

    private final String nodeId;
    private final String name;
    private final String district;
    private final double lat;
    private final double lng;
    private ShipmentNode next;
    private boolean disrupted;
    private String disruptionReason;

    public ShipmentNode(String nodeId, String name, String district, double lat, double lng) {
        this.nodeId = nodeId;
        this.name = name;
        this.district = district;
        this.lat = lat;
        this.lng = lng;
        this.next = null;
        this.disrupted = false;
        this.disruptionReason = null;
    }

    public String getNodeId() { return nodeId; }
    public String getName() { return name; }
    public String getDistrict() { return district; }
    public double getLat() { return lat; }
    public double getLng() { return lng; }
    public ShipmentNode getNext() { return next; }
    public void setNext(ShipmentNode next) { this.next = next; }
    public boolean isDisrupted() { return disrupted; }
    public void setDisrupted(boolean disrupted) { this.disrupted = disrupted; }
    public String getDisruptionReason() { return disruptionReason; }
    public void setDisruptionReason(String reason) { this.disruptionReason = reason; }
}
