package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.EntityListeners;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "mill_production_records", uniqueConstraints =
        @UniqueConstraint(name = "uk_mill_production_email_year", columnNames = {"mill_email", "year"}))
public class MillProductionRecord {
    @Id
    @Column(columnDefinition = "INTEGER")
    private Long id;

    @Column(name = "mill_email", nullable = false)
    private String millEmail;

    @Column(nullable = false)
    private int year;

    @Column(name = "cane_crushed_mt", nullable = false)
    private long caneCrushedMt;

    @Column(name = "sugar_mt", nullable = false)
    private long sugarMt;

    @Column(name = "ethanol_kl", nullable = false)
    private long ethanolKl;

    @Column(name = "bagasse_mt", nullable = false)
    private long bagasseMt;

    @Column(name = "molasses_mt", nullable = false)
    private long molassesMt;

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
    @Column(name = "demo_seeded")
    private boolean demoSeeded;

    protected MillProductionRecord() {}

    public MillProductionRecord(String millEmail, int year, long caneCrushedMt, long sugarMt,
                                long ethanolKl, long bagasseMt, long molassesMt) {
        this.id = UUID.randomUUID().getMostSignificantBits() & Long.MAX_VALUE;
        this.millEmail = millEmail;
        this.year = year;
        update(caneCrushedMt, sugarMt, ethanolKl, bagasseMt, molassesMt);
    }

    public void update(long caneCrushedMt, long sugarMt, long ethanolKl, long bagasseMt, long molassesMt) {
        this.caneCrushedMt = caneCrushedMt;
        this.sugarMt = sugarMt;
        this.ethanolKl = ethanolKl;
        this.bagasseMt = bagasseMt;
        this.molassesMt = molassesMt;
    }

    public Long getId() { return id; }
    public String getMillEmail() { return millEmail; }
    public int getYear() { return year; }
    public long getCaneCrushedMt() { return caneCrushedMt; }
    public long getSugarMt() { return sugarMt; }
    public long getEthanolKl() { return ethanolKl; }
    public long getBagasseMt() { return bagasseMt; }
    public long getMolassesMt() { return molassesMt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getCreatedBy() { return createdBy; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getUpdatedBy() { return updatedBy; }
    public boolean isDemoSeeded(){return demoSeeded;} public void setDemoSeeded(boolean value){demoSeeded=value;}
    public void setMillEmail(String email){this.millEmail=email;}
}
