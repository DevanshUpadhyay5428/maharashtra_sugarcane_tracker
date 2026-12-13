package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "sugar_mills")
public class SugarMill {
    @Id private String id;
    private String name;
    private String nameMr;
    private String district;
    private String districtMr;
    private String taluka;
    private Double lat;
    private Double lng;
    private Integer capacityTcd;
    private Integer distilleryKlpd;
    private Double avgRecoveryPct;

    protected SugarMill() {}
    public SugarMill(String id, String name, String district, String taluka, Double lat, Double lng,
                     Integer capacityTcd, Integer distilleryKlpd, Double avgRecoveryPct) {
        this(id, name, null, district, null, taluka, lat, lng, capacityTcd, distilleryKlpd, avgRecoveryPct);
    }
    public SugarMill(String id, String name, String nameMr, String district, String districtMr, String taluka,
                     Double lat, Double lng, Integer capacityTcd, Integer distilleryKlpd, Double avgRecoveryPct) {
        this.id=id; this.name=name; this.nameMr=nameMr; this.district=district; this.districtMr=districtMr;
        this.taluka=taluka; this.lat=lat; this.lng=lng;
        this.capacityTcd=capacityTcd; this.distilleryKlpd=distilleryKlpd; this.avgRecoveryPct=avgRecoveryPct;
    }
    public String getId(){return id;} public String getName(){return name;} public String getNameMr(){return nameMr;}
    public String getDistrict(){return district;} public String getDistrictMr(){return districtMr;}
    public String getTaluka(){return taluka;} public Double getLat(){return lat;} public Double getLng(){return lng;}
    public Integer getCapacityTcd(){return capacityTcd;} public Integer getDistilleryKlpd(){return distilleryKlpd;}
    public Double getAvgRecoveryPct(){return avgRecoveryPct;}
}
