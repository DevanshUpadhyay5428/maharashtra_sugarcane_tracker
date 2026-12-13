package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.RouteService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class RouteController {
    private final RouteService routes;

    public RouteController(RouteService routes) { this.routes = routes; }

    @GetMapping("/api/route")
    public ResponseEntity<RouteService.RouteResponse> getRoute(@RequestParam double fromLat, @RequestParam double fromLng,
                                                               @RequestParam double toLat, @RequestParam double toLng,
                                                               @RequestParam(defaultValue = "false") boolean refresh) {
        if (!validLatitude(fromLat) || !validLatitude(toLat) || !validLongitude(fromLng) || !validLongitude(toLng))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Latitude or longitude is outside its valid range");
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(routes.getRoute(fromLat, fromLng, toLat, toLng, refresh));
    }

    private static boolean validLatitude(double value) { return Double.isFinite(value) && value >= -90 && value <= 90; }
    private static boolean validLongitude(double value) { return Double.isFinite(value) && value >= -180 && value <= 180; }
}
