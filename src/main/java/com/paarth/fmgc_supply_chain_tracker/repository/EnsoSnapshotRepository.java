package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.EnsoSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnsoSnapshotRepository extends JpaRepository<EnsoSnapshot, Long> {}
