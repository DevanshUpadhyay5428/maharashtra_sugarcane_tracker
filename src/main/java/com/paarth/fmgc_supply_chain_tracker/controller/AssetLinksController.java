package com.paarth.fmgc_supply_chain_tracker.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class AssetLinksController {

    private final String packageName;
    private final List<String> sha256Fingerprints;

    public AssetLinksController(
            @Value("${app.twa.package-name:com.mahacane.tracker}") String packageName,
            @Value("${app.twa.sha256-fingerprints:}") String fingerprints) {
        this.packageName = packageName == null ? "com.mahacane.tracker" : packageName.trim();
        this.sha256Fingerprints = fingerprints == null || fingerprints.isBlank()
                ? List.of()
                : Arrays.stream(fingerprints.split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
    }

    @GetMapping(value = "/.well-known/assetlinks.json", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Map<String, Object>>> assetLinks() {
        if (packageName.isBlank() || sha256Fingerprints.isEmpty()) {
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .body(List.of());
        }

        Map<String, Object> target = new LinkedHashMap<>();
        target.put("namespace", "android_app");
        target.put("package_name", packageName);
        target.put("sha256_cert_fingerprints", sha256Fingerprints);

        Map<String, Object> statement = new LinkedHashMap<>();
        statement.put("relation", List.of("delegate_permission/common.handle_all_urls"));
        statement.put("target", target);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noCache())
                .body(List.of(statement));
    }
}
