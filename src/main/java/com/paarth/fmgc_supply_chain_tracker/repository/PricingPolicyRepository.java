package com.paarth.fmgc_supply_chain_tracker.repository;
import com.paarth.fmgc_supply_chain_tracker.entity.PricingPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface PricingPolicyRepository extends JpaRepository<PricingPolicy,Long>{Optional<PricingPolicy> findFirstByOrderByIdAsc();}
