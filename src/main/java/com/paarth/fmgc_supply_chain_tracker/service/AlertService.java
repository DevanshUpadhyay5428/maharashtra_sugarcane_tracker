package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import com.paarth.fmgc_supply_chain_tracker.entity.MillShipmentBid;
import com.paarth.fmgc_supply_chain_tracker.entity.MillShipmentTrip;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.BidRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.MillShipmentBidRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.MillShipmentTripRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AlertService {
    private static final List<String> ACTIVE_STATUSES = List.of("open", "awarded", "harvested", "in_transit");
    private static final Set<String> CURRENT_STATUSES = Set.of("awarded", "harvested", "in_transit");

    private final TripRepository trips;
    private final BidRepository bids;
    private final MillShipmentTripRepository millTrips;
    private final MillShipmentBidRepository millBids;
    private final AppUserRepository users;
    private final WeatherService weather;
    private final RouteService routes;
    private final double warn;
    private final double severe;
    private final double wind;

    @Autowired
    public AlertService(
            TripRepository trips,
            BidRepository bids,
            MillShipmentTripRepository millTrips,
            MillShipmentBidRepository millBids,
            AppUserRepository users,
            WeatherService weather,
            RouteService routes,
            @Value("${alerts.rain-warn-mm:10}") double warn,
            @Value("${alerts.rain-severe-mm:25}") double severe,
            @Value("${alerts.wind-warn-kmh:45}") double wind) {
        this.trips = trips;
        this.bids = bids;
        this.millTrips = millTrips;
        this.millBids = millBids;
        this.users = users;
        this.weather = weather;
        this.routes = routes;
        this.warn = warn;
        this.severe = severe;
        this.wind = wind;
    }

    @Scheduled(fixedDelay = 1800000, initialDelay = 10000)
    public void evaluate() {
        // Weather is evaluated dynamically per user's current and upcoming trips in forUser().
    }

    public List<Map<String, Object>> forUser(String role, String email) {
        List<Map<String, Object>> result = new ArrayList<>();
        String userMillId = "MILL".equals(role)
                ? users.findByEmailIgnoreCase(email).map(AppUser::getMillId).orElse(null)
                : null;

        for (Trip trip : trips.findByStatusInOrderByCreatedAtDesc(ACTIVE_STATUSES)) {
            boolean visible = switch (role) {
                case "FARMER" -> email.equalsIgnoreCase(trip.getFarmerEmail());
                case "LOGISTICS" -> "open".equalsIgnoreCase(trip.getStatus())
                        ? bids.existsByTrip_TripIdAndTransporterEmail(trip.getTripId(), email) || true
                        : bids.existsByTrip_TripIdAndTransporterEmailAndStatus(trip.getTripId(), email, "accepted");
                case "MILL" -> CURRENT_STATUSES.contains(trip.getStatus().toLowerCase(Locale.ROOT))
                        && userMillId != null && userMillId.equals(trip.getTargetMillId());
                default -> false;
            };
            if (!visible) continue;
            result.add(buildFarmerTripAlert(trip, role));
        }

        for (MillShipmentTrip mt : millTrips.findByStatusInOrderByCreatedAtDesc(ACTIVE_STATUSES)) {
            boolean visible = switch (role) {
                case "MILL" -> email.equalsIgnoreCase(mt.getMillEmail())
                        || (userMillId != null && userMillId.equals(mt.getMillId()));
                case "LOGISTICS" -> "open".equalsIgnoreCase(mt.getStatus())
                        || millBids.existsByMillShipmentTrip_ShipmentTripIdAndTransporterEmailAndStatus(
                                mt.getShipmentTripId(), email, "accepted");
                default -> false;
            };
            if (!visible) continue;
            result.add(buildMillTripAlert(mt, role));
        }

        return result;
    }

    private Map<String, Object> buildFarmerTripAlert(Trip trip, String role) {
        String bucket = CURRENT_STATUSES.contains(trip.getStatus().toLowerCase(Locale.ROOT)) ? "CURRENT" : "UPCOMING";
        List<Map<String, Object>> hazards = evaluateRouteWeather(
                trip.getPlotLat(), trip.getPlotLng(),
                trip.getMillLat(), trip.getMillLng(),
                trip.getHarvestDate(), trip.getHarvestWindow());

        Map<String, Object> card = new LinkedHashMap<>();
        card.put("tripId", trip.getTripId());
        card.put("channel", "FARMER_TO_MILL");
        card.put("bucket", bucket);
        card.put("status", trip.getStatus());
        card.put("routeLabel", safe(trip.getPlotAddress()) + " → " + safe(trip.getTargetMillName()));
        card.put("scheduledDate", trip.getHarvestDate());
        card.put("scheduledWindow", trip.getHarvestWindow());
        card.put("quantityMt", trip.getQuantityMt());
        card.put("cargoLabel", safe(trip.getCaneVariety()));
        card.put("riskLevel", highestRisk(hazards));
        card.put("hazards", hazards);
        card.put("canReschedule", "FARMER".equals(role) && Set.of("open", "awarded").contains(trip.getStatus()));
        card.put("canRequestReschedule", "LOGISTICS".equals(role) && Set.of("open", "awarded").contains(trip.getStatus()));
        card.put("rescheduleRequested", trip.isRescheduleRequested());
        card.put("rescheduleNote", trip.getRescheduleNote());
        return card;
    }

    private Map<String, Object> buildMillTripAlert(MillShipmentTrip mt, String role) {
        String bucket = CURRENT_STATUSES.contains(mt.getStatus().toLowerCase(Locale.ROOT)) ? "CURRENT" : "UPCOMING";
        List<Map<String, Object>> hazards = evaluateRouteWeather(
                mt.getOriginLat(), mt.getOriginLng(),
                mt.getDestLat(), mt.getDestLng(),
                mt.getPickupDate(), mt.getPickupWindow());

        Map<String, Object> card = new LinkedHashMap<>();
        card.put("tripId", mt.getShipmentTripId());
        card.put("channel", "MILL_OUTBOUND");
        card.put("bucket", bucket);
        card.put("status", mt.getStatus());
        card.put("routeLabel", safe(mt.getOriginAddress()) + " → " + safe(mt.getDestinationAddress()));
        card.put("scheduledDate", mt.getPickupDate());
        card.put("scheduledWindow", mt.getPickupWindow());
        card.put("quantityMt", mt.getQuantityMt());
        card.put("cargoLabel", safe(mt.getCargoType()) + " (" + safe(mt.getDestinationCategory()) + ")");
        card.put("riskLevel", highestRisk(hazards));
        card.put("hazards", hazards);
        card.put("canReschedule", "MILL".equals(role) && Set.of("open", "awarded").contains(mt.getStatus()));
        card.put("canRequestReschedule", "LOGISTICS".equals(role) && Set.of("open", "awarded").contains(mt.getStatus()));
        card.put("rescheduleRequested", mt.isRescheduleRequested());
        card.put("rescheduleNote", mt.getRescheduleNote());
        return card;
    }

    private List<Map<String, Object>> evaluateRouteWeather(
            Double fromLat, Double fromLng, Double toLat, Double toLng, String isoDate, String window) {
        if (fromLat == null || fromLng == null) {
            return List.of();
        }
        List<double[]> waypoints = new ArrayList<>();
        waypoints.add(new double[]{fromLat, fromLng});
        if (toLat != null && toLng != null) {
            waypoints.add(new double[]{toLat, toLng});
            try {
                var route = routes.getRoute(fromLat, fromLng, toLat, toLng);
                var coords = route.geometry().coordinates();
                if (coords.size() > 2) {
                    var mid = coords.get(coords.size() / 2);
                    waypoints.add(new double[]{mid.get(1), mid.get(0)});
                }
            } catch (RuntimeException ignored) {
                // Use endpoints if route geometry is unavailable
            }
        }

        Map<String, Map<String, Object>> detected = new LinkedHashMap<>();
        for (double[] wp : waypoints) {
            WeatherService.RouteSlotWeather wx = weather.getWeatherForDateWindow(wp[0], wp[1], isoDate, window);
            if (!wx.inForecastRange()) continue;

            if (wx.rainMm() >= severe || wx.weatherCode() >= 502 && wx.weatherCode() < 600 || wx.weatherCode() < 300) {
                detected.putIfAbsent("SLIPPERY_ROADS", hazard(
                        "SLIPPERY_ROADS", "SEVERE", "Slippery roads (Heavy rainfall)",
                        String.format(Locale.ROOT, "Heavy rain (%.1f mm) expected along route; slippery roads & reduced braking.", wx.rainMm())));
            } else if (wx.rainMm() >= warn) {
                detected.putIfAbsent("WET_ROADS", hazard(
                        "WET_ROADS", "WARNING", "Wet road caution",
                        String.format(Locale.ROOT, "Moderate rain (%.1f mm) expected along route.", wx.rainMm())));
            }

            if ((wx.weatherCode() >= 701 && wx.weatherCode() <= 741) || wx.visibilityMeters() < 1000) {
                detected.putIfAbsent("LOW_VISIBILITY", hazard(
                        "LOW_VISIBILITY", "WARNING", "Low visibility (Fog)",
                        String.format(Locale.ROOT, "Fog / mist expected along route (%d m visibility); use fog lights and reduce speed.", wx.visibilityMeters())));
            }

            if (wx.weatherCode() == 800 && wx.tempC() > 35.0) {
                detected.putIfAbsent("HEATWAVE", hazard(
                        "HEATWAVE", "WARNING", "Heatwave alert (>35°C, Clear sky)",
                        String.format(Locale.ROOT, "Clear sky with %.1f °C expected; schedule cooler hours to protect cane & driver.", wx.tempC())));
            }

            if (wx.windKmh() >= wind) {
                detected.putIfAbsent("HIGH_WIND", hazard(
                        "HIGH_WIND", "WARNING", "High crosswind alert",
                        String.format(Locale.ROOT, "Wind speeds up to %.0f km/h expected along route.", wx.windKmh())));
            }
        }
        return List.copyOf(detected.values());
    }

    private static Map<String, Object> hazard(String code, String severity, String title, String message) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("code", code);
        m.put("severity", severity);
        m.put("title", title);
        m.put("message", message);
        return m;
    }

    private static String highestRisk(List<Map<String, Object>> hazards) {
        if (hazards.isEmpty()) return "LOW";
        for (var h : hazards) {
            if ("SEVERE".equals(h.get("severity"))) return "SEVERE";
        }
        return "WARNING";
    }

    private static String safe(String v) {
        return v == null ? "" : v;
    }

    // Retained static helpers used by existing unit tests
    public static String delayedSeverity(double hours, double freshHours, double graceHours) {
        return hours <= freshHours ? null : hours <= graceHours ? "WARNING" : "CRITICAL";
    }

    public static String alertSeverity(double rain, double windKmh, double warn, double severe, double windLimit) {
        return rain >= severe ? "SEVERE" : rain >= warn || windKmh >= windLimit ? "WARNING" : null;
    }
}
