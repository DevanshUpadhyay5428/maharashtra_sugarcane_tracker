package com.paarth.fmgc_supply_chain_tracker.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "season_parameters")
public class SeasonParameter {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String seasonLabel;
    @Column(nullable = false) private LocalDate effectiveFrom;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal frpPerQuintal;
    @Column(nullable = false, precision = 6, scale = 2) private BigDecimal baseRecoveryPct;
    @Column(nullable = false, precision = 8, scale = 2) private BigDecimal premiumPerTenthPctPerQuintal;
    @Column(nullable = false, precision = 6, scale = 2) private BigDecimal minRecoveryPct;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal floorFrpPerQuintal;
    @Column(nullable = false) private String source;
    @Column(nullable = false) private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public String getSeasonLabel() { return seasonLabel; }
    public void setSeasonLabel(String v) { seasonLabel = v; }
    public LocalDate getEffectiveFrom() { return effectiveFrom; }
    public void setEffectiveFrom(LocalDate v) { effectiveFrom = v; }
    public BigDecimal getFrpPerQuintal() { return frpPerQuintal; }
    public void setFrpPerQuintal(BigDecimal v) { frpPerQuintal = v; }
    public BigDecimal getBaseRecoveryPct() { return baseRecoveryPct; }
    public void setBaseRecoveryPct(BigDecimal v) { baseRecoveryPct = v; }
    public BigDecimal getPremiumPerTenthPctPerQuintal() { return premiumPerTenthPctPerQuintal; }
    public void setPremiumPerTenthPctPerQuintal(BigDecimal v) { premiumPerTenthPctPerQuintal = v; }
    public BigDecimal getMinRecoveryPct() { return minRecoveryPct; }
    public void setMinRecoveryPct(BigDecimal v) { minRecoveryPct = v; }
    public BigDecimal getFloorFrpPerQuintal() { return floorFrpPerQuintal; }
    public void setFloorFrpPerQuintal(BigDecimal v) { floorFrpPerQuintal = v; }
    public String getSource() { return source; }
    public void setSource(String v) { source = v; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime v) { updatedAt = v; }
}
