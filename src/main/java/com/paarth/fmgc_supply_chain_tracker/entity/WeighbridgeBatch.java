package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name="weighbridge_batches")
@EntityListeners(AuditingEntityListener.class)
public class WeighbridgeBatch {
    @Id @Column(length=48) private String batchId="WB-"+UUID.randomUUID().toString().substring(0,12).toUpperCase();
    @Column(nullable=false) private String millEmail;
    @Size(max=48) private String tripId;
    @Size(max=64) private String farmerId;
    private String farmerName, caneVariety, millId;
    @NotNull @DecimalMin("0.01") @DecimalMax("1000.0") private Double grossWeightMt;
    @NotNull @DecimalMin("0.0") @DecimalMax("1000.0") private Double tareWeightMt;
    private Double rawCaneMt;
    @DecimalMin("0.0") @DecimalMax("100.0") private Double trashDeductionPct;
    private Double trashDeductionMt, netPayableMt, netPayableQuintals;
    @DecimalMin("0.0") @DecimalMax("100.0") private Double polPct;
    @DecimalMin("0.0") @DecimalMax("100.0") private Double brixPct;
    private Double purityPct, estimatedRecoveryPct;
    @DecimalMin("0.0") @DecimalMax("100.0") private Double reducingSugarsPct;
    @DecimalMin("0.0") @DecimalMax("100000.0") private Double dextranPpm;
    private Double baseFrpPerMt, recoveryPremiumPerMt, qualityAdjPerMt, finalRatePerMt, totalPayableInr;
    private String timestamp;
    private OffsetDateTime arrivedAt;
    private Double deltaTHours, freshnessAdjPerMt;
    private String freshnessClass;
    private boolean payoutConfirmed;
    private OffsetDateTime confirmedAt;
    private String confirmedBy;
    @Column(name="demo_seeded") private boolean demoSeeded;
    @CreatedDate @Column(name="created_at", updatable=false) private LocalDateTime createdAt;
    @CreatedBy @Column(name="created_by", updatable=false) private String createdBy;
    @LastModifiedDate @Column(name="updated_at") private LocalDateTime updatedAt;
    @LastModifiedBy @Column(name="updated_by") private String updatedBy;
    public WeighbridgeBatch(){}
    public String getBatchId(){return batchId;} public void setBatchId(String v){if(v!=null)batchId=v;}
    public String getMillEmail(){return millEmail;} public void setMillEmail(String v){millEmail=v;}
    public String getTripId(){return tripId;} public void setTripId(String v){tripId=v;}
    public String getFarmerId(){return farmerId;} public void setFarmerId(String v){farmerId=v;}
    public String getMillId(){return millId;} public void setMillId(String v){millId=v;}
    public String getFarmerName(){return farmerName;} public void setFarmerName(String v){farmerName=v;}
    public String getCaneVariety(){return caneVariety;} public void setCaneVariety(String v){caneVariety=v;}
    public Double getGrossWeightMt(){return grossWeightMt;} public void setGrossWeightMt(Double v){grossWeightMt=v;}
    public Double getTareWeightMt(){return tareWeightMt;} public void setTareWeightMt(Double v){tareWeightMt=v;}
    public Double getRawCaneMt(){return rawCaneMt;} public void setRawCaneMt(Double v){rawCaneMt=v;}
    public Double getTrashDeductionPct(){return trashDeductionPct;} public void setTrashDeductionPct(Double v){trashDeductionPct=v;}
    public Double getTrashDeductionMt(){return trashDeductionMt;} public void setTrashDeductionMt(Double v){trashDeductionMt=v;}
    public Double getNetPayableMt(){return netPayableMt;} public void setNetPayableMt(Double v){netPayableMt=v;}
    public Double getNetPayableQuintals(){return netPayableQuintals;} public void setNetPayableQuintals(Double v){netPayableQuintals=v;}
    public Double getPolPct(){return polPct;} public void setPolPct(Double v){polPct=v;}
    public Double getBrixPct(){return brixPct;} public void setBrixPct(Double v){brixPct=v;}
    public Double getPurityPct(){return purityPct;} public void setPurityPct(Double v){purityPct=v;}
    public Double getEstimatedRecoveryPct(){return estimatedRecoveryPct;} public void setEstimatedRecoveryPct(Double v){estimatedRecoveryPct=v;}
    public Double getReducingSugarsPct(){return reducingSugarsPct;} public void setReducingSugarsPct(Double v){reducingSugarsPct=v;}
    public Double getDextranPpm(){return dextranPpm;} public void setDextranPpm(Double v){dextranPpm=v;}
    public Double getBaseFrpPerMt(){return baseFrpPerMt;} public void setBaseFrpPerMt(Double v){baseFrpPerMt=v;}
    public Double getRecoveryPremiumPerMt(){return recoveryPremiumPerMt;} public void setRecoveryPremiumPerMt(Double v){recoveryPremiumPerMt=v;}
    public Double getQualityAdjPerMt(){return qualityAdjPerMt;} public void setQualityAdjPerMt(Double v){qualityAdjPerMt=v;}
    public Double getFinalRatePerMt(){return finalRatePerMt;} public void setFinalRatePerMt(Double v){finalRatePerMt=v;}
    public Double getTotalPayableInr(){return totalPayableInr;} public void setTotalPayableInr(Double v){totalPayableInr=v;}
    public String getTimestamp(){return timestamp;} public void setTimestamp(String v){timestamp=v;}
    public OffsetDateTime getArrivedAt(){return arrivedAt;} public void setArrivedAt(OffsetDateTime v){arrivedAt=v;}
    public Double getDeltaTHours(){return deltaTHours;} public void setDeltaTHours(Double v){deltaTHours=v;}
    public Double getFreshnessAdjPerMt(){return freshnessAdjPerMt;} public void setFreshnessAdjPerMt(Double v){freshnessAdjPerMt=v;}
    public String getFreshnessClass(){return freshnessClass;} public void setFreshnessClass(String v){freshnessClass=v;}
    public boolean isPayoutConfirmed(){return payoutConfirmed;} public void setPayoutConfirmed(boolean v){payoutConfirmed=v;}
    public OffsetDateTime getConfirmedAt(){return confirmedAt;} public void setConfirmedAt(OffsetDateTime v){confirmedAt=v;}
    public String getConfirmedBy(){return confirmedBy;} public void setConfirmedBy(String v){confirmedBy=v;}
    public boolean isDemoSeeded(){return demoSeeded;} public void setDemoSeeded(boolean v){demoSeeded=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public String getCreatedBy(){return createdBy;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public String getUpdatedBy(){return updatedBy;}
}
