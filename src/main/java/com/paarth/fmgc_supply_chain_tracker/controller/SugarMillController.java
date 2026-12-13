package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.SugarMillService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class SugarMillController {
    private final SugarMillService mills; private final AppUserRepository users;
    public SugarMillController(SugarMillService mills,AppUserRepository users){this.mills=mills;this.users=users;}
    @GetMapping("/api/mills") public List<?> list(){return mills.all();}
    @PostMapping("/api/me/mill") public java.util.Map<String,String> link(@Valid @RequestBody MillLink body,Authentication auth){
        AppUser user=users.findByEmailIgnoreCase(DomainEventService.email(auth)).orElseThrow();
        var mill=mills.require(body.millId()); user.setMillId(mill.getId()); users.save(user);
        return java.util.Map.of("millId",mill.getId(),"millName",mill.getName());
    }
    public record MillLink(@NotBlank String millId){}
}
