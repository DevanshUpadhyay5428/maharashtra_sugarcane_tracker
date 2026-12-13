package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.MillShipmentTrip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface MillShipmentTripRepository extends JpaRepository<MillShipmentTrip, String> {
    List<MillShipmentTrip> findByMillIdOrderByCreatedAtDesc(String millId);
    List<MillShipmentTrip> findByMillEmailOrderByCreatedAtDesc(String millEmail);
    List<MillShipmentTrip> findByStatusInOrderByCreatedAtDesc(Collection<String> statuses);
}
