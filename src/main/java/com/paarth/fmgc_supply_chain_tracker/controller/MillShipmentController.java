package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.MillShipmentWorkflowService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mill-shipments")
public class MillShipmentController {
    private final MillShipmentWorkflowService service;

    public MillShipmentController(MillShipmentWorkflowService service) {
        this.service = service;
    }

    @GetMapping
    public List<Map<String, Object>> list(Authentication a) {
        return service.list(role(a), DomainEventService.email(a));
    }

    @PostMapping
    public Map<String, Object> create(@Valid @RequestBody MillShipmentCreateRequest body, Authentication a) {
        return service.create(body, DomainEventService.email(a));
    }

    @GetMapping("/{id}")
    public Map<String, Object> one(@PathVariable String id, Authentication a) {
        return service.one(id, role(a), DomainEventService.email(a));
    }

    @PostMapping("/{id}/bids")
    public Map<String, Object> bid(@PathVariable String id, @Valid @RequestBody BidCreateRequest body, Authentication a) {
        return service.bid(id, body, DomainEventService.email(a));
    }

    @GetMapping("/{id}/bids")
    public List<Map<String, Object>> bids(@PathVariable String id, Authentication a) {
        return service.bidsFor(id, role(a), DomainEventService.email(a));
    }

    @GetMapping("/{id}/history")
    public List<Map<String, Object>> history(@PathVariable String id, Authentication a) {
        return service.history(id, role(a), DomainEventService.email(a));
    }

    @PostMapping("/{id}/award")
    public Map<String, Object> award(@PathVariable String id, @Valid @RequestBody AwardRequest body, Authentication a) {
        return service.award(id, body.bidId(), DomainEventService.email(a));
    }

    @PatchMapping("/{id}/status")
    public Map<String, Object> status(@PathVariable String id, @Valid @RequestBody StatusRequest body, Authentication a) {
        return service.status(id, body.status(), DomainEventService.email(a));
    }

    @PostMapping("/{id}/deliver")
    public Map<String, Object> deliver(@PathVariable String id, Authentication a) {
        return service.deliver(id, DomainEventService.email(a));
    }

    @PostMapping("/{id}/cancel")
    public Map<String, String> cancel(@PathVariable String id, Authentication a) {
        service.cancel(id, DomainEventService.email(a));
        return Map.of("status", "cancelled");
    }

    @PatchMapping("/{id}/schedule")
    public Map<String, Object> reschedule(@PathVariable String id, @Valid @RequestBody ScheduleRequest body, Authentication a) {
        return service.reschedule(id, body.pickupDate(), body.pickupWindow(), DomainEventService.email(a));
    }

    @PostMapping("/{id}/reschedule-request")
    public Map<String, Object> requestReschedule(@PathVariable String id, @RequestBody(required = false) RescheduleRequest body, Authentication a) {
        return service.requestReschedule(id, body == null ? null : body.note(), DomainEventService.email(a));
    }

    private static String role(Authentication a) {
        return a.getAuthorities().stream()
                .map(x -> x.getAuthority())
                .filter(x -> x.startsWith("ROLE_"))
                .findFirst()
                .orElse("")
                .substring(5);
    }

    public record AwardRequest(@NotBlank @Size(max = 48) String bidId) {}
    public record StatusRequest(@NotBlank @Pattern(regexp = "in_transit") String status) {}
    public record ScheduleRequest(@NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String pickupDate, @Size(max = 80) String pickupWindow) {}
    public record RescheduleRequest(@Size(max = 300) String note) {}
}
