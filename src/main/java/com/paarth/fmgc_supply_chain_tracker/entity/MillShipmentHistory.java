package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "mill_shipment_history")
public class MillShipmentHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String shipmentTripId;

    @Column(nullable = false)
    private String actorEmail;

    @Column(nullable = false)
    private String action;

    private String details;

    @Column(nullable = false)
    private OffsetDateTime occurredAt = OffsetDateTime.now();

    protected MillShipmentHistory() {}

    public MillShipmentHistory(String shipmentTripId, String actorEmail, String action, String details) {
        this.shipmentTripId = shipmentTripId;
        this.actorEmail = actorEmail;
        this.action = action;
        this.details = details;
    }

    public Long getId() { return id; }
    public String getShipmentTripId() { return shipmentTripId; }
    public String getActorEmail() { return actorEmail; }
    public String getAction() { return action; }
    public String getDetails() { return details; }
    public OffsetDateTime getOccurredAt() { return occurredAt; }
}
