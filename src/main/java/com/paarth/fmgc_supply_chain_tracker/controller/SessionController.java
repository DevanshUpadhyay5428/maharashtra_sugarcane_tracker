package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import java.util.Map;
@RestController public class SessionController {
 private final AppUserRepository users;private final DomainEventService events;
 private final boolean demoMode;
 public SessionController(AppUserRepository users,DomainEventService events,Environment environment){this.users=users;this.events=events;this.demoMode=environment.acceptsProfiles(Profiles.of("demo"));}
 @GetMapping("/api/me") public Map<String,Object> me(Authentication a){String email=DomainEventService.email(a);AppUser u=users.findByEmailIgnoreCase(email).orElse(null);Map<String,Object> result=new java.util.LinkedHashMap<>();result.put("email",email);result.put("name",u==null?email:u.getDisplayName());result.put("role",a.getAuthorities().stream().map(x->x.getAuthority()).filter(x->x.startsWith("ROLE_")).findFirst().orElse("ROLE_FARMER").substring(5));result.put("demoMode",demoMode);if(u!=null){result.put("farmerId",u.getFarmerId());result.put("plotAddress",u.getPlotAddress());result.put("vehicleNumber",u.getVehicleNumber());result.put("contractorName",u.getContractorName());result.put("millName",u.getMillName());result.put("millLicense",u.getMillLicense());result.put("millId",u.getMillId());}return result;}
 @GetMapping("/api/events") public SseEmitter events(Authentication a){return events.subscribe(a);}
}
