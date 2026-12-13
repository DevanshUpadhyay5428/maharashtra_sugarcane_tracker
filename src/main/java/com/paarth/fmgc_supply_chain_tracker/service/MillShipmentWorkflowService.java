package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.controller.BidCreateRequest;
import com.paarth.fmgc_supply_chain_tracker.controller.MillShipmentCreateRequest;
import com.paarth.fmgc_supply_chain_tracker.entity.*;
import com.paarth.fmgc_supply_chain_tracker.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class MillShipmentWorkflowService {
    private final MillShipmentTripRepository trips;
    private final MillShipmentBidRepository bids;
    private final MillShipmentHistoryRepository history;
    private final AppUserRepository users;
    private final SugarMillRepository mills;
    private final VehicleRepository vehicles;
    private final RouteService routes;
    private final DomainEventService events;
    private final TransactionTemplate tx;

    @Autowired
    public MillShipmentWorkflowService(
            MillShipmentTripRepository trips,
            MillShipmentBidRepository bids,
            MillShipmentHistoryRepository history,
            AppUserRepository users,
            SugarMillRepository mills,
            VehicleRepository vehicles,
            RouteService routes,
            DomainEventService events,
            TransactionTemplate tx) {
        this.trips = trips;
        this.bids = bids;
        this.history = history;
        this.users = users;
        this.mills = mills;
        this.vehicles = vehicles;
        this.routes = routes;
        this.events = events;
        this.tx = tx;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> list(String role, String email) {
        List<MillShipmentTrip> rows = switch (role) {
            case "MILL" -> {
                String millId = users.findByEmailIgnoreCase(email).map(AppUser::getMillId).orElse(null);
                yield millId != null
                        ? trips.findByMillIdOrderByCreatedAtDesc(millId)
                        : trips.findByMillEmailOrderByCreatedAtDesc(email);
            }
            case "LOGISTICS" -> trips.findByStatusInOrderByCreatedAtDesc(List.of("open", "awarded", "in_transit", "delivered"))
                    .stream()
                    .filter(t -> "open".equals(t.getStatus())
                            || bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(
                                    t.getShipmentTripId(), email, "accepted"))
                    .toList();
            default -> List.of();
        };
        return rows.stream().map(t -> view(t, role, email)).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> one(String id, String role, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!allowed(t, role, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mill shipment is not available to this account");
        }
        return view(t, role, email);
    }

    public Map<String, Object> create(MillShipmentCreateRequest input, String email) {
        try {
            LocalDate.parse(input.pickupDate());
        } catch (DateTimeParseException invalid) {
            throw new IllegalArgumentException("Pickup date must be a valid ISO date");
        }

        AppUser millUser = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account profile is unavailable"));
        SugarMill linkedMill = millUser.getMillId() != null ? mills.findById(millUser.getMillId()).orElse(null) : null;

        Double oLat = input.originLat() != null ? input.originLat() : (linkedMill != null ? linkedMill.getLat() : null);
        Double oLng = input.originLng() != null ? input.originLng() : (linkedMill != null ? linkedMill.getLng() : null);
        Double dLat = input.destLat();
        Double dLng = input.destLng();
        validCoordinate(oLat, oLng);
        validCoordinate(dLat, dLng);

        // External HTTP route lookup happens outside the database transaction
        RouteService.RouteResponse route = (oLat != null && oLng != null && dLat != null && dLng != null)
                ? routes.getRoute(oLat, oLng, dLat, dLng)
                : null;

        return tx != null
                ? tx.execute(status -> persistCreated(input, email, millUser, linkedMill, oLat, oLng, dLat, dLng, route))
                : persistCreated(input, email, millUser, linkedMill, oLat, oLng, dLat, dLng, route);
    }

    private Map<String, Object> persistCreated(
            MillShipmentCreateRequest input,
            String email,
            AppUser millUser,
            SugarMill linkedMill,
            Double oLat,
            Double oLng,
            Double dLat,
            Double dLng,
            RouteService.RouteResponse route) {
        MillShipmentTrip t = new MillShipmentTrip();
        t.setMillEmail(email);
        t.setMillId(millUser.getMillId());
        t.setMillName(linkedMill != null ? linkedMill.getName()
                : (millUser.getMillName() != null && !millUser.getMillName().isBlank() ? millUser.getMillName() : millUser.getDisplayName()));
        t.setOriginAddress(input.originAddress().trim());
        t.setOriginLat(oLat);
        t.setOriginLng(oLng);
        t.setDestinationCategory(input.destinationCategory());
        t.setDestinationAddress(input.destinationAddress().trim());
        t.setDestLat(dLat);
        t.setDestLng(dLng);
        t.setCargoType(input.cargoType().trim());
        t.setQuantityMt(input.quantityMt());
        t.setPickupDate(input.pickupDate());
        t.setPickupWindow(input.pickupWindow() == null ? null : input.pickupWindow().trim());
        if (route != null) {
            t.setDistanceKm(route.distanceKm());
            t.setTransitMins((int) Math.ceil(route.durationMin()));
            t.setFormattedTransit(Math.round(route.durationMin() / 60 * 10) / 10.0 + " hrs");
        }
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(saved.getShipmentTripId(), email, "MILL_SHIPMENT_CREATED",
                saved.getDestinationCategory() + ": " + saved.getDestinationAddress()));
        events.publish("mill-trip-created", saved.getShipmentTripId(), null, null, email);
        return view(saved, "MILL", email);
    }

    @Transactional
    public Map<String, Object> bid(String id, BidCreateRequest input, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!"open".equalsIgnoreCase(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mill shipment is no longer open for bidding");
        }
        if (bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmail(id, email)) {
            throw new IllegalArgumentException("You have already bid on this mill shipment");
        }
        double fare = input.proposedFareInr();
        AppUser transporter = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account profile is unavailable"));
        vehicles.findByOwnerEmailAndRegNoIgnoreCase(email, input.vehicleRegNo())
                .orElseGet(() -> vehicles.save(new Vehicle(email, input.vehicleRegNo(), input.vehicleType(), null)));

        MillShipmentBid b = new MillShipmentBid();
        b.setMillShipmentTrip(t);
        b.setTransporterEmail(email);
        b.setTransporterName(transporter.getDisplayName());
        b.setTransporterId(transporter.getId());
        b.setVehicleType(input.vehicleType());
        b.setVehicleRegNo(input.vehicleRegNo());
        b.setProposedFareInr(fare);
        b.setRatePerMtInr(t.getQuantityMt() == null ? null : fare / t.getQuantityMt());
        b.setEtaPickupHrs(input.etaPickupHrs());
        b.setNotes(input.notes());

        MillShipmentBid saved = bids.save(b);
        history.save(new MillShipmentHistory(id, email, "BID_SUBMITTED", saved.getBidId() + " · ₹" + fare));
        events.publish("mill-bid-created", id, null, email, t.getMillEmail());
        return bidView(saved);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> bidsFor(String id, String role, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if ("MILL".equals(role) && !isMillOwner(t, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mill shipment is not yours");
        }
        List<MillShipmentBid> result;
        if ("LOGISTICS".equals(role)) {
            result = bids.findByTransporterEmail(email).stream()
                    .filter(b -> id.equals(b.getShipmentTripId()))
                    .toList();
        } else if ("MILL".equals(role)) {
            result = bids.findByMillShipmentTrip_ShipmentTripIdOrderByCreatedAtDesc(id);
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return result.stream().map(MillShipmentWorkflowService::bidView).toList();
    }

    @Transactional
    public Map<String, Object> award(String id, String bidId, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!isMillOwner(t, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owning mill can award a bid");
        }
        if (!"open".equalsIgnoreCase(t.getStatus())) {
            throw new IllegalArgumentException("Mill shipment is no longer open for bidding");
        }
        MillShipmentBid winner = bids.findByBidIdAndMillShipmentTrip_ShipmentTripId(bidId, id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bid not found for this mill shipment"));
        for (MillShipmentBid b : bids.findByMillShipmentTrip_ShipmentTripIdOrderByCreatedAtDesc(id)) {
            b.setStatus(b == winner ? "accepted" : "rejected");
        }
        t.setAwardedBidId(winner.getBidId());
        t.setAwardedFareInr(winner.getProposedFareInr());
        t.setGatePassCode("GP-MILL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        t.setStatus("awarded");
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(id, email, "BID_AWARDED", winner.getBidId()));
        events.publish("mill-trip-awarded", id, null, winner.getTransporterEmail(), email);
        return view(saved, "MILL", email);
    }

    @Transactional
    public Map<String, Object> status(String id, String value, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(id, email, "accepted")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mill shipment is not assigned to this transporter");
        }
        if (!"in_transit".equals(value) || !"awarded".equals(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only awarded mill shipments can move to in_transit");
        }
        t.setDispatchedAt(OffsetDateTime.now());
        t.setStatus(value);
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(id, email, "MILL_SHIPMENT_IN_TRANSIT", "awarded → in_transit"));
        events.publish("mill-trip-status", id, null, email, t.getMillEmail());
        return view(saved, "LOGISTICS", email);
    }

    @Transactional
    public Map<String, Object> deliver(String id, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!isMillOwner(t, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owning mill can confirm delivery");
        }
        if (!Set.of("awarded", "in_transit").contains(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only awarded or in-transit shipments can be marked delivered");
        }
        t.setDeliveredAt(OffsetDateTime.now());
        t.setStatus("delivered");
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(id, email, "MILL_SHIPMENT_DELIVERED", "Marked delivered"));
        String winnerEmail = bids.findByMillShipmentTrip_ShipmentTripIdOrderByCreatedAtDesc(id).stream()
                .filter(b -> "accepted".equals(b.getStatus()))
                .map(MillShipmentBid::getTransporterEmail)
                .findFirst().orElse(null);
        events.publish("mill-trip-status", id, null, winnerEmail, email);
        return view(saved, "MILL", email);
    }

    @Transactional
    public Map<String, Object> reschedule(String id, String pickupDate, String pickupWindow, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!isMillOwner(t, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owning mill can reschedule this shipment");
        }
        if (!Set.of("open", "awarded").contains(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only open or awarded shipments can be rescheduled");
        }
        try {
            LocalDate.parse(pickupDate);
        } catch (DateTimeParseException invalid) {
            throw new IllegalArgumentException("Pickup date must be a valid ISO date");
        }
        t.setPickupDate(pickupDate);
        if (pickupWindow != null) t.setPickupWindow(pickupWindow.trim());
        t.setRescheduleRequested(false);
        t.setRescheduleNote(null);
        t.setRescheduleRequestedBy(null);
        t.setRescheduleRequestedAt(null);
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(id, email, "MILL_SHIPMENT_RESCHEDULED",
                pickupDate + (pickupWindow != null && !pickupWindow.isBlank() ? " (" + pickupWindow.trim() + ")" : "")));
        events.publish("mill-trip-status", id, null, null, email);
        return view(saved, "MILL", email);
    }

    @Transactional
    public Map<String, Object> requestReschedule(String id, String note, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!Set.of("open", "awarded").contains(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Reschedule can only be requested for open or awarded shipments");
        }
        if ("awarded".equals(t.getStatus())
                && !bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(id, email, "accepted")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mill shipment is not assigned to this transporter");
        }
        String cleanNote = (note == null || note.isBlank())
                ? "Weather hazard along route; reschedule requested by logistics."
                : note.trim();
        t.setRescheduleRequested(true);
        t.setRescheduleNote(cleanNote.length() > 300 ? cleanNote.substring(0, 300) : cleanNote);
        t.setRescheduleRequestedBy(email);
        t.setRescheduleRequestedAt(OffsetDateTime.now());
        MillShipmentTrip saved = trips.save(t);
        history.save(new MillShipmentHistory(id, email, "RESCHEDULE_REQUESTED", t.getRescheduleNote()));
        events.publish("alert-created", id, null, email, t.getMillEmail());
        return view(saved, "LOGISTICS", email);
    }

    @Transactional
    public void cancel(String id, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!isMillOwner(t, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owning mill can cancel this shipment");
        }
        if (!Set.of("open", "awarded").contains(t.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mill shipment can no longer be cancelled");
        }
        String old = t.getStatus();
        t.setStatus("cancelled");
        trips.save(t);
        history.save(new MillShipmentHistory(id, email, "MILL_SHIPMENT_CANCELLED", old + " → cancelled"));
        events.publish("mill-trip-status", id, null, null, email);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> history(String id, String role, String email) {
        MillShipmentTrip t = trips.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mill shipment not found"));
        if (!allowed(t, role, email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mill shipment is not available to this account");
        }
        return history.findByShipmentTripIdOrderByOccurredAtDesc(id).stream().map(h -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", h.getId());
            row.put("shipmentTripId", h.getShipmentTripId());
            row.put("actorEmail", email.equalsIgnoreCase(h.getActorEmail()) ? h.getActorEmail() : null);
            row.put("action", h.getAction());
            row.put("details", h.getDetails());
            row.put("occurredAt", h.getOccurredAt());
            return row;
        }).toList();
    }

    private boolean isMillOwner(MillShipmentTrip t, String email) {
        if (email.equalsIgnoreCase(t.getMillEmail())) return true;
        return users.findByEmailIgnoreCase(email)
                .map(u -> u.getMillId() != null && u.getMillId().equals(t.getMillId()))
                .orElse(false);
    }

    private boolean allowed(MillShipmentTrip t, String role, String email) {
        return switch (role) {
            case "MILL" -> isMillOwner(t, email);
            case "LOGISTICS" -> "open".equals(t.getStatus())
                    || bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(
                            t.getShipmentTripId(), email, "accepted");
            default -> false;
        };
    }

    private Map<String, Object> view(MillShipmentTrip t, String role, String email) {
        Map<String, Object> m = new LinkedHashMap<>();
        boolean owner = "MILL".equals(role) && isMillOwner(t, email);
        boolean winner = "LOGISTICS".equals(role)
                && bids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(
                        t.getShipmentTripId(), email, "accepted");
        boolean sensitive = owner || winner;

        m.put("shipmentTripId", t.getShipmentTripId());
        m.put("channel", "MILL_OUTBOUND");
        m.put("millId", t.getMillId());
        m.put("millName", t.getMillName());
        m.put("millEmail", owner ? t.getMillEmail() : null);
        m.put("originAddress", t.getOriginAddress());
        m.put("originLat", t.getOriginLat());
        m.put("originLng", t.getOriginLng());
        m.put("destinationCategory", t.getDestinationCategory());
        m.put("destinationAddress", t.getDestinationAddress());
        m.put("destLat", t.getDestLat());
        m.put("destLng", t.getDestLng());
        m.put("cargoType", t.getCargoType());
        m.put("quantityMt", t.getQuantityMt());
        m.put("pickupDate", t.getPickupDate());
        m.put("pickupWindow", t.getPickupWindow());
        m.put("distanceKm", t.getDistanceKm());
        m.put("transitMins", t.getTransitMins());
        m.put("formattedTransit", t.getFormattedTransit());
        m.put("status", t.getStatus());
        m.put("awardedBidId", t.getAwardedBidId());
        m.put("awardedFareInr", sensitive ? t.getAwardedFareInr() : null);
        m.put("gatePassCode", sensitive ? t.getGatePassCode() : null);
        m.put("dispatchedAt", t.getDispatchedAt());
        m.put("deliveredAt", t.getDeliveredAt());
        m.put("bids", ("MILL".equals(role) || "LOGISTICS".equals(role))
                ? bidsFor(t.getShipmentTripId(), role, email)
                : List.of());
        return m;
    }

    private static Map<String, Object> bidView(MillShipmentBid b) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bidId", b.getBidId());
        result.put("shipmentTripId", b.getShipmentTripId());
        result.put("transporterName", b.getTransporterName());
        result.put("vehicleType", b.getVehicleType());
        result.put("vehicleRegNo", b.getVehicleRegNo());
        result.put("proposedFareInr", b.getProposedFareInr());
        result.put("ratePerMtInr", b.getRatePerMtInr());
        result.put("etaPickupHrs", b.getEtaPickupHrs());
        result.put("notes", b.getNotes());
        result.put("status", b.getStatus());
        result.put("createdAt", b.getCreatedAt());
        return result;
    }

    private static void validCoordinate(Double lat, Double lng) {
        if (lat == null && lng == null) return;
        if (lat == null || lng == null) {
            throw new IllegalArgumentException("Latitude and longitude must be provided together");
        }
        if (!Double.isFinite(lat) || lat < -90 || lat > 90 || !Double.isFinite(lng) || lng < -180 || lng > 180) {
            throw new IllegalArgumentException("Latitude or longitude is outside its valid range");
        }
    }
}
