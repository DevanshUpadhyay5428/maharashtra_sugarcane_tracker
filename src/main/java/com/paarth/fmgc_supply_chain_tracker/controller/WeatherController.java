package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.WeatherService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class WeatherController {
    private final WeatherService weather;

    public WeatherController(WeatherService weather) { this.weather = weather; }

    @GetMapping("/api/weather")
    public ResponseEntity<WeatherService.WeatherResponse> getWeather(@RequestParam double lat, @RequestParam double lng,
                                                                     @RequestParam(defaultValue = "false") boolean refresh) {
        if (!Double.isFinite(lat) || lat < -90 || lat > 90 || !Double.isFinite(lng) || lng < -180 || lng > 180)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Latitude or longitude is outside its valid range");
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(weather.getWeather(lat, lng, refresh));
    }
}
