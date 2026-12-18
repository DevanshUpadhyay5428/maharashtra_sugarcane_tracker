package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.Bid;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.Trip;
import com.paarth.fmgc_supply_chain_tracker.repository.BidRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.WeighbridgeBatchRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.TripHistoryRepository;
import com.paarth.fmgc_supply_chain_tracker.entity.TripHistory;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import java.time.OffsetDateTime;
import java.util.*;
import com.paarth.fmgc_supply_chain_tracker.controller.TripCreateRequest;
import com.paarth.fmgc_supply_chain_tracker.controller.BidCreateRequest;
import com.paarth.fmgc_supply_chain_tracker.entity.Plot;
import com.paarth.fmgc_supply_chain_tracker.repository.PlotRepository;
import com.paarth.fmgc_supply_chain_tracker.entity.Vehicle;
import com.paarth.fmgc_supply_chain_tracker.repository.VehicleRepository;

@Service
public class TripWorkflowService {
    private final TripRepository trips; private final BidRepository bids; private final WeighbridgeBatchRepository batches; private final TripHistoryRepository history; private final AppUserRepository users;
    private final RouteService routes; private final DomainEventService events; private final CaneDeteriorationService deterioration;
    private final SugarMillService mills;
    private final PlotRepository plots; private final VehicleRepository vehicles;
    private final TransactionTemplate tx;
    private final TripPassPdfService passPdfService;
    public TripWorkflowService(TripRepository trips,BidRepository bids,WeighbridgeBatchRepository batches,TripHistoryRepository history,AppUserRepository users,RouteService routes,DomainEventService events,CaneDeteriorationService deterioration,SugarMillService mills,PlotRepository plots,VehicleRepository vehicles){this(trips,bids,batches,history,users,routes,events,deterioration,mills,plots,vehicles,null,new TripPassPdfService());}
    public TripWorkflowService(TripRepository trips,BidRepository bids,WeighbridgeBatchRepository batches,TripHistoryRepository history,AppUserRepository users,RouteService routes,DomainEventService events,CaneDeteriorationService deterioration,SugarMillService mills,PlotRepository plots,VehicleRepository vehicles,TransactionTemplate tx){this(trips,bids,batches,history,users,routes,events,deterioration,mills,plots,vehicles,tx,new TripPassPdfService());}
    @Autowired
    public TripWorkflowService(TripRepository trips,BidRepository bids,WeighbridgeBatchRepository batches,TripHistoryRepository history,AppUserRepository users,RouteService routes,DomainEventService events,CaneDeteriorationService deterioration,SugarMillService mills,PlotRepository plots,VehicleRepository vehicles,TransactionTemplate tx,TripPassPdfService passPdfService){this.trips=trips;this.bids=bids;this.batches=batches;this.history=history;this.users=users;this.routes=routes;this.events=events;this.deterioration=deterioration;this.mills=mills;this.plots=plots;this.vehicles=vehicles;this.tx=tx;this.passPdfService=passPdfService;}
    @Transactional(readOnly=true)
    public List<Map<String,Object>> list(String role,String email){
        List<Trip> rows=switch(role){case "FARMER"->trips.findByFarmerEmailOrderByCreatedAtDesc(email);case "LOGISTICS"->trips.findByStatusInOrderByCreatedAtDesc(List.of("open","awarded","in_transit")).stream().filter(t->t.getStatus().equals("open")||bids.existsByTrip_TripIdAndTransporterEmailAndStatus(t.getTripId(),email,"accepted")).toList();case "MILL"->trips.findByStatusInOrderByCreatedAtDesc(List.of("awarded","in_transit","delivered","settled")).stream().filter(t->millCanView(t,email)).toList();default->List.of();};
        return rows.stream().map(t->visibleView(t,role,email)).toList();
    }
    @Transactional(readOnly=true)
    public Map<String,Object> one(String id,String role,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!allowed(t,role,email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not available to this account");return visibleView(t,role,email);}
    @Transactional(readOnly=true)
    public byte[] passPdf(String id,String role,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!allowed(t,role,email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not available to this account");Bid winner=bids.findByTrip_TripIdOrderByCreatedAtDesc(id).stream().filter(b->"accepted".equalsIgnoreCase(b.getStatus())).findFirst().orElse(null);return passPdfService.generatePassPdf(t,winner);}
    private Map<String,Object> visibleView(Trip t,String role,String email){Map<String,Object> result=view(t,role,email);if("FARMER".equals(role)&&t.getFarmerEmail().equalsIgnoreCase(email))batches.findFirstByTripIdOrderByCreatedAtDesc(t.getTripId()).ifPresent(b->{Map<String,Object> receipt=new LinkedHashMap<>();receipt.put("batchId",b.getBatchId());receipt.put("farmerId",b.getFarmerId());receipt.put("millId",b.getMillId());receipt.put("grossWeightMt",b.getGrossWeightMt());receipt.put("tareWeightMt",b.getTareWeightMt());receipt.put("netPayableMt",b.getNetPayableMt());receipt.put("netPayableQuintals",b.getNetPayableQuintals());receipt.put("estimatedRecoveryPct",b.getEstimatedRecoveryPct());receipt.put("recoveryPremiumPerMt",b.getRecoveryPremiumPerMt());receipt.put("qualityAdjPerMt",b.getQualityAdjPerMt());receipt.put("freshnessAdjPerMt",b.getFreshnessAdjPerMt());receipt.put("deltaTHours",b.getDeltaTHours());receipt.put("freshnessClass",b.getFreshnessClass());receipt.put("finalRatePerMt",b.getFinalRatePerMt());receipt.put("totalPayableInr",b.getTotalPayableInr());receipt.put("arrivedAt",b.getArrivedAt());receipt.put("payoutConfirmed",b.isPayoutConfirmed());receipt.put("confirmedAt",b.getConfirmedAt());result.put("settlement",receipt);});return result;}
    public Map<String,Object> create(TripCreateRequest input,String email){
        try{java.time.LocalDate.parse(input.harvestDate());}catch(java.time.format.DateTimeParseException invalid){throw new IllegalArgumentException("Harvest date must be a valid ISO date");}
        var mill=mills.require(input.targetMillId());
        validCoordinate(input.plotLat(),input.plotLng());
        validCoordinate(mill.getLat(),mill.getLng());
        RouteService.RouteResponse route=(input.plotLat()!=null&&input.plotLng()!=null&&mill.getLat()!=null&&mill.getLng()!=null)?routes.getRoute(input.plotLat(),input.plotLng(),mill.getLat(),mill.getLng()):null;
        return tx!=null?tx.execute(status->persistCreatedTrip(input,email,mill,route)):persistCreatedTrip(input,email,mill,route);
    }
    private Map<String,Object> persistCreatedTrip(TripCreateRequest input,String email,com.paarth.fmgc_supply_chain_tracker.entity.SugarMill mill,RouteService.RouteResponse route){
        Trip t=new Trip();AppUser farmer=users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Account profile is unavailable"));
        t.setFarmerEmail(email);t.setFarmerId(farmer.getFarmerId());t.setFarmerName(farmer.getDisplayName());t.setPlotId(input.plotId());t.setPlotAddress(input.plotAddress());t.setDistrict(input.district());t.setCaneVariety(input.caneVariety());t.setCropType(input.cropType());t.setHarvestDate(input.harvestDate());t.setHarvestWindow(input.harvestWindow());t.setTargetMillId(mill.getId());t.setTargetMillName(mill.getName());double qty=input.quantityMt();t.setQuantityMt(qty);t.setPlotLat(input.plotLat());t.setPlotLng(input.plotLng());t.setMillLat(mill.getLat());t.setMillLng(mill.getLng());
        if(route!=null){t.setDistanceKm(route.distanceKm());t.setTransitMins((int)Math.ceil(route.durationMin()));t.setFormattedTransit(Math.round(route.durationMin()/60*10)/10.0+" hrs");}
        plots.findByOwnerEmailAndAddressIgnoreCase(email,t.getPlotAddress()).orElseGet(()->plots.save(new Plot(email,t.getPlotId(),t.getPlotAddress(),t.getDistrict(),t.getPlotLat(),t.getPlotLng(),null,t.getCaneVariety())));
        Trip saved=trips.save(t);history.save(new TripHistory(saved.getTripId(),email,"TRIP_CREATED","Trip created"));events.publish("trip-created",saved.getTripId(),email,null,null);return view(saved,"FARMER",email);
    }
    @Transactional
    public Map<String,Object> bid(String id,BidCreateRequest input,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!"open".equalsIgnoreCase(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Trip is no longer open for bidding");if(bids.existsByTrip_TripIdAndTransporterEmail(id,email))throw new IllegalArgumentException("You have already bid on this trip");double fare=input.proposedFareInr();AppUser transporter=users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"Account profile is unavailable"));vehicles.findByOwnerEmailAndRegNoIgnoreCase(email,input.vehicleRegNo()).orElseGet(()->vehicles.save(new Vehicle(email,input.vehicleRegNo(),input.vehicleType(),null)));Bid b=new Bid();b.setTrip(t);b.setTransporterEmail(email);b.setTransporterName(transporter.getDisplayName());b.setTransporterId(transporter.getId());b.setVehicleType(input.vehicleType());b.setVehicleRegNo(input.vehicleRegNo());b.setProposedFareInr(fare);b.setRatePerMtInr(t.getQuantityMt()==null?null:fare/t.getQuantityMt());b.setEtaPickupHrs(input.etaPickupHrs());b.setRating(null);b.setNotes(input.notes());Bid saved=bids.save(b);history.save(new TripHistory(id,email,"BID_SUBMITTED",saved.getBidId()+" · ₹"+fare));events.publish("bid-created",id,t.getFarmerEmail(),email,null);return bidView(saved);}
    @Transactional(readOnly=true)
    public List<Map<String,Object>> bidsFor(String id,String role,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(role.equals("FARMER")&&!t.getFarmerEmail().equalsIgnoreCase(email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not yours");List<Bid> result;if(role.equals("LOGISTICS"))result=bids.findByTransporterEmail(email).stream().filter(b->b.getTrip().getTripId().equals(id)).toList();else if(role.equals("FARMER"))result=bids.findByTrip_TripIdOrderByCreatedAtDesc(id);else throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Not allowed");return result.stream().map(TripWorkflowService::bidView).toList();}
    @Transactional
    public Map<String,Object> award(String id,String bidId,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!t.getFarmerEmail().equalsIgnoreCase(email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the trip owner can award a bid");if(!"open".equalsIgnoreCase(t.getStatus()))throw new IllegalArgumentException("Trip is no longer open for bidding");Bid winner=bids.findByBidIdAndTrip_TripId(bidId,id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Bid not found for this trip"));for(Bid b:bids.findByTrip_TripIdOrderByCreatedAtDesc(id))b.setStatus(b==winner?"accepted":"rejected");t.setAwardedBidId(winner.getBidId());t.setAwardedFareInr(winner.getProposedFareInr());t.setGatePassCode("GP-MH-"+UUID.randomUUID().toString().substring(0,8).toUpperCase());t.setStatus("awarded");Trip saved=trips.save(t);history.save(new TripHistory(id,email,"BID_AWARDED",winner.getBidId()));events.publish("trip-awarded",id,email,winner.getTransporterEmail(),null);return view(saved,"FARMER",email);}
    @Transactional(readOnly=true) public List<Map<String,Object>> history(String id,String role,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!allowed(t,role,email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not available to this account");return history.findByTripIdOrderByOccurredAtDesc(id).stream().map(h->{Map<String,Object> row=new LinkedHashMap<>();row.put("id",h.getId());row.put("tripId",h.getTripId());row.put("actorEmail",email.equalsIgnoreCase(h.getActorEmail())?h.getActorEmail():null);row.put("action",h.getAction());row.put("details",h.getDetails());row.put("occurredAt",h.getOccurredAt());return row;}).toList();}
    @Transactional
    public Map<String,Object> status(String id,String value,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!bids.existsByTrip_TripIdAndTransporterEmailAndStatus(id,email,"accepted"))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not assigned to this transporter");if(!"in_transit".equals(value)||!"awarded".equals(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Only awarded trips can move to in_transit");t.setDispatchedAt(OffsetDateTime.now());t.setStatus(value);Trip saved=trips.save(t);history.save(new TripHistory(id,email,"TRIP_STATUS","awarded → in_transit"));events.publish("trip-status",id,t.getFarmerEmail(),email,null);return view(saved,"LOGISTICS",email);}
    @Transactional
    public Map<String,Object> harvestStart(String id,OffsetDateTime at,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!t.getFarmerEmail().equalsIgnoreCase(email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the trip owner can record harvest time");if(!Set.of("awarded","in_transit").contains(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Harvest time can be recorded only before delivery");OffsetDateTime value=at==null?OffsetDateTime.now():at;if(value.isAfter(OffsetDateTime.now())||value.isBefore(OffsetDateTime.now().minusHours(72)))throw new IllegalArgumentException("Harvest time must be within the last 72 hours and not in the future");t.setHarvestedAt(value);Trip saved=trips.save(t);history.save(new TripHistory(id,email,"HARVEST_STARTED",value.toString()));events.publish("trip-status",id,email,null,null);return view(saved,"FARMER",email);}
    @Transactional
    public Map<String,Object> reschedule(String id,String harvestDate,String harvestWindow,String email){
        Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));
        if(!t.getFarmerEmail().equalsIgnoreCase(email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the trip owner can reschedule");
        if(!Set.of("open","awarded").contains(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Only open or awarded trips can be rescheduled");
        try{java.time.LocalDate.parse(harvestDate);}catch(java.time.format.DateTimeParseException invalid){throw new IllegalArgumentException("Harvest date must be a valid ISO date");}
        t.setHarvestDate(harvestDate);
        if(harvestWindow!=null)t.setHarvestWindow(harvestWindow.trim());
        t.setRescheduleRequested(false);t.setRescheduleNote(null);t.setRescheduleRequestedBy(null);t.setRescheduleRequestedAt(null);
        Trip saved=trips.save(t);
        history.save(new TripHistory(id,email,"TRIP_RESCHEDULED",harvestDate+(harvestWindow!=null&&!harvestWindow.isBlank()?" ("+harvestWindow.trim()+")":"")));
        events.publish("trip-status",id,email,null,null);
        return view(saved,"FARMER",email);
    }
    @Transactional
    public Map<String,Object> requestReschedule(String id,String note,String email){
        Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));
        if(!Set.of("open","awarded").contains(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Reschedule can only be requested for open or awarded trips");
        if("awarded".equals(t.getStatus())&&!bids.existsByTrip_TripIdAndTransporterEmailAndStatus(id,email,"accepted"))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Trip is not assigned to this transporter");
        String cleanNote=note==null||note.isBlank()?"Weather hazard along route; reschedule requested by logistics.":note.trim();
        t.setRescheduleRequested(true);t.setRescheduleNote(cleanNote.length()>300?cleanNote.substring(0,300):cleanNote);t.setRescheduleRequestedBy(email);t.setRescheduleRequestedAt(OffsetDateTime.now());
        Trip saved=trips.save(t);
        history.save(new TripHistory(id,email,"RESCHEDULE_REQUESTED",t.getRescheduleNote()));
        events.publish("alert-created",id,t.getFarmerEmail(),email,null);
        return view(saved,"LOGISTICS",email);
    }
    public void cancel(String id,String email){Trip t=trips.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));if(!t.getFarmerEmail().equalsIgnoreCase(email))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the trip owner can cancel it");if(!Set.of("open","awarded").contains(t.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Trip can no longer be cancelled");String old=t.getStatus();t.setStatus("cancelled");trips.save(t);history.save(new TripHistory(id,email,"TRIP_CANCELLED",old+" → cancelled"));events.publish("trip-status",id,email,null,null);}
    private boolean allowed(Trip t,String role,String email){return switch(role){case "FARMER"->t.getFarmerEmail().equalsIgnoreCase(email);case "LOGISTICS"->t.getStatus().equals("open")||bids.existsByTrip_TripIdAndTransporterEmailAndStatus(t.getTripId(),email,"accepted");case "MILL"->millCanView(t,email);default->false;};}
    private boolean millCanView(Trip t,String email){return List.of("awarded","in_transit","delivered","settled").contains(t.getStatus())&&users.findByEmailIgnoreCase(email).map(u->u.getMillId()!=null&&u.getMillId().equals(t.getTargetMillId())).orElse(false);}
    private Map<String,Object> view(Trip t,String role,String email){Map<String,Object> m=new LinkedHashMap<>();boolean owner=role.equals("FARMER")&&t.getFarmerEmail().equalsIgnoreCase(email);boolean winner=bids.existsByTrip_TripIdAndTransporterEmailAndStatus(t.getTripId(),email,"accepted");boolean sensitive=owner||(role.equals("LOGISTICS")&&winner);m.put("tripId",t.getTripId());m.put("farmerEmail",owner?t.getFarmerEmail():null);m.put("farmerId",t.getFarmerId());m.put("farmerName",t.getFarmerName());m.put("plotId",t.getPlotId());m.put("plotAddress",t.getPlotAddress());m.put("district",t.getDistrict());m.put("plotLat",t.getPlotLat());m.put("plotLng",t.getPlotLng());m.put("targetMillId",t.getTargetMillId());m.put("targetMillName",t.getTargetMillName());m.put("millLat",t.getMillLat());m.put("millLng",t.getMillLng());m.put("caneVariety",t.getCaneVariety());m.put("cropType",t.getCropType());m.put("quantityMt",t.getQuantityMt());m.put("quantityQuintals",t.getQuantityQuintals());m.put("harvestDate",t.getHarvestDate());m.put("harvestWindow",t.getHarvestWindow());m.put("harvestedAt",t.getHarvestedAt());m.put("dispatchedAt",t.getDispatchedAt());m.put("arrivedAt",t.getArrivedAt());m.put("distanceKm",t.getDistanceKm());m.put("transitMins",t.getTransitMins());m.put("formattedTransit",t.getFormattedTransit());m.put("status",t.getStatus());m.put("awardedBidId",t.getAwardedBidId());m.put("awardedFareInr",sensitive?t.getAwardedFareInr():null);m.put("gatePassCode",sensitive?t.getGatePassCode():null);m.put("bids",(role.equals("FARMER")||role.equals("LOGISTICS"))?bidsFor(t.getTripId(),role,email):List.of());m.putAll(deterioration.calculate(t));return m;}
    private static Map<String,Object> bidView(Bid b){Map<String,Object> result=new LinkedHashMap<>();result.put("bidId",b.getBidId());result.put("tripId",b.getTripId());result.put("transporterEmail",null);result.put("transporterId",null);result.put("transporterName",b.getTransporterName());result.put("vehicleType",b.getVehicleType());result.put("vehicleRegNo",b.getVehicleRegNo());result.put("proposedFareInr",b.getProposedFareInr());result.put("ratePerMtInr",b.getRatePerMtInr());result.put("etaPickupHrs",b.getEtaPickupHrs());result.put("rating",b.getRating());result.put("notes",b.getNotes());result.put("status",b.getStatus());result.put("createdAt",b.getCreatedAt());return result;}
    private static void validCoordinate(Double lat,Double lng){if(lat==null&&lng==null)return;if(lat==null||lng==null)throw new IllegalArgumentException("Latitude and longitude must be provided together");if(!Double.isFinite(lat)||lat < -90||lat>90||!Double.isFinite(lng)||lng < -180||lng>180)throw new IllegalArgumentException("Latitude or longitude is outside its valid range");}
}
