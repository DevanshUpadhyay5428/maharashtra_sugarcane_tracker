package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "enso_snapshot")
public class EnsoSnapshot {
    @Id
    private Long id = 1L;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String payload;

    @Column(name = "last_updated", nullable = false)
    private String lastUpdated;

    protected EnsoSnapshot() {}

    public EnsoSnapshot(String payload, String lastUpdated) {
        this.payload = payload;
        this.lastUpdated = lastUpdated;
    }

    public String getPayload() { return payload; }
    public String getLastUpdated() { return lastUpdated; }
}
