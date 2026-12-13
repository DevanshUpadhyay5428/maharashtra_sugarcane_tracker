package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;

@Entity
@Table(name="pricing_policy")
public class PricingPolicy {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false) private double freshHours;
    @Column(nullable=false) private double graceHours;
    @Column(nullable=false) private double staleHours;
    @Column(nullable=false) private double freshBonusPerMt;
    @Column(nullable=false) private double penaltyPerHourBeyondGrace;
    @Column(nullable=false) private double maxFreshnessPenaltyPerMt;
    @Column(nullable=false) private double polLossUnitsPerDay;
    @Column(nullable=false,length=240) private String note;
    protected PricingPolicy(){}
    public PricingPolicy(double freshHours,double graceHours,double staleHours,double freshBonusPerMt,
                         double penaltyPerHourBeyondGrace,double maxFreshnessPenaltyPerMt,
                         double polLossUnitsPerDay,String note){
        this.freshHours=freshHours;this.graceHours=graceHours;this.staleHours=staleHours;
        this.freshBonusPerMt=freshBonusPerMt;this.penaltyPerHourBeyondGrace=penaltyPerHourBeyondGrace;
        this.maxFreshnessPenaltyPerMt=maxFreshnessPenaltyPerMt;this.polLossUnitsPerDay=polLossUnitsPerDay;this.note=note;
    }
    public Long getId(){return id;} public double getFreshHours(){return freshHours;} public double getGraceHours(){return graceHours;}
    public double getStaleHours(){return staleHours;} public double getFreshBonusPerMt(){return freshBonusPerMt;}
    public double getPenaltyPerHourBeyondGrace(){return penaltyPerHourBeyondGrace;} public double getMaxFreshnessPenaltyPerMt(){return maxFreshnessPenaltyPerMt;}
    public double getPolLossUnitsPerDay(){return polLossUnitsPerDay;} public String getNote(){return note;}
}
