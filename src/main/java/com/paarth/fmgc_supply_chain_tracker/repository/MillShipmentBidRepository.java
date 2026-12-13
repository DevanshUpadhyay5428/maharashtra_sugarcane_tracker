package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.MillShipmentBid;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MillShipmentBidRepository extends JpaRepository<MillShipmentBid, String> {
    boolean existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmail(String shipmentTripId, String transporterEmail);
    boolean existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(String shipmentTripId, String transporterEmail, String status);
    List<MillShipmentBid> findByMillShipmentTrip_ShipmentTripIdOrderByCreatedAtDesc(String shipmentTripId);
    List<MillShipmentBid> findByTransporterEmail(String transporterEmail);
    Optional<MillShipmentBid> findByBidIdAndMillShipmentTrip_ShipmentTripId(String bidId, String shipmentTripId);
}
