package com.paarth.fmgc_supply_chain_tracker.service;

import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import java.net.http.HttpClient;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class RouteService {
    private static final Logger log = LoggerFactory.getLogger(RouteService.class);
    private final RestClient client;
    private final String apiKey;
    private final boolean allowOsrmFallback;
    private volatile RouteResponse latest;
    public Map<String,Object> integrationStatus(){
        RouteResponse r = latest;
        if (r == null) return Map.of("source", apiKey.isBlank() ? "unavailable" : "OpenRouteService", "state", "degraded", "lastSuccess", "");
        boolean live = "ors".equals(r.source()) || "osrm".equals(r.source());
        String src = "ors".equals(r.source()) ? "OpenRouteService" : "osrm".equals(r.source()) ? "OSRM" : "unavailable".equals(r.source()) ? "unavailable" : "Haversine";
        return Map.of("source", src, "state", live ? "ok" : "degraded", "lastSuccess", live ? r.lastUpdated() : "");
    }

    @Autowired
    public RouteService(@Value("${openrouteservice.api-key:}") String apiKey) {
        this(timeoutBuilder(), apiKey, true);
    }

    private static RestClient.Builder timeoutBuilder(){HttpClient http=HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(5)).build();JdkClientHttpRequestFactory factory=new JdkClientHttpRequestFactory(http);factory.setReadTimeout(Duration.ofSeconds(10));return RestClient.builder().requestFactory(factory);}

    public RouteService(RestClient.Builder builder, String apiKey) {
        this(builder, apiKey, false);
    }

    private RouteService(RestClient.Builder builder, String apiKey, boolean allowOsrmFallback) {
        this.client = builder.build();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.allowOsrmFallback = allowOsrmFallback;
        if (this.apiKey.isBlank()) {
            log.warn("OpenRouteService key not configured; routing is unavailable");
        }
    }

    public RouteResponse getRoute(double fromLat, double fromLng, double toLat, double toLng) {
        return getRoute(fromLat, fromLng, toLat, toLng, false);
    }

    public RouteResponse getRoute(double fromLat, double fromLng, double toLat, double toLng, boolean forceRefresh) {
        if (apiKey.isBlank() && !allowOsrmFallback) {
            latest = unavailableRoute();
            return latest;
        }

        RouteResponse result = null;
        if (!apiKey.isBlank()) {
            try {
                JsonNode response = client.post()
                        .uri("https://api.openrouteservice.org/v2/directions/driving-hgv/geojson")
                        .header("Authorization", apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(Map.of("coordinates", List.of(List.of(fromLng, fromLat), List.of(toLng, toLat))))
                        .retrieve().body(JsonNode.class);
                if (response == null) throw new IllegalStateException("Routing provider returned an empty response");
                JsonNode feature = response.path("features").path(0);
                JsonNode geometry = feature.path("geometry");
                JsonNode coordinates = geometry.path("coordinates");
                JsonNode summary = feature.path("properties").path("summary");
                if (!"LineString".equals(geometry.path("type").asString()) || !coordinates.isArray()
                        || summary.path("distance").asDouble(0) <= 0) throw new IllegalStateException("Invalid routing response");
                result = new RouteResponse(summary.path("distance").asDouble() / 1000,
                        summary.path("duration").asDouble() / 60,
                        new GeoJsonLineString("LineString", coordinates(coordinates)), "ors", false, false, Instant.now().toString());
            } catch (RuntimeException exception) {
                log.warn("OpenRouteService request failed; checking live fallback route");
            }
        }

        if (result == null && allowOsrmFallback) {
            try {
                String path = String.format(Locale.ROOT, "%s,%s;%s,%s", fromLng, fromLat, toLng, toLat);
                JsonNode response = client.get()
                        .uri("https://router.project-osrm.org/route/v1/driving/" + path + "?overview=full&geometries=geojson")
                        .header("User-Agent", "MahaCaneTracker/1.0")
                        .retrieve().body(JsonNode.class);
                JsonNode route = response != null ? response.path("routes").path(0) : null;
                double distanceKm = route != null ? route.path("distance").asDouble(0) / 1000.0 : 0;
                double durationMin = route != null ? route.path("duration").asDouble(0) / 60.0 : 0;
                JsonNode coordinates = route != null ? route.path("geometry").path("coordinates") : null;
                if (distanceKm > 0 && coordinates != null && coordinates.isArray() && coordinates.size() > 1) {
                    result = new RouteResponse(Math.round(distanceKm * 10) / 10.0,
                            Math.round(durationMin),
                            new GeoJsonLineString("LineString", coordinates(coordinates)), "osrm", false, false, Instant.now().toString());
                }
            } catch (RuntimeException exception) {
                log.warn("OSRM request failed; using the Haversine route estimate");
            }
        }

        if (result == null) {
            result = estimate(fromLat, fromLng, toLat, toLng);
        }

        latest = result;
        return result;
    }

    private static RouteResponse unavailableRoute() {
        return new RouteResponse(0, 0, new GeoJsonLineString("LineString", List.of()),
                "unavailable", false, true, Instant.now().toString());
    }

    static RouteResponse estimate(double fromLat, double fromLng, double toLat, double toLng) {
        double lat1 = Math.toRadians(fromLat);
        double lat2 = Math.toRadians(toLat);
        double dLat = lat2 - lat1;
        double dLng = Math.toRadians(toLng - fromLng);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double straightKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distanceKm = Math.max(6.5, Math.round(straightKm * 1.29 * 10) / 10.0);
        double durationMin = Math.round(distanceKm / 28 * 60 + 18);
        return new RouteResponse(distanceKm, durationMin,
                new GeoJsonLineString("LineString", List.of(List.of(fromLng, fromLat), List.of(toLng, toLat))),
                "estimate", false, true, Instant.now().toString());
    }

    private static List<List<Double>> coordinates(JsonNode values) {
        return java.util.stream.StreamSupport.stream(values.spliterator(), false)
                .map(point -> List.of(point.path(0).asDouble(), point.path(1).asDouble())).toList();
    }

    public record GeoJsonLineString(String type, List<List<Double>> coordinates) {}
    public record RouteResponse(double distanceKm, double durationMin, GeoJsonLineString geometry,
                                String source, boolean cached, boolean stale, String lastUpdated) {}
}
