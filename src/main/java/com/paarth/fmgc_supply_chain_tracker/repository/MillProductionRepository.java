package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.MillProductionRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface MillProductionRepository extends JpaRepository<MillProductionRecord, Long> {
    List<MillProductionRecord> findByMillEmailOrderByYearAsc(String millEmail);
    Optional<MillProductionRecord> findByMillEmailAndYear(String millEmail, int year);
    List<MillProductionRecord> findAllByOrderByYearAsc();
    List<MillProductionRecord> findByMillEmailAndDemoSeededTrue(String email);
    @Transactional
    void deleteAllByDemoSeededTrue();
}
