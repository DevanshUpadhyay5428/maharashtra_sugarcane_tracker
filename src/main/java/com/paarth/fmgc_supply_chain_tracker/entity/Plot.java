package com.paarth.fmgc_supply_chain_tracker.entity;
import jakarta.persistence.*;
import java.util.UUID;
@Entity @Table(name="farmer_plots")
public class Plot {
 @Id private String id="PLOT-"+UUID.randomUUID().toString().substring(0,12).toUpperCase();
 @Column(nullable=false) private String ownerEmail; private String label,address,district,variety; private Double lat,lng,areaHa;
 protected Plot(){}
 public Plot(String ownerEmail,String label,String address,String district,Double lat,Double lng,Double areaHa,String variety){this.ownerEmail=ownerEmail;this.label=label;this.address=address;this.district=district;this.lat=lat;this.lng=lng;this.areaHa=areaHa;this.variety=variety;}
 public String getId(){return id;} public String getOwnerEmail(){return ownerEmail;} public String getLabel(){return label;} public String getAddress(){return address;} public String getDistrict(){return district;} public Double getLat(){return lat;} public Double getLng(){return lng;} public Double getAreaHa(){return areaHa;} public String getVariety(){return variety;}
}
