package com.paarth.fmgc_supply_chain_tracker.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "mill_shipment_bids", uniqueConstraints = @UniqueConstraint(name = "uk_mill_trip_bid_owner", columnNames = {"shipment_trip_id", "transporter_email"}))
@EntityListeners(AuditingEntityListener.class)
public class MillShipmentBid {
    @Id
    @Column(length = 48)
    private String bidId = "MBID-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_trip_id", nullable = false)
    @JsonIgnore
    private MillShipmentTrip millShipmentTrip;

    @Column(name = "transporter_email", nullable = false)
    private String transporterEmail;

    private String transporterId;
    private String transporterName;
    private String vehicleType;
    private String vehicleRegNo;

    @Column(nullable = false)
    private Double proposedFareInr;

    private Double ratePerMtInr;
    private Double etaPickupHrs;
    private String notes;

    @Column(nullable = false)
    private String status = "pending";

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @CreatedBy
    @Column(name = "created_by", updatable = false)
    private String createdBy;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;

    public MillShipmentBid() {}

    public String getBidId() { return bidId; }
    public void setBidId(String bidId) { if (bidId != null) this.bidId = bidId; }
    public MillShipmentTrip getMillShipmentTrip() { return millShipmentTrip; }
    public void setMillShipmentTrip(MillShipmentTrip millShipmentTrip) { this.millShipmentTrip = millShipmentTrip; }
    public String getShipmentTripId() { return millShipmentTrip == null ? null : millShipmentTrip.getShipmentTripId(); }
    public String getTransporterEmail() { return transporterEmail; }
    public void setTransporterEmail(String transporterEmail) { this.transporterEmail = transporterEmail; }
    public String getTransporterId() { return transporterId; }
    public void setTransporterId(String transporterId) { this.transporterId = transporterId; }
    public String getTransporterName() { return transporterName; }
    public void setTransporterName(String transporterName) { this.transporterName = transporterName; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleRegNo() { return vehicleRegNo; }
    public void setVehicleRegNo(String vehicleRegNo) { this.vehicleRegNo = vehicleRegNo; }
    public Double getProposedFareInr() { return proposedFareInr; }
    public void setProposedFareInr(Double proposedFareInr) { this.proposedFareInr = proposedFareInr; }
    public Double getRatePerMtInr() { return ratePerMtInr; }
    public void setRatePerMtInr(Double ratePerMtInr) { this.ratePerMtInr = ratePerMtInr; }
    public Double getEtaPickupHrs() { return etaPickupHrs; }
    public void setEtaPickupHrs(Double etaPickupHrs) { this.etaPickupHrs = etaPickupHrs; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getCreatedBy() { return createdBy; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getUpdatedBy() { return updatedBy; }
}
