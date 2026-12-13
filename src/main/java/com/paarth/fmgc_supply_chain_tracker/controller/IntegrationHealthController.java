package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.service.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
@RestController public class IntegrationHealthController {
 private final WeatherService weather;private final RouteService routes;private final EnsoService enso;
 public IntegrationHealthController(WeatherService w,RouteService r,EnsoService e){weather=w;routes=r;enso=e;}
 @GetMapping("/api/health/integrations") public Map<String,Object> get(){return Map.of("weather",weather.integrationStatus(),"routes",routes.integrationStatus(),"enso",enso.integrationStatus());}
 @GetMapping("/api/integration-status") public ResponseEntity<Map<String,Object>> status(){Map<String,Object> detail=get();Map<String,Object> coarse=new java.util.LinkedHashMap<>();for(String key:detail.keySet()){Object value=detail.get(key);Object state=value instanceof Map<?,?> m?m.get("state"):"degraded";coarse.put(key,Map.of("state","ok".equals(state)?"up":"degraded"));}return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(coarse);}
 @GetMapping("/api/info") public Map<String,String> info(){return Map.of("status","ok","application","sugarcane-supplychain-tracker");}
}
