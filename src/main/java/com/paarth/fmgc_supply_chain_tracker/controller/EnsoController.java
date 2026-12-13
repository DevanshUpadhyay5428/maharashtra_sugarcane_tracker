package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.EnsoService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EnsoController {
    private final EnsoService enso;

    public EnsoController(EnsoService enso) { this.enso = enso; }

    @GetMapping("/api/enso")
    public ResponseEntity<EnsoService.EnsoResponse> snapshot(@RequestParam(defaultValue = "false") boolean refresh) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(enso.snapshot(refresh));
    }
}
