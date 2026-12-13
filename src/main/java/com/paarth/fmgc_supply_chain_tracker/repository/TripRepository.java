package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface TripRepository extends JpaRepository<Trip, String> {
    List<Trip> findByFarmerEmailOrderByCreatedAtDesc(String email);
    List<Trip> findByStatusInOrderByCreatedAtDesc(List<String> status);
    List<Trip> findDistinctByTripIdIn(List<String> ids);
    @Transactional
    void deleteAllByDemoSeededTrue();
    List<Trip> findByFarmerEmailAndDemoSeededTrueOrderByCreatedAtDesc(String email);
}
