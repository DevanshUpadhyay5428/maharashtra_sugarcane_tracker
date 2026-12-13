package com.paarth.fmgc_supply_chain_tracker.entity;
import jakarta.persistence.*;
import java.util.UUID;
@Entity @Table(name="transport_vehicles",uniqueConstraints=@UniqueConstraint(columnNames={"owner_email","reg_no"}))
public class Vehicle {
 @Id private String id="VEH-"+UUID.randomUUID().toString().substring(0,12).toUpperCase();
 @Column(name="owner_email",nullable=false) private String ownerEmail; @Column(name="reg_no",nullable=false) private String regNo; private String type; private Double maxPayloadMt;
 protected Vehicle(){}
 public Vehicle(String ownerEmail,String regNo,String type,Double maxPayloadMt){this.ownerEmail=ownerEmail;this.regNo=regNo;this.type=type;this.maxPayloadMt=maxPayloadMt;}
 public String getId(){return id;} public String getOwnerEmail(){return ownerEmail;} public String getRegNo(){return regNo;} public String getType(){return type;} public Double getMaxPayloadMt(){return maxPayloadMt;}
}
