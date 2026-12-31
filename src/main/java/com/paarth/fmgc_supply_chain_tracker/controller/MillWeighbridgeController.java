package com.paarth.fmgc_supply_chain_tracker.controller;
import com.paarth.fmgc_supply_chain_tracker.entity.WeighbridgeBatch;
import com.paarth.fmgc_supply_chain_tracker.repository.WeighbridgeBatchRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripHistoryRepository;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.entity.TripHistory;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.paarth.fmgc_supply_chain_tracker.service.DomainEventService;
import com.paarth.fmgc_supply_chain_tracker.service.FrpPricingService;
import com.paarth.fmgc_supply_chain_tracker.service.PayoutExcelService;
import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import tools.jackson.databind.ObjectMapper;
import java.util.Map;
@RestController @RequestMapping("/api/mill/weighbridge")
public class MillWeighbridgeController {
 private final WeighbridgeBatchRepository batches;private final FrpPricingService frp;private final DomainEventService events;private final TripRepository trips;private final AppUserRepository users;private final TripHistoryRepository history;private final ObjectMapper mapper;private final PayoutExcelService excel;private final ProfileService profiles;
 public MillWeighbridgeController(WeighbridgeBatchRepository b,FrpPricingService f,DomainEventService e,TripRepository t,AppUserRepository u,TripHistoryRepository h,ObjectMapper mapper,PayoutExcelService excel,ProfileService profiles){batches=b;frp=f;events=e;trips=t;users=u;history=h;this.mapper=mapper;this.excel=excel;this.profiles=profiles;}
 @Transactional(readOnly=true) @GetMapping("/farmer-payment") public Map<String,Object> farmerPayment(@RequestParam(required=false) String farmerId){String id=farmerId==null?"":farmerId.trim();Map<String,Object> res=new LinkedHashMap<>();if(id.isEmpty()){res.put("found",false);return res;}return profiles.findFarmerPaymentInfoByFarmerId(id).map(info->{Map<String,Object> m=new LinkedHashMap<>();m.put("found",true);m.put("farmerId",info.farmerId());m.put("farmerName",info.farmerName());m.put("upiId",info.upiId());m.put("hasUpiQr",info.hasUpiQr());m.put("qrUrl",info.hasUpiQr()?"/api/mill/weighbridge/farmer-qr?farmerId="+URLEncoder.encode(info.farmerId(),StandardCharsets.UTF_8):null);return m;}).orElseGet(()->{res.put("found",false);res.put("farmerId",id);return res;});}
 @Transactional(readOnly=true) @GetMapping("/farmer-qr") public ResponseEntity<byte[]> farmerQr(@RequestParam String farmerId){return profiles.getFarmerUpiQrByFarmerId(farmerId).map(qr->ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").contentType(MediaType.parseMediaType(qr.contentType())).body(qr.data())).orElseGet(()->ResponseEntity.notFound().build());}
 @SuppressWarnings("unchecked") @Transactional(readOnly=true) @GetMapping public List<Map<String,Object>> list(Authentication a){String email=DomainEventService.email(a);String millId=users.findByEmailIgnoreCase(email).map(u->u.getMillId()).orElse(null);if(millId==null)return List.of();return batches.findByMillIdOrderByCreatedAtDesc(millId).stream().map(b->{Map<String,Object> m=(Map<String,Object>)mapper.convertValue(b,Map.class);if(!email.equalsIgnoreCase(b.getMillEmail()))m.put("millEmail",null);if(!email.equalsIgnoreCase(b.getCreatedBy()))m.put("createdBy",null);if(!email.equalsIgnoreCase(b.getUpdatedBy()))m.put("updatedBy",null);return m;}).toList();}
 @Transactional(readOnly=true) @GetMapping("/export.xlsx") public ResponseEntity<byte[]> exportExcel(Authentication a){String email=DomainEventService.email(a);String millId=users.findByEmailIgnoreCase(email).map(u->u.getMillId()).orElse(null);List<WeighbridgeBatch> rows=millId==null?List.of():batches.findByMillIdOrderByCreatedAtDesc(millId);byte[] bytes=excel.exportWorkbookBytes(rows);return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\"mill-payouts.xlsx\"").contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).body(bytes);}
 @Transactional @PostMapping public WeighbridgeBatch save(@Valid @RequestBody WeighbridgeBatch input,Authentication a){String email=DomainEventService.email(a);AppUser mill=users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Mill profile unavailable"));if(mill.getMillId()==null)throw new ResponseStatusException(HttpStatus.CONFLICT,"Select your mill before receiving cane");Trip trip=null;if(input.getTripId()!=null&&!input.getTripId().isBlank()){trip=trips.findById(input.getTripId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!mill.getMillId().equals(trip.getTargetMillId()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not assigned to this mill");if(!List.of("awarded","in_transit").contains(trip.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Trip must be awarded or in transit before weighbridge reception");}
 OffsetDateTime arrived=input.getArrivedAt()==null?OffsetDateTime.now():input.getArrivedAt();if(arrived.isAfter(OffsetDateTime.now()))throw new IllegalArgumentException("Arrival time cannot be in the future");
 WeighbridgeBatch batch=new WeighbridgeBatch();batch.setMillEmail(email);batch.setMillId(mill.getMillId());batch.setTripId(input.getTripId());String farmerId=trip!=null&&trip.getFarmerId()!=null&&!trip.getFarmerId().isBlank()?trip.getFarmerId():input.getFarmerId();batch.setFarmerId(farmerId==null?null:farmerId.trim());batch.setFarmerName(trip==null?input.getFarmerName():trip.getFarmerName());batch.setCaneVariety(trip==null?input.getCaneVariety():trip.getCaneVariety());batch.setGrossWeightMt(input.getGrossWeightMt());batch.setTareWeightMt(input.getTareWeightMt());batch.setTrashDeductionPct(input.getTrashDeductionPct());batch.setPolPct(input.getPolPct());batch.setBrixPct(input.getBrixPct());batch.setReducingSugarsPct(input.getReducingSugarsPct());batch.setDextranPpm(input.getDextranPpm());batch.setArrivedAt(arrived);batch.setTimestamp(arrived.toString());batch.setPayoutConfirmed(true);batch.setConfirmedAt(OffsetDateTime.now());batch.setConfirmedBy(email);if(trip!=null){OffsetDateTime start=trip.getHarvestedAt()!=null?trip.getHarvestedAt():trip.getDispatchedAt();if(start!=null&&arrived.isBefore(start))throw new IllegalArgumentException("Arrival cannot be before harvest or dispatch time");if(start!=null)batch.setDeltaTHours(Math.round(java.time.Duration.between(start,arrived).toMinutes()/60.0*10)/10.0);trip.setArrivedAt(arrived);}WeighbridgeBatch saved=batches.save(frp.calculate(batch));excel.appendConfirmedBatch(saved);if(trip!=null){trip.setStatus("delivered");trips.save(trip);history.save(new TripHistory(trip.getTripId(),email,"TRIP_STATUS","→ delivered"));trip.setStatus("settled");trips.save(trip);history.save(new TripHistory(trip.getTripId(),email,"TRIP_STATUS","delivered → settled"));events.publish("trip-status",trip.getTripId(),trip.getFarmerEmail(),null,email);}if(trip!=null&&trip.getFarmerEmail()!=null){events.publish("weighbridge-entry",saved.getTripId(),trip.getFarmerEmail(),null,email);}else if(saved.getFarmerId()!=null&&!saved.getFarmerId().isBlank()){users.findByFarmerIdIgnoreCase(saved.getFarmerId()).forEach(f->events.publish("weighbridge-entry",saved.getBatchId(),f.getEmail(),null,email));}else{events.publish("weighbridge-entry",saved.getTripId(),null,null,email);}return saved;}
}
