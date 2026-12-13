package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.service.DemoDataService;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.context.annotation.Profile;
import java.util.Map;
@Profile("demo")
@RestController public class DemoController {
 private final DemoDataService data; private final String demoMillEmail;
 public DemoController(DemoDataService data,@Value("${app.demo.mill-email:demo-mill@invalid.local}") String demoMillEmail){this.data=data;this.demoMillEmail=demoMillEmail;}
 @PostMapping("/api/demo/reset") public Map<String,String> reset(Authentication a){if(!demoMillEmail.equalsIgnoreCase(DomainEventService.email(a)))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the demo mill account can reset demo data");data.reset();return Map.of("status","Demo data restored");}
}
