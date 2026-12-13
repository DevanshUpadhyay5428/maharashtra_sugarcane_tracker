package com.paarth.fmgc_supply_chain_tracker.controller;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import com.paarth.fmgc_supply_chain_tracker.service.EnsoService;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

import java.io.IOException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AnalyticsController {
    private final EnsoService enso;
    private final ObjectMapper mapper;

    public AnalyticsController(EnsoService enso, ObjectMapper mapper) {
        this.enso = enso;
        this.mapper = mapper;
    }

    @GetMapping(value = "/api/analytics/historical", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ObjectNode> historicalData(@RequestParam(defaultValue = "false") boolean refresh) throws IOException {
        Resource resource = new ClassPathResource("analytics/historical-data.json");
        ObjectNode data = (ObjectNode) mapper.readTree(resource.getInputStream());
        try {
            EnsoService.EnsoResponse live = enso.snapshot(refresh);
            // Keep the prototype ONI reference series intact; expose live NOAA RONI separately.
            data.set("ENSO_LIVE", mapper.valueToTree(live));
        } catch (IllegalStateException unavailable) {
            // Keep the packaged historical dataset as the offline fallback.
        }
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(data);
    }
}
