package com.paarth.fmgc_supply_chain_tracker.repository;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, String> {
    Optional<AppUser> findByEmail(String email);
    Optional<AppUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByFarmerId(String farmerId);
    java.util.List<AppUser> findByFarmerIdIgnoreCase(String farmerId);
}
