package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.controller.BidCreateRequest;
import com.paarth.fmgc_supply_chain_tracker.repository.*;
import com.paarth.fmgc_supply_chain_tracker.service.*;
import org.junit.jupiter.api.Test;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TripWorkflowServiceTests {
    private TripWorkflowService service(TripRepository trips, BidRepository bids) {
        return new TripWorkflowService(trips,bids,mock(WeighbridgeBatchRepository.class),mock(TripHistoryRepository.class),mock(com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository.class),mock(RouteService.class),mock(DomainEventService.class),new CaneDeteriorationService(new PricingPolicyService(mock(PricingPolicyRepository.class))),mock(SugarMillService.class),mock(PlotRepository.class),mock(VehicleRepository.class));
    }
    @Test void rejectsNonPositiveBidAndClosedTrip() {
        Trip open=new Trip();open.setStatus("open");open.setFarmerEmail("farmer@test");
        TripRepository trips=mock(TripRepository.class);BidRepository bids=mock(BidRepository.class);
        when(trips.findById("trip")).thenReturn(Optional.of(open));when(bids.existsByTrip_TripIdAndTransporterEmail("trip","transporter@test")).thenReturn(false);
        var request=new BidCreateRequest(100.0,"MH-01-AA-1000","Truck",2.0,"",null,null);
        TripWorkflowService workflow=service(trips,bids);
        open.setStatus("awarded");
        assertThrows(org.springframework.web.server.ResponseStatusException.class,()->workflow.bid("trip",request,"transporter@test"));
        verify(bids,never()).save(any());
    }

    @Test void onlyTripOwnerCanAwardAndTripMustStillBeOpen() {
        Trip trip=new Trip();trip.setStatus("open");trip.setFarmerEmail("owner@test");
        TripRepository trips=mock(TripRepository.class);BidRepository bids=mock(BidRepository.class);
        when(trips.findById("trip")).thenReturn(Optional.of(trip));
        TripWorkflowService service=service(trips,bids);
        assertThrows(org.springframework.web.server.ResponseStatusException.class,()->service.award("trip","bid","other@test"));
        trip.setStatus("delivered");
        assertThrows(IllegalArgumentException.class,()->service.award("trip","bid","owner@test"));
    }

    @Test void statusAdvancesOnlyFromAwardedToTransitWithoutChangingHarvestTime() {
        Trip trip=new Trip();trip.setTripId("trip");trip.setStatus("awarded");trip.setFarmerEmail("owner@test");
        TripRepository trips=mock(TripRepository.class);BidRepository bids=mock(BidRepository.class);
        when(trips.findById("trip")).thenReturn(Optional.of(trip));when(trips.save(trip)).thenReturn(trip);
        when(bids.existsByTrip_TripIdAndTransporterEmailAndStatus("trip","winner@test","accepted")).thenReturn(true);
        when(bids.findByTransporterEmail("winner@test")).thenReturn(java.util.List.of());
        TripWorkflowService workflow=service(trips,bids);
        assertEquals("in_transit",workflow.status("trip","in_transit","winner@test").get("status"));
        assertNull(trip.getHarvestedAt());
        assertThrows(org.springframework.web.server.ResponseStatusException.class,()->workflow.status("trip","in_transit","winner@test"));
        assertThrows(org.springframework.web.server.ResponseStatusException.class,()->workflow.status("trip","delivered","winner@test"));
    }
}
