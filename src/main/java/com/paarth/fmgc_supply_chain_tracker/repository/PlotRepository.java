package com.paarth.fmgc_supply_chain_tracker.repository;
import com.paarth.fmgc_supply_chain_tracker.entity.Plot;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PlotRepository extends JpaRepository<Plot,String> { List<Plot> findByOwnerEmailOrderByLabel(String ownerEmail); Optional<Plot> findByOwnerEmailAndAddressIgnoreCase(String ownerEmail,String address); }
