package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.WeighbridgeBatchRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Resolves confirmed mill payouts for a farmer by linked trip ownership or Farmer ID.
 */
@Service
public class FarmerPayoutService {

    private final WeighbridgeBatchRepository batches;
    private final TripRepository trips;
    private final AppUserRepository users;

    public FarmerPayoutService(WeighbridgeBatchRepository batches, TripRepository trips, AppUserRepository users) {
        this.batches = batches;
        this.trips = trips;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> confirmedPayoutsForFarmer(String email) {
        if (email == null || email.isBlank()) return List.of();
        AppUser farmer = users.findByEmailIgnoreCase(email).orElse(null);
        List<String> tripIds = trips.findByFarmerEmailOrderByCreatedAtDesc(email).stream()
                .map(Trip::getTripId)
                .toList();

        Map<String, WeighbridgeBatch> merged = new LinkedHashMap<>();
        if (!tripIds.isEmpty()) {
            for (WeighbridgeBatch b : batches.findByTripIdInAndPayoutConfirmedTrueOrderByConfirmedAtDesc(tripIds)) {
                merged.put(b.getBatchId(), b);
            }
        }
        if (farmer != null && farmer.getFarmerId() != null && !farmer.getFarmerId().isBlank()) {
            for (WeighbridgeBatch b : batches.findByFarmerIdIgnoreCaseAndPayoutConfirmedTrueOrderByConfirmedAtDesc(farmer.getFarmerId().trim())) {
                merged.putIfAbsent(b.getBatchId(), b);
            }
        }

        return merged.values().stream()
                .sorted(Comparator.comparing(
                        WeighbridgeBatch::getConfirmedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(b -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("batchId", b.getBatchId());
                    row.put("tripId", b.getTripId());
                    row.put("farmerId", b.getFarmerId());
                    row.put("farmerName", b.getFarmerName());
                    row.put("millId", b.getMillId());
                    row.put("caneVariety", b.getCaneVariety());
                    row.put("grossWeightMt", b.getGrossWeightMt());
                    row.put("tareWeightMt", b.getTareWeightMt());
                    row.put("trashDeductionPct", b.getTrashDeductionPct());
                    row.put("netPayableMt", b.getNetPayableMt());
                    row.put("netPayableQuintals", b.getNetPayableQuintals());
                    row.put("estimatedRecoveryPct", b.getEstimatedRecoveryPct());
                    row.put("finalRatePerMt", b.getFinalRatePerMt());
                    row.put("totalPayableInr", b.getTotalPayableInr());
                    row.put("arrivedAt", b.getArrivedAt());
                    row.put("confirmedAt", b.getConfirmedAt());
                    row.put("payoutConfirmed", b.isPayoutConfirmed());
                    return row;
                })
                .toList();
    }
}
