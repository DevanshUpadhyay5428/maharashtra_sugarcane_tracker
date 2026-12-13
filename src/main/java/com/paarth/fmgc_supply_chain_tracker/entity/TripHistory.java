package com.paarth.fmgc_supply_chain_tracker.entity;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
@Entity @Table(name="trip_history")
public class TripHistory {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String tripId;
 @Column(nullable=false) private String actorEmail;
 @Column(nullable=false) private String action;
 private String details;
 @Column(nullable=false) private OffsetDateTime occurredAt=OffsetDateTime.now();
 protected TripHistory(){}
 public TripHistory(String tripId,String actorEmail,String action,String details){this.tripId=tripId;this.actorEmail=actorEmail;this.action=action;this.details=details;}
 public Long getId(){return id;} public String getTripId(){return tripId;} public String getActorEmail(){return actorEmail;} public String getAction(){return action;} public String getDetails(){return details;} public OffsetDateTime getOccurredAt(){return occurredAt;}
}
