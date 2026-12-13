package com.paarth.fmgc_supply_chain_tracker.linkedlist;

import java.util.ArrayList;
import java.util.List;

/**
 * Manages a singly linked list of {@link ShipmentNode}s that represents the
 * transit corridor of sugarcane shipments across Maharashtra.
 *
 * <p>Core operations implemented on top of the linked list:</p>
 * <ul>
 *   <li>{@link #append(ShipmentNode)} - append a new waypoint to the route</li>
 *   <li>{@link #rerouteAround(String)} - O(1) pointer reassignment to bypass a disrupted hub</li>
 *   <li>{@link #traverse()} - walk the list and collect the current route order</li>
 *   <li>{@link #find(String)} - locate a node by its node id</li>
 *   <li>{@link #markDisrupted(String, String)} - flag a node as disrupted by El Niño</li>
 * </ul>
 */
public class ShipmentRouteTracker {

    private ShipmentNode head;
    private ShipmentNode tail;
    private int size;

    public ShipmentRouteTracker() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    /**
     * Appends a new node to the tail of the linked list in O(1) time
     * because we maintain a reference to the tail.
     */
    public void append(ShipmentNode node) {
        if (node == null) {
            throw new IllegalArgumentException("Cannot append a null node");
        }
        if (head == null) {
            head = node;
            tail = node;
        } else {
            tail.setNext(node);
            tail = node;
        }
        size++;
    }

    /**
     * Finds the node immediately preceding the node with the given id.
     * Returns null if the target is the head or not found.
     */
    private ShipmentNode findPrevious(String nodeId) {
        ShipmentNode current = head;
        ShipmentNode previous = null;
        while (current != null) {
            if (current.getNodeId().equals(nodeId)) {
                return previous;
            }
            previous = current;
            current = current.getNext();
        }
        return null;
    }

    /**
     * Finds a node by its id. Returns null if not found.
     */
    public ShipmentNode find(String nodeId) {
        ShipmentNode current = head;
        while (current != null) {
            if (current.getNodeId().equals(nodeId)) {
                return current;
            }
            current = current.getNext();
        }
        return null;
    }

    /**
     * Reroutes the linked list to bypass the node with the given id.
     *
     * <p>This is the O(1) pointer reassignment that models how an El Niño
     * disruption is handled: instead of physically moving the shipment, we
     * simply reassign the preceding node's {@code next} pointer to skip the
     * affected hub.</p>
     *
     * @param nodeId the id of the node to bypass
     * @return true if the reroute succeeded, false if the node was not found
     */
    public boolean rerouteAround(String nodeId) {
        ShipmentNode previous = findPrevious(nodeId);
        ShipmentNode target = find(nodeId);

        if (target == null) {
            return false;
        }

        if (previous == null) {
            // Target is the head - we cannot bypass the origin, so just mark it
            target.setDisrupted(true);
            return true;
        }

        // O(1) pointer reassignment: skip the affected node
        previous.setNext(target.getNext());

        // Update tail if we bypassed the tail
        if (tail == target) {
            tail = previous;
        }

        // Mark the bypassed node as disrupted for tracking purposes
        target.setDisrupted(true);
        size--;

        return true;
    }

    /**
     * Marks a node as disrupted by El Niño without removing it from the list.
     */
    public boolean markDisrupted(String nodeId, String reason) {
        ShipmentNode node = find(nodeId);
        if (node == null) {
            return false;
        }
        node.setDisrupted(true);
        node.setDisruptionReason(reason);
        return true;
    }

    /**
     * Traverses the linked list from head to tail and returns the nodes in
     * their current route order. This is an O(n) operation.
     */
    public List<ShipmentNode> traverse() {
        List<ShipmentNode> route = new ArrayList<>();
        ShipmentNode current = head;
        while (current != null) {
            route.add(current);
            current = current.getNext();
        }
        return route;
    }

    public ShipmentNode getHead() {
        return head;
    }

    public ShipmentNode getTail() {
        return tail;
    }

    public int size() {
        return size;
    }

    public boolean isEmpty() {
        return head == null;
    }

    /**
     * Clears all nodes and resets the list to an empty route.
     */
    public void clear() {
        head = null;
        tail = null;
        size = 0;
    }
}