package com.paarth.fmgc_supply_chain_tracker.service;
import com.paarth.fmgc_supply_chain_tracker.entity.*;
import com.paarth.fmgc_supply_chain_tracker.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.OffsetDateTime;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarMillRepository;

@Service
public class DemoDataService {
 public static final String FARMER="demo-farmer@invalid.local", TRANSPORTER="demo-logistics@invalid.local", MILL="demo-mill@invalid.local";
 private final TripRepository trips;private final BidRepository bids;private final WeighbridgeBatchRepository batches;private final MillProductionRepository ledger;private final AppUserRepository users;private final FrpPricingService frp;private final PasswordEncoder passwords;private final SugarMillRepository mills;
 private final String farmerPassword, logisticsPassword, millPassword;
 public DemoDataService(TripRepository t,BidRepository b,WeighbridgeBatchRepository w,MillProductionRepository l,AppUserRepository u,FrpPricingService f,PasswordEncoder p,SugarMillRepository mills,
 @Value("${app.demo.farmer-password:}") String farmerPassword,@Value("${app.demo.logistics-password:}") String logisticsPassword,@Value("${app.demo.mill-password:}") String millPassword){trips=t;bids=b;batches=w;ledger=l;users=u;frp=f;passwords=p;this.mills=mills;this.farmerPassword=farmerPassword;this.logisticsPassword=logisticsPassword;this.millPassword=millPassword;}
 @Transactional public void reset(){bids.deleteAllByDemoSeededTrue();batches.deleteAllByDemoSeededTrue();trips.deleteAllByDemoSeededTrue();ledger.deleteAllByDemoSeededTrue();seed();}
 @Transactional public void seed(){
  requirePasswords();
  AppUser farmerUser=ensure(FARMER,farmerPassword,AppUser.Role.FARMER,"Demo Maharashtra Farmer");
  AppUser logisticsUser=ensure(TRANSPORTER,logisticsPassword,AppUser.Role.LOGISTICS,"Demo Cane Logistics");
  SugarMill kop=mills.findById("MILL-KOP-01").orElseThrow();
  AppUser millUser=ensure(MILL,millPassword,AppUser.Role.MILL,"Demo Sugar Mill Operator");millUser.setMillId(kop.getId());users.save(millUser);
  String farmer=farmerUser.getEmail(), transporter=logisticsUser.getEmail(), mill=millUser.getEmail();
  var seededTrips=trips.findAll().stream().filter(t -> t != null && t.isDemoSeeded()).toList();
  if(!seededTrips.isEmpty()&&seededTrips.stream().allMatch(t->farmer.equalsIgnoreCase(t.getFarmerEmail()))
    &&seededTrips.stream().allMatch(t->t.getTargetMillId()!=null&&mills.existsById(t.getTargetMillId()))
    &&bids.findAll().stream().filter(b -> b != null && b.isDemoSeeded()).allMatch(b->transporter.equalsIgnoreCase(b.getTransporterEmail()))
    &&batches.findAll().stream().filter(x -> x != null && x.isDemoSeeded()).allMatch(x->mill.equalsIgnoreCase(x.getMillEmail())&&millUser.getMillId().equals(x.getMillId()))
    &&ledger.findAll().stream().filter(x -> x != null && x.isDemoSeeded()).allMatch(x->mill.equalsIgnoreCase(x.getMillEmail())))return;
  batches.deleteAllByDemoSeededTrue();trips.deleteAllByDemoSeededTrue();bids.deleteAllByDemoSeededTrue();ledger.deleteAllByDemoSeededTrue();
  Trip a=trip(farmer,farmerUser.getDisplayName(),"PLOT-KOP-KARVEER","Karveer, Kolhapur",16.6912,74.2448,kop.getId(),kop.getName(),kop.getLat(),kop.getLng(),48,"open");trips.save(a);
  addBid(a,transporter,"Sahyadri Agro-Freight & Cane Carriers","MH-09-CV-4821",25920,2.5);
  addBid(a,transporter,"Panchganga Kisan Tractor Logistics","MH-09-BX-1190",27840,1.5);
  var sangli=mills.findById("MILL-SAN-02").orElseThrow();Trip b=trip(farmer,farmerUser.getDisplayName(),"PLOT-SAN-WALWA","Walwa, Sangli",17.0489,74.2614,sangli.getId(),sangli.getName(),sangli.getLat(),sangli.getLng(),32,"open");trips.save(b);addBid(b,transporter,"Sahyadri Agro-Freight & Cane Carriers","MH-10-AN-9045",10240,2.0);
  WeighbridgeBatch wb=new WeighbridgeBatch();wb.setMillEmail(mill);wb.setMillId(kop.getId());wb.setFarmerName(a.getFarmerName());wb.setCaneVariety("Co 86032");wb.setGrossWeightMt(51.5);wb.setTareWeightMt(3.5);wb.setTrashDeductionPct(2.0);wb.setPolPct(13.8);wb.setBrixPct(20.2);wb.setReducingSugarsPct(.39);wb.setDextranPpm(140.0);wb.setDemoSeeded(true);wb.setTimestamp(OffsetDateTime.now().toString());batches.save(frp.calculate(wb));
  long[][] rows={{2022,1180000,137000,20100,342200,49600},{2023,1260000,141100,22900,365400,54200},{2024,1045000,115900,27600,303050,45900},{2025,1295000,143800,35800,375550,56400},{2026,1365000,151500,41200,395850,59500}};
  for(long[] r:rows){MillProductionRecord entry=new MillProductionRecord(mill,(int)r[0],r[1],r[2],r[3],r[4],r[5]);entry.setDemoSeeded(true);ledger.save(entry);}
 }
 private Trip trip(String email,String name,String plot,String address,double lat,double lng,String millId,String millName,double mlat,double mlng,double quantity,String status){Trip t=new Trip();t.setFarmerEmail(email);t.setFarmerName(name);t.setFarmerId("MH-FRM-1042");t.setPlotId(plot);t.setPlotAddress(address);t.setDistrict(address.substring(address.lastIndexOf(' ')+1));t.setPlotLat(lat);t.setPlotLng(lng);t.setTargetMillId(millId);t.setTargetMillName(millName);t.setMillLat(mlat);t.setMillLng(mlng);t.setCaneVariety("Co 86032");t.setCropType("Adsali");t.setQuantityMt(quantity);t.setHarvestDate("2026-12-08");t.setHarvestWindow("06:00–10:00");t.setStatus(status);t.setDemoSeeded(true);var route=RouteService.estimate(lat,lng,mlat,mlng);t.setDistanceKm(route.distanceKm());t.setTransitMins((int)route.durationMin());t.setFormattedTransit(Math.round(route.durationMin()/60*10)/10.0+" hrs");return t;}
 private void addBid(Trip t,String email,String name,String vehicle,double fare,double eta){Bid b=new Bid();b.setTrip(t);b.setTransporterEmail(email);b.setTransporterName(name);b.setVehicleType("Heavy Cane Truck");b.setVehicleRegNo(vehicle);b.setProposedFareInr(fare);b.setRatePerMtInr(fare/t.getQuantityMt());b.setEtaPickupHrs(eta);b.setRating(4.8);b.setNotes("Demonstration transport quote");b.setDemoSeeded(true);bids.save(b);}
 private AppUser ensure(String email,String rawPassword,AppUser.Role role,String name){return users.findByEmailIgnoreCase(email).orElseGet(()->users.save(new AppUser(email,passwords.encode(rawPassword),role,name,role==AppUser.Role.FARMER?"MH-FRM-DEMO":null,role==AppUser.Role.FARMER?"Karveer, Kolhapur":null,role==AppUser.Role.LOGISTICS?"MH-09-CV-4821":null,role==AppUser.Role.LOGISTICS?name:null,role==AppUser.Role.MILL?"Shree Datta SSK Ltd., Shirol (Kolhapur)":null,role==AppUser.Role.MILL?"MH-MILL-DEMO":null)));}
 private void requirePasswords(){if(farmerPassword.isBlank()||logisticsPassword.isBlank()||millPassword.isBlank())throw new IllegalStateException("Demo profile requires DEMO_FARMER_PASSWORD, DEMO_LOGISTICS_PASSWORD and DEMO_MILL_PASSWORD");}
}
