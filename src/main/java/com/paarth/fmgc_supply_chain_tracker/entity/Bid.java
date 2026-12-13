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
@Table(name="trip_bids", uniqueConstraints=@UniqueConstraint(name="uk_trip_bid_owner", columnNames={"trip_id", "transporter_email"}))
@EntityListeners(AuditingEntityListener.class)
public class Bid {
    @Id @Column(length=48) private String bidId = "BID-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="trip_id", nullable=false) @JsonIgnore private Trip trip;
    @Column(nullable=false) private String transporterEmail;
    private String transporterId;
    private String transporterName;
    private String vehicleType;
    private String vehicleRegNo;
    @Column(nullable=false) private Double proposedFareInr;
    private Double ratePerMtInr;
    private Double etaPickupHrs;
    private Double rating;
    private String notes;
    @Column(nullable=false) private String status="pending";
    @Column(name="demo_seeded") private boolean demoSeeded;
    @CreatedDate @Column(name="created_at", updatable=false) private LocalDateTime createdAt;
    @CreatedBy @Column(name="created_by", updatable=false) private String createdBy;
    @LastModifiedDate @Column(name="updated_at") private LocalDateTime updatedAt;
    @LastModifiedBy @Column(name="updated_by") private String updatedBy;
    public Bid() {}
    public String getBidId(){return bidId;} public void setBidId(String v){if(v!=null)bidId=v;}
    public Trip getTrip(){return trip;} public void setTrip(Trip v){trip=v;}
    public String getTripId(){return trip == null ? null : trip.getTripId();}
    public String getTransporterEmail(){return transporterEmail;} public void setTransporterEmail(String v){transporterEmail=v;}
    public String getTransporterId(){return transporterId;} public void setTransporterId(String v){transporterId=v;}
    public String getTransporterName(){return transporterName;} public void setTransporterName(String v){transporterName=v;}
    public String getVehicleType(){return vehicleType;} public void setVehicleType(String v){vehicleType=v;}
    public String getVehicleRegNo(){return vehicleRegNo;} public void setVehicleRegNo(String v){vehicleRegNo=v;}
    public Double getProposedFareInr(){return proposedFareInr;} public void setProposedFareInr(Double v){proposedFareInr=v;}
    public Double getRatePerMtInr(){return ratePerMtInr;} public void setRatePerMtInr(Double v){ratePerMtInr=v;}
    public Double getEtaPickupHrs(){return etaPickupHrs;} public void setEtaPickupHrs(Double v){etaPickupHrs=v;}
    public Double getRating(){return rating;} public void setRating(Double v){rating=v;}
    public String getNotes(){return notes;} public void setNotes(String v){notes=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;}
    public boolean isDemoSeeded(){return demoSeeded;} public void setDemoSeeded(boolean v){demoSeeded=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public String getCreatedBy(){return createdBy;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public String getUpdatedBy(){return updatedBy;}
}
