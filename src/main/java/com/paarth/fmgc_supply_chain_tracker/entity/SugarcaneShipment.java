package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Represents a sugarcane commodity shipment traversing the
 * Maharashtra corridor during El Niño disruption scenarios.
 */
@Entity
@Table(name = "sugarcane_shipments", schema = "public")
public class SugarcaneShipment {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "shipment_id", nullable = false, unique = true)
    private String shipmentId;

    @Column(name = "origin_hub", nullable = false)
    private String originHub;

    @Column(name = "destination_hub", nullable = false)
    private String destinationHub;

    @Column(name = "quantity_tonnes", nullable = false)
    private Integer quantityTonnes;

    @Column(name = "harvest_date")
    private LocalDate harvestDate;

    @Column(name = "expected_delivery_date")
    private LocalDate expectedDeliveryDate;

    @Column(name = "el_nino_risk_level")
    private String elNinoRiskLevel;

    @Column(name = "current_status")
    private String currentStatus;

    @Column(name = "notes")
    private String notes;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    public SugarcaneShipment() {
    }

    public SugarcaneShipment(String shipmentId, String originHub, String destinationHub,
                             Integer quantityTonnes, LocalDate harvestDate,
                             LocalDate expectedDeliveryDate, String elNinoRiskLevel,
                             String currentStatus, String notes) {
        this.id = UUID.randomUUID();
        this.shipmentId = shipmentId;
        this.originHub = originHub;
        this.destinationHub = destinationHub;
        this.quantityTonnes = quantityTonnes;
        this.harvestDate = harvestDate;
        this.expectedDeliveryDate = expectedDeliveryDate;
        this.elNinoRiskLevel = elNinoRiskLevel;
        this.currentStatus = currentStatus;
        this.notes = notes;
        this.createdAt = OffsetDateTime.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getShipmentId() {
        return shipmentId;
    }

    public void setShipmentId(String shipmentId) {
        this.shipmentId = shipmentId;
    }

    public String getOriginHub() {
        return originHub;
    }

    public void setOriginHub(String originHub) {
        this.originHub = originHub;
    }

    public String getDestinationHub() {
        return destinationHub;
    }

    public void setDestinationHub(String destinationHub) {
        this.destinationHub = destinationHub;
    }

    public Integer getQuantityTonnes() {
        return quantityTonnes;
    }

    public void setQuantityTonnes(Integer quantityTonnes) {
        this.quantityTonnes = quantityTonnes;
    }

    public LocalDate getHarvestDate() {
        return harvestDate;
    }

    public void setHarvestDate(LocalDate harvestDate) {
        this.harvestDate = harvestDate;
    }

    public LocalDate getExpectedDeliveryDate() {
        return expectedDeliveryDate;
    }

    public void setExpectedDeliveryDate(LocalDate expectedDeliveryDate) {
        this.expectedDeliveryDate = expectedDeliveryDate;
    }

    public String getElNinoRiskLevel() {
        return elNinoRiskLevel;
    }

    public void setElNinoRiskLevel(String elNinoRiskLevel) {
        this.elNinoRiskLevel = elNinoRiskLevel;
    }

    public String getCurrentStatus() {
        return currentStatus;
    }

    public void setCurrentStatus(String currentStatus) {
        this.currentStatus = currentStatus;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
