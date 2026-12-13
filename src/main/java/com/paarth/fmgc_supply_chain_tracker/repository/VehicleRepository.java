package com.paarth.fmgc_supply_chain_tracker.repository;
import com.paarth.fmgc_supply_chain_tracker.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface VehicleRepository extends JpaRepository<Vehicle,String> { List<Vehicle> findByOwnerEmailOrderByRegNo(String ownerEmail); Optional<Vehicle> findByOwnerEmailAndRegNoIgnoreCase(String ownerEmail,String regNo); }
