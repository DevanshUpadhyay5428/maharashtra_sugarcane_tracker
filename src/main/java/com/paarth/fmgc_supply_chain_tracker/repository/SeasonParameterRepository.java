package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.SeasonParameter;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;

public interface SeasonParameterRepository extends JpaRepository<SeasonParameter, Long> {
    Optional<SeasonParameter> findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate date);
    Optional<SeasonParameter> findFirstByOrderByEffectiveFromDesc();
}
