package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.service.TripPassPdfService;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class TripPassPdfServiceTest {

    @Test
    void generatesValidPdfBytesWithTripAndBidDetails() {
        Trip trip = new Trip();
        trip.setTripId("TRIP-PDF-1");
        trip.setGatePassCode("GP-MH-TEST1234");
        trip.setFarmerName("Rajendra Patil");
        trip.setPlotAddress("Shirol, Gat No. 142/B");
        trip.setDistrict("Kolhapur");
        trip.setCaneVariety("Co 86032 (Nira / Nayana)");
        trip.setQuantityMt(48.0);
        trip.setTargetMillName("Varana Cooperative Sugar Factory");
        trip.setHarvestDate("2026-10-18");
        trip.setHarvestWindow("05:30 AM - 09:30 AM");
        trip.setStatus("awarded");

        Bid bid = new Bid();
        bid.setTransporterName("Sahyadri Cane Carriers");
        bid.setVehicleRegNo("MH-09-CV-4821");
        bid.setVehicleType("16T Multi-Axle Truck");
        bid.setProposedFareInr(14500.0);
        bid.setStatus("accepted");

        byte[] pdf = new TripPassPdfService().generatePassPdf(trip, bid);
        assertNotNull(pdf);
        assertTrue(pdf.length > 500);
        String head = new String(pdf, 0, Math.min(8, pdf.length), StandardCharsets.US_ASCII);
        assertTrue(head.startsWith("%PDF-1."), "Expected PDF header, got: " + head);
    }
}
