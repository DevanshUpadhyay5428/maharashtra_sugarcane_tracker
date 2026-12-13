package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface WeighbridgeBatchRepository extends JpaRepository<WeighbridgeBatch, String> {
    List<WeighbridgeBatch> findByMillEmailOrderByCreatedAtDesc(String millEmail);
    boolean existsByTripIdAndMillEmail(String tripId, String millEmail);
    List<WeighbridgeBatch> findByMillEmail(String millEmail);
    @Transactional
    void deleteAllByDemoSeededTrue();
    List<WeighbridgeBatch> findByMillEmailAndDemoSeededTrue(String email);
    List<WeighbridgeBatch> findAllByTripId(String tripId);
    java.util.Optional<WeighbridgeBatch> findFirstByTripIdOrderByCreatedAtDesc(String tripId);
    List<WeighbridgeBatch> findByMillIdOrderByCreatedAtDesc(String millId);
    List<WeighbridgeBatch> findByFarmerIdIgnoreCaseAndPayoutConfirmedTrueOrderByConfirmedAtDesc(String farmerId);
    List<WeighbridgeBatch> findByTripIdInAndPayoutConfirmedTrueOrderByConfirmedAtDesc(List<String> tripIds);
}
