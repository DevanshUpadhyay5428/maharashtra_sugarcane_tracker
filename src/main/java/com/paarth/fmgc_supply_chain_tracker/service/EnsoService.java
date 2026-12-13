package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.EnsoSnapshot;
import com.paarth.fmgc_supply_chain_tracker.repository.EnsoSnapshotRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import java.net.http.HttpClient;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class EnsoService {
    public static final String RONI_URL = "https://www.cpc.ncep.noaa.gov/data/indices/RONI.ascii.txt";
    private static final String ADVISORY_URL = "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.txt";
    private static final Pattern ISSUE = Pattern.compile("(?im)^\\s*Issued\\s*:\\s*(.+?)\\s*$");
    private static final Pattern ISSUE_DATE = Pattern.compile("(?im)^\\s*(\\d{1,2}\\s+[A-Za-z]+\\s+\\d{4})\\s*$");
    private static final Pattern SYNOPSIS = Pattern.compile("(?is)Synopsis\\s*:\\s*(.+?)(?=\\n\\s*\\n|\\z)");
    private static final Duration CACHE_TTL = Duration.ofHours(6);
    private static final Duration FAILURE_RETRY_DELAY = Duration.ofMinutes(5);
    private final RestClient client;
    private final EnsoSnapshotRepository snapshots;
    private final ObjectMapper mapper;
    private EnsoResponse lastGood;
    private Instant retryAfter = Instant.EPOCH;
    public synchronized java.util.Map<String,Object> integrationStatus(){return java.util.Map.of("source","NOAA CPC","state",lastGood==null?"degraded":lastGood.stale()?"degraded":"ok","lastSuccess",lastGood==null||lastGood.lastUpdated()==null?"":lastGood.lastUpdated());}

    @Autowired
    public EnsoService(EnsoSnapshotRepository snapshots, ObjectMapper mapper) {
        this(snapshots, mapper, timeoutBuilder());
    }

    public EnsoService(EnsoSnapshotRepository snapshots, ObjectMapper mapper, RestClient.Builder builder) {
        this.client = builder.build();
        this.snapshots = snapshots;
        this.mapper = mapper;
        snapshots.findById(1L).ifPresent(saved -> {
            try {
                EnsoResponse response = mapper.readValue(saved.getPayload(), EnsoResponse.class);
                lastGood = withStale(response, true);
            } catch (RuntimeException ignored) {
                // A malformed cached snapshot is ignored; the next fetch can replace it.
            }
        });
    }

    public synchronized EnsoResponse snapshot() {
        return snapshot(false);
    }

    public synchronized EnsoResponse snapshot(boolean forceRefresh) {
        if ((forceRefresh || needsRefresh()) && !Instant.now().isBefore(retryAfter)) refresh();
        if (lastGood == null) return new EnsoResponse("RONI", null, List.of(), null, null, RONI_URL, null, true);
        return lastGood;
    }

    private boolean needsRefresh() {
        if (lastGood == null || lastGood.stale() || lastGood.lastUpdated() == null) return true;
        try {
            return Instant.parse(lastGood.lastUpdated()).plus(CACHE_TTL).isBefore(Instant.now());
        } catch (RuntimeException ignored) {
            return true;
        }
    }

    @Scheduled(cron = "0 10 0 * * *", zone = "Asia/Kolkata")
    public synchronized void refresh() {
        retryAfter = Instant.now().plus(FAILURE_RETRY_DELAY);
        try {
            String text = client.get().uri(RONI_URL).retrieve().body(String.class);
            List<Observation> history = parseRoni(text);
            Observation latest = history.getLast();
            Advisory advisory = fetchAdvisory().orElse(null);
            EnsoResponse response = new EnsoResponse("RONI", new Latest(latest.season(), latest.year(), latest.value(), latest.phase(), latest.strength()),
                    history, advisory == null ? null : advisory.synopsis(), advisory == null ? null : advisory.issued(),
                    RONI_URL, Instant.now().toString(), false);
            String payload = mapper.writeValueAsString(response);
            snapshots.save(new EnsoSnapshot(payload, response.lastUpdated()));
            lastGood = response;
            retryAfter = Instant.EPOCH;
        } catch (RuntimeException exception) {
            java.util.logging.Logger.getLogger(EnsoService.class.getName()).warning("NOAA CPC ENSO refresh failed; serving last good data when available");
            if (lastGood != null) lastGood = withStale(lastGood, true);
        }
    }

    public static List<Observation> parseRoni(String text) {
        if (text == null) throw new IllegalArgumentException("RONI response is empty");
        List<Observation> rows = new ArrayList<>();
        for (String line : text.lines().toList()) {
            String[] columns = line.trim().split("\\s+");
            if (columns.length != 3 || !columns[0].matches("(?:DJF|JFM|FMA|MAM|AMJ|MJJ|JJA|JAS|ASO|SON|OND|NDJ)")) continue;
            try {
                int year = Integer.parseInt(columns[1]);
                double value = Double.parseDouble(columns[2]);
                if (!Double.isFinite(value)) continue;
                rows.add(new Observation(year, columns[0], value, phase(value), strength(value)));
            } catch (NumberFormatException ignored) {
                // Ignore malformed rows while keeping valid observations.
            }
        }
        if (rows.isEmpty()) throw new IllegalArgumentException("RONI response contained no valid observations");
        return List.copyOf(rows);
    }

    private Optional<Advisory> fetchAdvisory() {
        try {
            String text = client.get().uri(ADVISORY_URL).retrieve().body(String.class);
            if (text == null) return Optional.empty();
            Matcher issue = ISSUE.matcher(text);
            Matcher synopsis = SYNOPSIS.matcher(text);
            String issued;
            if (issue.find()) issued = issue.group(1).trim();
            else {
                Matcher issueDate = ISSUE_DATE.matcher(text);
                if (!issueDate.find()) return Optional.empty();
                issued = issueDate.group(1).trim();
            }
            if (!synopsis.find()) return Optional.empty();
            String summary = synopsis.group(1).replaceAll("\\s+", " ").trim();
            return summary.isBlank() ? Optional.empty() : Optional.of(new Advisory(issued, summary));
        } catch (RuntimeException ignored) {
            return Optional.empty();
        }
    }

    private static String phase(double value) {
        return value >= 0.5 ? "El Niño" : value <= -0.5 ? "La Niña" : "Neutral";
    }

    private static String strength(double value) {
        double absolute = Math.abs(value);
        return absolute >= 2 ? "Very Strong" : absolute >= 1.5 ? "Strong" : absolute >= 1 ? "Moderate" : absolute >= 0.5 ? "Weak" : "Neutral";
    }

    private static EnsoResponse withStale(EnsoResponse value, boolean stale) {
        return new EnsoResponse(value.index(), value.latest(), value.history(), value.synopsis(), value.issued(), value.source(), value.lastUpdated(), stale);
    }

    private record Advisory(String issued, String synopsis) {}
    private static RestClient.Builder timeoutBuilder(){HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();JdkClientHttpRequestFactory factory=new JdkClientHttpRequestFactory(http);factory.setReadTimeout(Duration.ofSeconds(10));return RestClient.builder().requestFactory(factory);}
    public record Observation(int year, String season, double value, String phase, String strength) {}
    public record Latest(String season, int year, double value, String phase, String strength) {}
    public record EnsoResponse(String index, Latest latest, List<Observation> history, String synopsis,
                               String issued, String source, String lastUpdated, boolean stale) {}
}
