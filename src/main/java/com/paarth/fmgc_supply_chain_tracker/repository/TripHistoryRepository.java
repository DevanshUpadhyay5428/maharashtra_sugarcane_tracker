package com.paarth.fmgc_supply_chain_tracker.repository;
import com.paarth.fmgc_supply_chain_tracker.entity.TripHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TripHistoryRepository extends JpaRepository<TripHistory,Long>{List<TripHistory> findByTripIdOrderByOccurredAtDesc(String tripId);}
