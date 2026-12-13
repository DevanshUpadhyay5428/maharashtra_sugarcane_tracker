package com.paarth.fmgc_supply_chain_tracker.config;

import com.paarth.fmgc_supply_chain_tracker.entity.Location;
import com.paarth.fmgc_supply_chain_tracker.repository.LocationRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.SeasonParameterRepository;
import com.paarth.fmgc_supply_chain_tracker.service.SeasonParameterService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.core.annotation.Order;
import org.springframework.context.annotation.Profile;
import com.paarth.fmgc_supply_chain_tracker.service.DemoDataService;
import com.paarth.fmgc_supply_chain_tracker.service.SugarMillService;
import com.paarth.fmgc_supply_chain_tracker.repository.BidRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.WeighbridgeBatchRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.MillProductionRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.PricingPolicyRepository;
import com.paarth.fmgc_supply_chain_tracker.service.PricingPolicyService;

@Configuration
public class DataInitializer {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    @Order(1)
    CommandLineRunner seedSeasonParameters(SeasonParameterRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                var row = SeasonParameterService.defaults();
                row.setSource("PIB - Cabinet decision");
                repository.save(row);
            }
        };
    }

    @Bean
    @Order(1)
    CommandLineRunner seedSugarMills(SugarMillService mills) {
        return args -> mills.seedAndLink();
    }

    @Bean
    @Order(1)
    CommandLineRunner seedPricingPolicy(PricingPolicyRepository repository) {
        return args -> { if (repository.count() == 0) repository.save(PricingPolicyService.defaults()); };
    }

    @Bean
    @Order(2)
    @Profile("demo")
    CommandLineRunner initDemoWorkflows(DemoDataService demo) {
        return args -> demo.seed();
    }

    @Bean
    @Order(3)
    @Profile("!demo & !test")
    CommandLineRunner removeDemoRowsOutsideDemoProfile(BidRepository bids, WeighbridgeBatchRepository batches,
            TripRepository trips, MillProductionRepository ledger) {
        return args -> {
            bids.deleteAllByDemoSeededTrue();
            batches.deleteAllByDemoSeededTrue();
            trips.deleteAllByDemoSeededTrue();
            ledger.deleteAllByDemoSeededTrue();
        };
    }

    @Bean
    CommandLineRunner initDatabase(LocationRepository locationRepository) {
        return args -> {
            // Only seed if database is empty
            if (locationRepository.count() > 0) {
                return;
            }

            // Create Maharashtra locations/hubs along the sugarcane corridor
            List<Location> locations = Arrays.asList(
                    createLocation("Satara Sugar Hub", "SATARA", "Satara", "Maharashtra", "India", "Processing Hub"),
                    createLocation("Kolhapur Sugar Hub", "KOLHAPUR", "Kolhapur", "Maharashtra", "India", "Processing Hub"),
                    createLocation("Solapur Sugar Hub", "SOLAPUR", "Solapur", "Maharashtra", "India", "Processing Hub"),
                    createLocation("Sangli Sugar Hub", "SANGLI", "Sangli", "Maharashtra", "India", "Processing Hub"),
                    createLocation("Ahmednagar Sugar Hub", "AHMEDNAGAR", "Ahmednagar", "Maharashtra", "India", "Processing Hub"),
                    createLocation("Pune Warehouse", "PUNE_WH", "Pune", "Maharashtra", "India", "Warehouse"),
                    createLocation("Mumbai Port (JNPT)", "JNPT", "Mumbai", "Maharashtra", "India", "Port"),
                    createLocation("Nashik Collection Center", "NASHIK_CC", "Nashik", "Maharashtra", "India", "Collection Center"),
                    createLocation("Aurangabad Transit Hub", "AURANGABAD_TH", "Aurangabad", "Maharashtra", "India", "Transit Hub"),
                    createLocation("Nagpur Export Terminal", "NAGPUR_ET", "Nagpur", "Maharashtra", "India", "Export Terminal")
            );

            locationRepository.saveAll(locations);
            log.info("Seeded {} Maharashtra locations", locations.size());

            // Initialize the linked list route tracker with a primary corridor
            // This demonstrates the linked list structure for the sugarcane corridor
            log.info("Database initialized with Maharashtra sugarcane corridor data");
        };
    }

    private Location createLocation(String name, String locationType, String city, String state, String country, String hubType) {
        Location location = new Location();
        location.setId(UUID.randomUUID());
        location.setName(name);
        location.setLocationType(locationType);
        location.setAddress(hubType + " in " + city);
        location.setCity(city);
        location.setState(state);
        location.setCountry(country);
        location.setCreatedAt(OffsetDateTime.now());
        return location;
    }
}
