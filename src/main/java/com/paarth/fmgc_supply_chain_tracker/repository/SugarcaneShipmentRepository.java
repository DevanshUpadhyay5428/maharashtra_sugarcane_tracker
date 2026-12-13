package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.SugarcaneShipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SugarcaneShipmentRepository extends JpaRepository<SugarcaneShipment, UUID> {
    Optional<SugarcaneShipment> findByShipmentId(String shipmentId);
    List<SugarcaneShipment> findByOriginHub(String originHub);
    List<SugarcaneShipment> findByDestinationHub(String destinationHub);
    List<SugarcaneShipment> findByCurrentStatus(String status);
}