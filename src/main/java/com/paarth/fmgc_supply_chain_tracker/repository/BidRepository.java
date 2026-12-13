package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, String> {
    List<Bid> findByTrip_TripIdOrderByCreatedAtDesc(String tripId);
    List<Bid> findByTransporterEmail(String email);
    Optional<Bid> findByBidIdAndTrip_TripId(String bidId, String tripId);
    boolean existsByTrip_TripIdAndTransporterEmail(String tripId, String email);
    boolean existsByTrip_TripIdAndTransporterEmailAndStatus(String tripId, String email, String status);
    @Transactional
    void deleteAllByDemoSeededTrue();
    List<Bid> findByTransporterEmailAndDemoSeededTrue(String email);
}
