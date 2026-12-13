package com.paarth.fmgc_supply_chain_tracker.service;

import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClient.Builder;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import java.net.http.HttpClient;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class WeatherService {
    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final Duration CACHE_TTL = Duration.ofMinutes(30);
    private static final ZoneId MAHARASHTRA_ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DAY_LABEL = DateTimeFormatter.ofPattern("EEE (MMM d)", Locale.ENGLISH);
    private final RestClient client;
    private final String apiKey;
    private final boolean allowOpenMeteoFallback;
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();
    private volatile String lastUpdated;
    private volatile String activeSource;
    public Map<String,Object> integrationStatus(){
        String source = activeSource != null ? activeSource : (apiKey.isBlank() ? "unavailable" : "OpenWeather");
        return Map.of("source", source, "state", lastUpdated == null ? "degraded" : "ok", "lastSuccess", lastUpdated == null ? "" : lastUpdated);
    }

    @Autowired
    public WeatherService(@Value("${openweather.api-key:}") String apiKey) {
        this(timeoutBuilder(), apiKey, true);
    }

    public WeatherService(RestClient.Builder builder, String apiKey) {
        this(builder, apiKey, false);
    }

    private WeatherService(RestClient.Builder builder, String apiKey, boolean allowOpenMeteoFallback) {
        this.client = builder.build();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.allowOpenMeteoFallback = allowOpenMeteoFallback;
        if (this.apiKey.isBlank()) {
            log.warn("OpenWeather key not configured; weather is unavailable");
        }
    }

    public WeatherResponse getWeather(double lat, double lng) {
        return getWeather(lat, lng, false);
    }

    public WeatherResponse getWeather(double lat, double lng, boolean forceRefresh) {
        String key = String.format(Locale.ROOT, "%.3f,%.3f", lat, lng);
        CacheEntry cached = cache.get(key);

        if (apiKey.isBlank() && !allowOpenMeteoFallback) return unavailableWeather();

        if (!apiKey.isBlank()) {
            try {
                JsonNode current;
                JsonNode forecast;
                try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
                    CompletableFuture<JsonNode> currentRequest = CompletableFuture.supplyAsync(
                            () -> client.get().uri(uri -> uri.scheme("https").host("api.openweathermap.org")
                                            .path("/data/2.5/weather").queryParam("lat", lat).queryParam("lon", lng)
                                            .queryParam("units", "metric").queryParam("appid", apiKey).build())
                                    .retrieve().body(JsonNode.class), executor);
                    CompletableFuture<JsonNode> forecastRequest = CompletableFuture.supplyAsync(
                            () -> client.get().uri(uri -> uri.scheme("https").host("api.openweathermap.org")
                                            .path("/data/2.5/forecast").queryParam("lat", lat).queryParam("lon", lng)
                                            .queryParam("units", "metric").queryParam("appid", apiKey).build())
                                    .retrieve().body(JsonNode.class), executor);
                    current = currentRequest.join();
                    forecast = forecastRequest.join();
                }
                if (current == null || forecast == null) throw new IllegalStateException("Weather provider returned an empty response");
                WeatherResponse result = aggregate(current, forecast).withSource("OpenWeather", false, Instant.now().toString());
                storeLiveResult(key, result, "OpenWeather");
                return result;
            } catch (RuntimeException exception) {
                log.warn("OpenWeather request failed; checking live fallback weather");
            }
        }

        if (allowOpenMeteoFallback) {
            try {
                JsonNode openMeteo = client.get().uri(uri -> uri.scheme("https").host("api.open-meteo.com")
                                .path("/v1/forecast")
                                .queryParam("latitude", lat)
                                .queryParam("longitude", lng)
                                .queryParam("current", "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m")
                                .queryParam("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code")
                                .queryParam("forecast_days", "4")
                                .queryParam("timezone", "Asia/Kolkata")
                                .queryParam("wind_speed_unit", "kmh")
                                .build())
                        .retrieve().body(JsonNode.class);
                if (openMeteo == null) throw new IllegalStateException("Open-Meteo returned an empty response");
                WeatherResponse result = aggregateOpenMeteo(openMeteo);
                storeLiveResult(key, result, "Open-Meteo");
                return result;
            } catch (RuntimeException exception) {
                log.warn("Open-Meteo request failed; serving cached/fallback weather");
            }
        }

        return staleOrFallback(cached);
    }

    private static WeatherResponse unavailableWeather() {
        return new WeatherResponse(0, "Weather unavailable", 0, 0, 0, "Unavailable",
                "Weather unavailable: OPENWEATHER_API_KEY is not configured.", List.of(),
                "unavailable", true, Instant.now().toString(), false, 0);
    }

    private void storeLiveResult(String key, WeatherResponse result, String source) {
        cache.entrySet().removeIf(entry -> !entry.getValue().expiresAt().isAfter(Instant.now()));
        lastUpdated = result.lastUpdated();
        activeSource = source;
        cache.put(key, new CacheEntry(result, Instant.now().plus(CACHE_TTL)));
    }

    private WeatherResponse staleOrFallback(CacheEntry cached) {
        if (cached != null) return cached.value().withCacheState(true, true);
        List<ForecastEntry> forecast = List.of(new ForecastEntry("Today", "sun", 30, 20, 0, "Optimal Dry"));
        return new WeatherResponse(25,"Weather unavailable",0,0,0,"Optimal Dry","Live weather unavailable; use local field observations.",forecast,"OpenWeather",true,Instant.EPOCH.toString(),true,0);
    }

    static WeatherResponse aggregateOpenMeteo(JsonNode payload) {
        JsonNode current = payload.path("current");
        JsonNode daily = payload.path("daily");
        JsonNode times = daily.path("time");
        List<ForecastEntry> entries = new ArrayList<>();
        int maxProbability = 0;
        for (int i = 0; i < Math.min(4, times.size()); i++) {
            String iso = times.path(i).asString("");
            if (iso.isBlank()) continue;
            LocalDate date = LocalDate.parse(iso);
            double high = round(daily.path("temperature_2m_max").path(i).asDouble(30));
            double low = round(daily.path("temperature_2m_min").path(i).asDouble(20));
            double rainMm = round(daily.path("precipitation_sum").path(i).asDouble(0));
            int wmo = daily.path("weather_code").path(i).asInt(0);
            int pop = daily.path("precipitation_probability_max").path(i).asInt(0);
            maxProbability = Math.max(maxProbability, pop);
            entries.add(new ForecastEntry(date.format(DAY_LABEL), iconForWmo(wmo), high, low, rainMm, fieldState(rainMm)));
        }
        if (entries.isEmpty() || !current.has("temperature_2m")) {
            throw new IllegalStateException("Open-Meteo payload missing weather fields");
        }
        double nextDayRain = entries.getFirst().rainMm();
        int currentCode = current.path("weather_code").asInt(0);
        return new WeatherResponse(
                round(current.path("temperature_2m").asDouble()),
                conditionForWmo(currentCode),
                current.path("relative_humidity_2m").asInt(0),
                round(current.path("wind_speed_10m").asDouble(0)),
                maxProbability,
                fieldState(nextDayRain),
                advisory(nextDayRain),
                List.copyOf(entries),
                "Open-Meteo",
                false,
                Instant.now().toString(),
                false,
                nextDayRain
        );
    }

    private static String iconForWmo(int code) {
        if (code == 0) return "sun";
        if (code <= 3) return "sun-cloud";
        if (code >= 95 || code == 65 || code == 67 || code >= 80) return "rain-heavy";
        if (code >= 51) return "rain-light";
        return "sun-cloud";
    }

    private static String conditionForWmo(int code) {
        if (code == 0) return "Clear sky";
        if (code == 1) return "Mainly clear";
        if (code == 2) return "Partly cloudy";
        if (code == 3) return "Overcast";
        if (code >= 95) return "Thunderstorm";
        if (code >= 80) return "Rain showers";
        if (code >= 71) return "Snow";
        if (code >= 61) return "Rain";
        if (code >= 51) return "Drizzle";
        if (code >= 45) return "Fog";
        return "Cloudy";
    }

    static WeatherResponse aggregate(JsonNode current, JsonNode forecast) {
        JsonNode currentWeather = current.path("weather").path(0);
        TreeMap<LocalDate, DailyForecast> days = new TreeMap<>();
        int maxProbability = 0;
        double next24hRain = 0;
        long now = Instant.now().getEpochSecond();
        for (JsonNode slot : forecast.path("list")) {
            long timestamp = slot.path("dt").asLong();
            if (timestamp >= now && timestamp <= now + Duration.ofHours(24).toSeconds()) next24hRain += slot.path("rain").path("3h").asDouble(0);
            LocalDate date = Instant.ofEpochSecond(timestamp).atZone(MAHARASHTRA_ZONE).toLocalDate();
            DailyForecast daily = days.computeIfAbsent(date, ignored -> new DailyForecast());
            double temperature = slot.path("main").path("temp").asDouble();
            daily.highC = Math.max(daily.highC, slot.path("main").path("temp_max").asDouble(temperature));
            daily.lowC = Math.min(daily.lowC, slot.path("main").path("temp_min").asDouble(temperature));
            daily.rainMm += slot.path("rain").path("3h").asDouble(0);
            daily.icon = moreSevere(daily.icon, iconForCode(slot.path("weather").path(0).path("id").asInt(800)));
            maxProbability = Math.max(maxProbability, (int) Math.round(slot.path("pop").asDouble(0) * 100));
        }

        List<ForecastEntry> entries = days.entrySet().stream().limit(4).map(entry -> {
            DailyForecast day = entry.getValue();
            return new ForecastEntry(entry.getKey().format(DAY_LABEL), day.icon,
                    round(day.highC), round(day.lowC), round(day.rainMm), fieldState(day.rainMm));
        }).toList();
        if (entries.isEmpty()) throw new IllegalStateException("Forecast contained no daily entries");
        double nextDayRain = entries.getFirst().rainMm();
        String status = fieldState(nextDayRain);
        String advisory = advisory(nextDayRain);
        return new WeatherResponse(
                round(current.path("main").path("temp").asDouble()),
                currentWeather.path("description").asString("Conditions unavailable"),
                current.path("main").path("humidity").asInt(),
                round(current.path("wind").path("speed").asDouble() * 3.6),
                maxProbability, status, advisory, entries, "OpenWeather", false, Instant.now().toString(), false, round(next24hRain));
    }

    private static String fieldState(double rainMm) {
        if (rainMm == 0) return "Optimal Dry";
        if (rainMm < 5) return "Firming";
        if (rainMm <= 15) return "Damp Headlands";
        return "Heavy Rain — Avoid Trucks";
    }

    private static String advisory(double rainMm) {
        if (rainMm == 0) return "No rain expected today; fields should remain trafficable for harvest and loading.";
        if (rainMm < 5) return "Light rain expected; allow fields to firm before dispatching heavy trucks.";
        if (rainMm <= 15) return "Wet headlands are possible; use caution with loaded vehicles near field edges.";
        return "Heavy rain expected; avoid sending trucks into fields and stage dispatch on firm roads.";
    }

    private static String iconForCode(int code) {
        if (code < 300) return "rain-heavy";
        if (code < 600) return code >= 502 ? "rain-heavy" : "rain-light";
        if (code < 700) return "rain-light";
        if (code == 800) return "sun";
        return "sun-cloud";
    }

    private static String moreSevere(String current, String candidate) {
        return severity(candidate) > severity(current) ? candidate : current;
    }

    private static int severity(String icon) {
        return switch (icon) { case "rain-heavy" -> 3; case "rain-light" -> 2; case "sun-cloud" -> 1; default -> 0; };
    }

    private static double round(double value) { return Math.round(value * 10) / 10.0; }

    private static Builder timeoutBuilder() {
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(5)).build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(10));
        return RestClient.builder().requestFactory(factory);
    }

    private record CacheEntry(WeatherResponse value, Instant expiresAt) {}
    private static final class DailyForecast {
        private double highC = Double.NEGATIVE_INFINITY;
        private double lowC = Double.POSITIVE_INFINITY;
        private double rainMm;
        private String icon = "sun";
    }

    public RouteSlotWeather getWeatherForDateWindow(double lat, double lng, String isoDate, String window) {
        LocalDate targetDate;
        try {
            targetDate = (isoDate == null || isoDate.isBlank()) ? LocalDate.now(MAHARASHTRA_ZONE) : LocalDate.parse(isoDate.trim());
        } catch (RuntimeException ex) {
            targetDate = LocalDate.now(MAHARASHTRA_ZONE);
        }
        LocalTime targetTime = parseWindowStart(window);
        long targetEpoch = LocalDateTime.of(targetDate, targetTime).atZone(MAHARASHTRA_ZONE).toEpochSecond();
        long nowEpoch = Instant.now().getEpochSecond();

        if (!apiKey.isBlank()) {
            try {
                JsonNode forecast = client.get().uri(uri -> uri.scheme("https").host("api.openweathermap.org")
                                .path("/data/2.5/forecast").queryParam("lat", lat).queryParam("lon", lng)
                                .queryParam("units", "metric").queryParam("appid", apiKey).build())
                        .retrieve().body(JsonNode.class);
                if (forecast != null && forecast.path("list").isArray() && !forecast.path("list").isEmpty()) {
                    JsonNode best = null;
                    long bestDiff = Long.MAX_VALUE;
                    for (JsonNode slot : forecast.path("list")) {
                        long dt = slot.path("dt").asLong(0);
                        long diff = Math.abs(dt - targetEpoch);
                        if (diff < bestDiff) {
                            bestDiff = diff;
                            best = slot;
                        }
                    }
                    if (best != null && bestDiff <= Duration.ofHours(12).toSeconds()) {
                        double tempC = round(best.path("main").path("temp").asDouble(28));
                        double rainMm = round(best.path("rain").path("3h").asDouble(0));
                        double windKmh = round(best.path("wind").path("speed").asDouble(0) * 3.6);
                        int code = best.path("weather").path(0).path("id").asInt(800);
                        String desc = best.path("weather").path(0).path("description").asString("Clear");
                        int visibility = best.path("visibility").asInt(10000);
                        return new RouteSlotWeather(tempC, rainMm, windKmh, code, desc, visibility, "OpenWeather", true);
                    }
                }
            } catch (RuntimeException ignored) {
                log.warn("OpenWeather slot lookup failed; checking Open-Meteo fallback");
            }
        }

        if (allowOpenMeteoFallback && targetEpoch >= nowEpoch - Duration.ofDays(1).toSeconds()
                && targetEpoch <= nowEpoch + Duration.ofDays(15).toSeconds()) {
            try {
                JsonNode om = client.get().uri(uri -> uri.scheme("https").host("api.open-meteo.com")
                                .path("/v1/forecast")
                                .queryParam("latitude", lat)
                                .queryParam("longitude", lng)
                                .queryParam("hourly", "temperature_2m,precipitation,weather_code,wind_speed_10m,visibility")
                                .queryParam("forecast_days", "16")
                                .queryParam("timezone", "Asia/Kolkata")
                                .queryParam("wind_speed_unit", "kmh")
                                .build())
                        .retrieve().body(JsonNode.class);
                JsonNode times = om != null ? om.path("hourly").path("time") : null;
                if (times != null && times.isArray() && !times.isEmpty()) {
                    String targetPrefix = targetDate + "T" + String.format(Locale.ROOT, "%02d:00", targetTime.getHour());
                    int idx = -1;
                    for (int i = 0; i < times.size(); i++) {
                        if (targetPrefix.equals(times.path(i).asString(""))) { idx = i; break; }
                    }
                    if (idx >= 0) {
                        JsonNode h = om.path("hourly");
                        int wmo = h.path("weather_code").path(idx).asInt(0);
                        return new RouteSlotWeather(
                                round(h.path("temperature_2m").path(idx).asDouble(28)),
                                round(h.path("precipitation").path(idx).asDouble(0)),
                                round(h.path("wind_speed_10m").path(idx).asDouble(0)),
                                wmoToOwmCode(wmo),
                                conditionForWmo(wmo),
                                h.path("visibility").path(idx).asInt(10000),
                                "Open-Meteo",
                                true);
                    }
                }
            } catch (RuntimeException ignored) {
                log.warn("Open-Meteo slot lookup failed");
            }
        }

        return new RouteSlotWeather(0, 0, 0, 800, "Forecast unavailable for selected date", 10000, "unavailable", false);
    }

    private static LocalTime parseWindowStart(String window) {
        if (window != null) {
            var m = java.util.regex.Pattern.compile("(\\d{1,2}):(\\d{2})\\s*(AM|PM)?", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(window);
            if (m.find()) {
                int hour = Integer.parseInt(m.group(1));
                int min = Integer.parseInt(m.group(2));
                String ampm = m.group(3);
                if (ampm != null) {
                    if ("PM".equalsIgnoreCase(ampm) && hour < 12) hour += 12;
                    if ("AM".equalsIgnoreCase(ampm) && hour == 12) hour = 0;
                }
                if (hour >= 0 && hour <= 23 && min >= 0 && min <= 59) return LocalTime.of(hour, min);
            }
        }
        return LocalTime.of(10, 0);
    }

    private static int wmoToOwmCode(int wmo) {
        if (wmo == 0 || wmo == 1) return 800;
        if (wmo == 2 || wmo == 3) return 803;
        if (wmo == 45 || wmo == 48) return 741;
        if (wmo >= 95) return 200;
        if (wmo == 65 || wmo == 67 || wmo >= 80) return 502;
        if (wmo >= 51) return 500;
        return 802;
    }

    public record RouteSlotWeather(double tempC, double rainMm, double windKmh, int weatherCode,
                                   String condition, int visibilityMeters, String source, boolean inForecastRange) {}

    public record ForecastEntry(String day, String icon, double highC, double lowC, double rainMm, String fieldState) {}
    public record WeatherResponse(double currentTempC, String condition, int humidityPct, double windKmh,
                                  int rainProbPct, String soilStatus, String advisory,
                                  List<ForecastEntry> forecast, String source, boolean stale, String lastUpdated, boolean cached, double next24hRainMm) {
        private WeatherResponse withSource(String value, boolean fromCache, String updated) {
            return new WeatherResponse(currentTempC, condition, humidityPct, windKmh, rainProbPct,
                    soilStatus, advisory, forecast, value, fromCache, updated, fromCache, next24hRainMm);
        }

        private WeatherResponse withCacheState(boolean isStale, boolean isCached) {
            return new WeatherResponse(currentTempC, condition, humidityPct, windKmh, rainProbPct,
                    soilStatus, advisory, forecast, source, isStale, lastUpdated, isCached, next24hRainMm);
        }
    }
}
