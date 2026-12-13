package com.mahacane.dsa;

import java.util.ArrayList;
import java.util.List;

/**
 * Singly Linked List Data Structure that manages the transit corridor of sugarcane shipments
 * across Maharashtra.
 *
 * <p>Core PBL Semester 3 Data Structure Operations:
 * <ul>
 *   <li>{@link #append(ShipmentNode)} - append a new waypoint to the tail in O(1) time</li>
 *   <li>{@link #rerouteAround(String)} - dynamic O(1) pointer reassignment bypassing a disrupted hub</li>
 *   <li>{@link #traverse()} - linear traversal of the active linked list corridor</li>
 *   <li>{@link #markDisrupted(String, String)} - flag an El Niño / flood disruption</li>
 *   <li>{@link #resetDefaultRoute()} - re-initialize the baseline Maharashtra sugar corridor</li>
 * </ul>
 * </p>
 */
public class ShipmentRouteTracker {

    private ShipmentNode head;
    private ShipmentNode tail;
    private int size;

    public ShipmentRouteTracker() {
        resetDefaultRoute();
    }

    public void resetDefaultRoute() {
        this.head = null;
        this.tail = null;
        this.size = 0;

        // Default Maharashtra Cane Corridor: Kolhapur -> Karad -> Satara -> Pune -> Baramati
        append(new ShipmentNode("HUB-KOP", "Kolhapur Central Collection Hub", "Kolhapur", 16.6912, 74.2448));
        append(new ShipmentNode("HUB-KRD", "Karad Koyna Confluence Waypoint", "Satara", 17.2885, 74.1812));
        append(new ShipmentNode("HUB-STR", "Satara Highway Dispatch Hub", "Satara", 17.6805, 74.0183));
        append(new ShipmentNode("HUB-PUN", "Pune Rural Bypass Link", "Pune", 18.5204, 73.8567));
        append(new ShipmentNode("HUB-BRM", "Baramati Nira Basin Sugar Mill Hub", "Pune", 18.1518, 74.5029));
    }

    public void append(ShipmentNode node) {
        if (node == null) return;
        if (head == null) {
            head = node;
            tail = node;
        } else {
            tail.setNext(node);
            tail = node;
        }
        size++;
    }

    private ShipmentNode findPrevious(String nodeId) {
        ShipmentNode current = head;
        ShipmentNode previous = null;
        while (current != null) {
            if (current.getNodeId().equalsIgnoreCase(nodeId)) {
                return previous;
            }
            previous = current;
            current = current.getNext();
        }
        return null;
    }

    public ShipmentNode find(String nodeId) {
        ShipmentNode current = head;
        while (current != null) {
            if (current.getNodeId().equalsIgnoreCase(nodeId)) {
                return current;
            }
            current = current.getNext();
        }
        return null;
    }

    /**
     * Demonstrates O(1) pointer reassignment on the linked list:
     * When a waypoint is disrupted by flood or road damage, the previous node's
     * pointer is immediately reassigned to target.next, skipping the blocked hub.
     */
    public boolean rerouteAround(String nodeId) {
        ShipmentNode previous = findPrevious(nodeId);
        ShipmentNode target = find(nodeId);

        if (target == null) return false;

        if (previous == null) {
            // Target is head
            head = target.getNext();
            if (head == null) tail = null;
        } else {
            // O(1) Pointer Reassignment!
            previous.setNext(target.getNext());
            if (target == tail) {
                tail = previous;
            }
        }
        size--;
        target.setDisrupted(true);
        target.setDisruptionReason("Bypassed via O(1) Linked List Pointer Rerouting");
        return true;
    }

    public boolean markDisrupted(String nodeId, String reason) {
        ShipmentNode node = find(nodeId);
        if (node != null) {
            node.setDisrupted(true);
            node.setDisruptionReason(reason != null ? reason : "Monsoon / El Niño Disruption");
            return true;
        }
        return false;
    }

    public List<ShipmentNode> traverse() {
        List<ShipmentNode> list = new ArrayList<>();
        ShipmentNode current = head;
        while (current != null) {
            list.add(current);
            current = current.getNext();
        }
        return list;
    }

    public int getSize() { return size; }
}
