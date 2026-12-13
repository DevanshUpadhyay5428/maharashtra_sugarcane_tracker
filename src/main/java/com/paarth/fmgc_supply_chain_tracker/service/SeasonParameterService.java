package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.SeasonParameter;
import com.paarth.fmgc_supply_chain_tracker.repository.SeasonParameterRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class SeasonParameterService {
    private final SeasonParameterRepository repository;
    public SeasonParameterService(SeasonParameterRepository repository) { this.repository = repository; }

    public CurrentParameters current(LocalDate today) {
        return repository.findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(today)
                .map(row -> response(row, false))
                .or(() -> repository.findFirstByOrderByEffectiveFromDesc().map(row -> response(row, true)))
                .orElseGet(() -> response(defaults(), false));
    }

    public static SeasonParameter defaults() {
        SeasonParameter row = new SeasonParameter();
        row.setSeasonLabel("2026-27"); row.setEffectiveFrom(LocalDate.of(2026, 10, 1));
        row.setFrpPerQuintal(new BigDecimal("365.00")); row.setBaseRecoveryPct(new BigDecimal("10.25"));
        row.setPremiumPerTenthPctPerQuintal(new BigDecimal("3.56")); row.setMinRecoveryPct(new BigDecimal("9.50"));
        row.setFloorFrpPerQuintal(new BigDecimal("338.30")); row.setSource("built-in default");
        row.setUpdatedAt(LocalDateTime.of(2026, 10, 1, 0, 0));
        return row;
    }

    private CurrentParameters response(SeasonParameter row, boolean stale) {
        return new CurrentParameters(row.getSeasonLabel(), row.getEffectiveFrom(), row.getFrpPerQuintal(),
                row.getFrpPerQuintal().multiply(BigDecimal.TEN), row.getBaseRecoveryPct(),
                row.getPremiumPerTenthPctPerQuintal(), row.getPremiumPerTenthPctPerQuintal().multiply(BigDecimal.TEN),
                row.getMinRecoveryPct(), row.getFloorFrpPerQuintal(), row.getFloorFrpPerQuintal().multiply(BigDecimal.TEN),
                row.getSource(), row.getUpdatedAt(), stale);
    }

    public record CurrentParameters(String seasonLabel, LocalDate effectiveFrom, BigDecimal frpPerQuintal,
                                    BigDecimal frpPerMt, BigDecimal baseRecoveryPct,
                                    BigDecimal premiumPerTenthPctPerQuintal, BigDecimal premiumPerTenthPctPerMt,
                                    BigDecimal minRecoveryPct, BigDecimal floorFrpPerQuintal,
                                    BigDecimal floorFrpPerMt, String source, LocalDateTime updatedAt, boolean stale) {}
}
