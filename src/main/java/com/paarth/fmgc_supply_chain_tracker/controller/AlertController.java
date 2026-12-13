package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.service.AlertService;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController public class AlertController {
 private final AlertService alerts;public AlertController(AlertService a){alerts=a;}
 @GetMapping("/api/alerts") public List<Map<String,Object>> get(Authentication a){String role=a.getAuthorities().stream().map(x->x.getAuthority()).filter(x->x.startsWith("ROLE_")).findFirst().orElse("").substring(5);return alerts.forUser(role,DomainEventService.email(a));}
 @PostMapping("/api/alerts/evaluate") public List<Map<String,Object>> refresh(Authentication a){alerts.evaluate();return get(a);}
}
