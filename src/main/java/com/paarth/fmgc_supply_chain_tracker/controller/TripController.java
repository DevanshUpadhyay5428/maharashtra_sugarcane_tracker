package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.TripWorkflowService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.*;
import java.time.OffsetDateTime;
@RestController @RequestMapping("/api/trips")
public class TripController {
 private final TripWorkflowService service;
 public TripController(TripWorkflowService service){this.service=service;}
 @GetMapping public List<Map<String,Object>> list(Authentication a){return service.list(role(a),DomainEventService.email(a));}
 @PostMapping public Map<String,Object> create(@Valid @RequestBody TripCreateRequest body,Authentication a){return service.create(body,DomainEventService.email(a));}
 @GetMapping("/{id}") public Map<String,Object> one(@PathVariable String id,Authentication a){return service.one(id,role(a),DomainEventService.email(a));}
 @GetMapping(value="/{id}/pass.pdf", produces=MediaType.APPLICATION_PDF_VALUE) public ResponseEntity<byte[]> passPdf(@PathVariable String id,Authentication a){byte[] pdf=service.passPdf(id,role(a),DomainEventService.email(a));String safeId=id.replaceAll("[^a-zA-Z0-9_-]","");return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\"harvest-pass-"+safeId+".pdf\"").contentType(MediaType.APPLICATION_PDF).body(pdf);}
 @PostMapping("/{id}/bids") public Object bid(@PathVariable String id,@Valid @RequestBody BidCreateRequest body,Authentication a){return service.bid(id,body,DomainEventService.email(a));}
 @GetMapping("/{id}/bids") public Object bids(@PathVariable String id,Authentication a){return service.bidsFor(id,role(a),DomainEventService.email(a));}
 @GetMapping("/{id}/history") public Object history(@PathVariable String id,Authentication a){return service.history(id,role(a),DomainEventService.email(a));}
 @PostMapping("/{id}/award") public Object award(@PathVariable String id,@Valid @RequestBody AwardRequest body,Authentication a){return service.award(id,body.bidId(),DomainEventService.email(a));}
 @PatchMapping("/{id}/status") public Object status(@PathVariable String id,@Valid @RequestBody StatusRequest body,Authentication a){return service.status(id,body.status(),DomainEventService.email(a));}
 @PostMapping("/{id}/cancel") public java.util.Map<String,String> cancel(@PathVariable String id,Authentication a){service.cancel(id,DomainEventService.email(a));return java.util.Map.of("status","cancelled");}
 @PostMapping("/{id}/harvest-start") public Object harvestStart(@PathVariable String id,@RequestBody(required=false) HarvestStartRequest body,Authentication a){return service.harvestStart(id,body==null?null:body.harvestedAt(),DomainEventService.email(a));}
 @PatchMapping("/{id}/schedule") public Object reschedule(@PathVariable String id,@Valid @RequestBody ScheduleRequest body,Authentication a){return service.reschedule(id,body.harvestDate(),body.harvestWindow(),DomainEventService.email(a));}
 @PostMapping("/{id}/reschedule-request") public Object requestReschedule(@PathVariable String id,@RequestBody(required=false) RescheduleRequest body,Authentication a){return service.requestReschedule(id,body==null?null:body.note(),DomainEventService.email(a));}
 private static String role(Authentication a){return a.getAuthorities().stream().map(x->x.getAuthority()).filter(x->x.startsWith("ROLE_")).findFirst().orElse("").substring(5);}
 public record AwardRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=48) String bidId){}
 public record StatusRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Pattern(regexp="in_transit") String status){}
 public record HarvestStartRequest(OffsetDateTime harvestedAt){}
 public record ScheduleRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Pattern(regexp="\\d{4}-\\d{2}-\\d{2}") String harvestDate, @jakarta.validation.constraints.Size(max=80) String harvestWindow){}
 public record RescheduleRequest(@jakarta.validation.constraints.Size(max=300) String note){}
}
