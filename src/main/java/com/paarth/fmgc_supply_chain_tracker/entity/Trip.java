package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.OffsetDateTime;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "supply_trips")
@EntityListeners(AuditingEntityListener.class)
public class Trip {
    @Id @Column(nullable = false, length = 48)
    private String tripId = "TRIP-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
    @Column(nullable = false) private String farmerEmail;
    private String farmerId;
    private String farmerName;
    private String plotId;
    private String plotAddress;
    private String district;
    private Double plotLat;
    private Double plotLng;
    private String targetMillId;
    private String targetMillName;
    private Double millLat;
    private Double millLng;
    private String caneVariety;
    private String cropType;
    @Column(nullable = false) private Double quantityMt;
    private Double quantityQuintals;
    private String harvestDate;
    private String harvestWindow;
    private OffsetDateTime harvestedAt;
    private OffsetDateTime dispatchedAt;
    private OffsetDateTime arrivedAt;
    private Double distanceKm;
    private Integer transitMins;
    private String formattedTransit;
    private String highwayCorridor;
    @Column(nullable = false) private String status = "open";
    @Column(name="demo_seeded") private boolean demoSeeded;
    private String awardedBidId;
    private Double awardedFareInr;
    private String gatePassCode;
    private Boolean rescheduleRequested = false;
    @Column(length = 300)
    private String rescheduleNote;
    private String rescheduleRequestedBy;
    private OffsetDateTime rescheduleRequestedAt;
    @OneToMany(mappedBy = "trip", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("createdAt DESC")
    private List<Bid> bids = new ArrayList<>();
    @CreatedDate @Column(name="created_at", updatable=false) private LocalDateTime createdAt;
    @CreatedBy @Column(name="created_by", updatable=false) private String createdBy;
    @LastModifiedDate @Column(name="updated_at") private LocalDateTime updatedAt;
    @LastModifiedBy @Column(name="updated_by") private String updatedBy;

    public Trip() {}
    public String getTripId() { return tripId; }
    public void setTripId(String tripId) { if (tripId != null) this.tripId = tripId; }
    public String getFarmerEmail() { return farmerEmail; }
    public void setFarmerEmail(String v) { farmerEmail = v; }
    public String getFarmerId() { return farmerId; }
    public void setFarmerId(String v) { farmerId = v; }
    public String getFarmerName() { return farmerName; }
    public void setFarmerName(String v) { farmerName = v; }
    public String getPlotId() { return plotId; }
    public void setPlotId(String v) { plotId = v; }
    public String getPlotAddress() { return plotAddress; }
    public void setPlotAddress(String v) { plotAddress = v; }
    public String getDistrict() { return district; }
    public void setDistrict(String v) { district = v; }
    public Double getPlotLat() { return plotLat; }
    public void setPlotLat(Double v) { plotLat = v; }
    public Double getPlotLng() { return plotLng; }
    public void setPlotLng(Double v) { plotLng = v; }
    public String getTargetMillId() { return targetMillId; }
    public void setTargetMillId(String v) { targetMillId = v; }
    public boolean isRescheduleRequested() { return Boolean.TRUE.equals(rescheduleRequested); }
    public void setRescheduleRequested(boolean v) { rescheduleRequested = v; }
    public String getRescheduleNote() { return rescheduleNote; }
    public void setRescheduleNote(String v) { rescheduleNote = v; }
    public String getRescheduleRequestedBy() { return rescheduleRequestedBy; }
    public void setRescheduleRequestedBy(String v) { rescheduleRequestedBy = v; }
    public OffsetDateTime getRescheduleRequestedAt() { return rescheduleRequestedAt; }
    public void setRescheduleRequestedAt(OffsetDateTime v) { rescheduleRequestedAt = v; }
    public String getTargetMillName() { return targetMillName; }
    public void setTargetMillName(String v) { targetMillName = v; }
    public Double getMillLat() { return millLat; }
    public void setMillLat(Double v) { millLat = v; }
    public Double getMillLng() { return millLng; }
    public void setMillLng(Double v) { millLng = v; }
    public String getCaneVariety() { return caneVariety; }
    public void setCaneVariety(String v) { caneVariety = v; }
    public String getCropType() { return cropType; }
    public void setCropType(String v) { cropType = v; }
    public Double getQuantityMt() { return quantityMt; }
    public void setQuantityMt(Double v) { quantityMt = v; quantityQuintals = v == null ? null : Math.round(v * 1000) / 100.0; }
    public Double getQuantityQuintals() { return quantityQuintals; }
    public void setQuantityQuintals(Double v) { quantityQuintals = v; }
    public String getHarvestDate() { return harvestDate; }
    public void setHarvestDate(String v) { harvestDate = v; }
    public String getHarvestWindow() { return harvestWindow; }
    public void setHarvestWindow(String v) { harvestWindow = v; }
    public OffsetDateTime getHarvestedAt() { return harvestedAt; }
    public void setHarvestedAt(OffsetDateTime v) { harvestedAt = v; }
    public OffsetDateTime getDispatchedAt() { return dispatchedAt; }
    public void setDispatchedAt(OffsetDateTime v) { dispatchedAt = v; }
    public OffsetDateTime getArrivedAt() { return arrivedAt; }
    public void setArrivedAt(OffsetDateTime v) { arrivedAt = v; }
    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double v) { distanceKm = v; }
    public Integer getTransitMins() { return transitMins; }
    public void setTransitMins(Integer v) { transitMins = v; }
    public String getFormattedTransit() { return formattedTransit; }
    public void setFormattedTransit(String v) { formattedTransit = v; }
    public String getHighwayCorridor() { return highwayCorridor; }
    public void setHighwayCorridor(String v) { highwayCorridor = v; }
    public String getStatus() { return status; }
    public void setStatus(String v) { status = v; }
    public String getAwardedBidId() { return awardedBidId; }
    public void setAwardedBidId(String v) { awardedBidId = v; }
    public Double getAwardedFareInr() { return awardedFareInr; }
    public void setAwardedFareInr(Double v) { awardedFareInr = v; }
    public String getGatePassCode() { return gatePassCode; }
    public void setGatePassCode(String v) { gatePassCode = v; }
    public boolean isDemoSeeded(){return demoSeeded;} public void setDemoSeeded(boolean value){demoSeeded=value;}
    public List<Bid> getBids() { return bids; }
    public void setBids(List<Bid> v) { bids = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getCreatedBy() { return createdBy; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getUpdatedBy() { return updatedBy; }
}
