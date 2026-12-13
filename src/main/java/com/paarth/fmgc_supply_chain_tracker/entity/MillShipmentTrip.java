package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "mill_shipment_trips")
@EntityListeners(AuditingEntityListener.class)
public class MillShipmentTrip {
    @Id
    @Column(nullable = false, length = 48)
    private String shipmentTripId = "MTRIP-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

    @Column(nullable = false)
    private String millEmail;

    private String millId;
    private String millName;

    @Column(nullable = false)
    private String originAddress;
    private Double originLat;
    private Double originLng;

    @Column(nullable = false, length = 32)
    private String destinationCategory; // WAREHOUSE | WHOLESALER | EXPORT_PORT

    @Column(nullable = false)
    private String destinationAddress;
    private Double destLat;
    private Double destLng;

    @Column(nullable = false)
    private String cargoType;

    @Column(nullable = false)
    private Double quantityMt;

    @Column(nullable = false)
    private String pickupDate;

    private String pickupWindow;
    private Double distanceKm;
    private Integer transitMins;
    private String formattedTransit;

    @Column(nullable = false)
    private String status = "open";

    private String awardedBidId;
    private Double awardedFareInr;
    private String gatePassCode;
    private OffsetDateTime dispatchedAt;
    private OffsetDateTime deliveredAt;
    private Boolean rescheduleRequested = false;
    @Column(length = 300)
    private String rescheduleNote;
    private String rescheduleRequestedBy;
    private OffsetDateTime rescheduleRequestedAt;

    @OneToMany(mappedBy = "millShipmentTrip", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("createdAt DESC")
    private List<MillShipmentBid> bids = new ArrayList<>();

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

    public MillShipmentTrip() {}

    public String getShipmentTripId() { return shipmentTripId; }
    public void setShipmentTripId(String shipmentTripId) { if (shipmentTripId != null) this.shipmentTripId = shipmentTripId; }
    public String getMillEmail() { return millEmail; }
    public void setMillEmail(String millEmail) { this.millEmail = millEmail; }
    public String getMillId() { return millId; }
    public void setMillId(String millId) { this.millId = millId; }
    public String getMillName() { return millName; }
    public void setMillName(String millName) { this.millName = millName; }
    public String getOriginAddress() { return originAddress; }
    public void setOriginAddress(String originAddress) { this.originAddress = originAddress; }
    public Double getOriginLat() { return originLat; }
    public void setOriginLat(Double originLat) { this.originLat = originLat; }
    public Double getOriginLng() { return originLng; }
    public void setOriginLng(Double originLng) { this.originLng = originLng; }
    public String getDestinationCategory() { return destinationCategory; }
    public void setDestinationCategory(String destinationCategory) { this.destinationCategory = destinationCategory; }
    public String getDestinationAddress() { return destinationAddress; }
    public void setDestinationAddress(String destinationAddress) { this.destinationAddress = destinationAddress; }
    public Double getDestLat() { return destLat; }
    public void setDestLat(Double destLat) { this.destLat = destLat; }
    public Double getDestLng() { return destLng; }
    public void setDestLng(Double destLng) { this.destLng = destLng; }
    public String getCargoType() { return cargoType; }
    public void setCargoType(String cargoType) { this.cargoType = cargoType; }
    public Double getQuantityMt() { return quantityMt; }
    public void setQuantityMt(Double quantityMt) { this.quantityMt = quantityMt; }
    public String getPickupDate() { return pickupDate; }
    public void setPickupDate(String pickupDate) { this.pickupDate = pickupDate; }
    public String getPickupWindow() { return pickupWindow; }
    public void setPickupWindow(String pickupWindow) { this.pickupWindow = pickupWindow; }
    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
    public Integer getTransitMins() { return transitMins; }
    public void setTransitMins(Integer transitMins) { this.transitMins = transitMins; }
    public String getFormattedTransit() { return formattedTransit; }
    public void setFormattedTransit(String formattedTransit) { this.formattedTransit = formattedTransit; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAwardedBidId() { return awardedBidId; }
    public void setAwardedBidId(String awardedBidId) { this.awardedBidId = awardedBidId; }
    public Double getAwardedFareInr() { return awardedFareInr; }
    public void setAwardedFareInr(Double awardedFareInr) { this.awardedFareInr = awardedFareInr; }
    public String getGatePassCode() { return gatePassCode; }
    public void setGatePassCode(String gatePassCode) { this.gatePassCode = gatePassCode; }
    public OffsetDateTime getDispatchedAt() { return dispatchedAt; }
    public void setDispatchedAt(OffsetDateTime dispatchedAt) { this.dispatchedAt = dispatchedAt; }
    public OffsetDateTime getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(OffsetDateTime deliveredAt) { this.deliveredAt = deliveredAt; }
    public boolean isRescheduleRequested() { return Boolean.TRUE.equals(rescheduleRequested); }
    public void setRescheduleRequested(boolean rescheduleRequested) { this.rescheduleRequested = rescheduleRequested; }
    public String getRescheduleNote() { return rescheduleNote; }
    public void setRescheduleNote(String rescheduleNote) { this.rescheduleNote = rescheduleNote; }
    public String getRescheduleRequestedBy() { return rescheduleRequestedBy; }
    public void setRescheduleRequestedBy(String rescheduleRequestedBy) { this.rescheduleRequestedBy = rescheduleRequestedBy; }
    public OffsetDateTime getRescheduleRequestedAt() { return rescheduleRequestedAt; }
    public void setRescheduleRequestedAt(OffsetDateTime rescheduleRequestedAt) { this.rescheduleRequestedAt = rescheduleRequestedAt; }
    public List<MillShipmentBid> getBids() { return bids; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getCreatedBy() { return createdBy; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getUpdatedBy() { return updatedBy; }
}
