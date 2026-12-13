package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.MillShipmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MillShipmentHistoryRepository extends JpaRepository<MillShipmentHistory, Long> {
    List<MillShipmentHistory> findByShipmentTripIdOrderByOccurredAtDesc(String shipmentTripId);
}
