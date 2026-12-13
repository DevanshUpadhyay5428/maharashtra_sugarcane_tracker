package com.paarth.fmgc_supply_chain_tracker.service;

import tools.jackson.databind.ObjectMapper;
import com.paarth.fmgc_supply_chain_tracker.entity.*;
import com.paarth.fmgc_supply_chain_tracker.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;

@Service
public class SugarMillService {
    private static final Logger log = LoggerFactory.getLogger(SugarMillService.class);
    private final SugarMillRepository mills; private final AppUserRepository users;
    private final TripRepository trips; private final WeighbridgeBatchRepository batches; private final ObjectMapper mapper;
    public SugarMillService(SugarMillRepository mills, AppUserRepository users, TripRepository trips,
                            WeighbridgeBatchRepository batches, ObjectMapper mapper) {
        this.mills=mills; this.users=users; this.trips=trips; this.batches=batches; this.mapper=mapper;
    }
    @Transactional
    public void seedAndLink() throws IOException {
        if (mills.findById("MILL-001").isEmpty()) {
            mills.deleteAll();
            var rows = mapper.readTree(new ClassPathResource("analytics/mills-236.json").getInputStream());
            for (var row : rows) mills.save(new SugarMill(
                    row.path("millId").asString(""),
                    row.path("name").asString(""),
                    row.path("nameMr").asString(""),
                    row.path("district").asString(""),
                    row.path("districtMr").asString(""),
                    null,
                    row.path("lat").isNumber() ? row.path("lat").asDouble() : null,
                    row.path("lng").isNumber() ? row.path("lng").asDouble() : null,
                    row.path("capacityTcd").isNumber() ? row.path("capacityTcd").asInt() : null,
                    row.path("distilleryKlpd").isNumber() ? row.path("distilleryKlpd").asInt() : null,
                    row.path("avgRecoveryPct").isNumber() ? row.path("avgRecoveryPct").asDouble() : null));
        }
        List<SugarMill> all=mills.findAll();
        for(AppUser user:users.findAll()) if(user.getRole()==AppUser.Role.MILL&&(user.getMillId()==null||!mills.existsById(user.getMillId()))) {
            SugarMill match=all.stream().filter(m->m.getName().equalsIgnoreCase(user.getMillName()==null?"":user.getMillName())).findFirst().orElse(null);
            if(match!=null){user.setMillId(match.getId());users.save(user);} else log.warn("Could not link mill account {} to a reference mill",user.getId());
        }
        for(Trip trip:trips.findAll()) if(trip.getTargetMillId()==null||mills.findById(trip.getTargetMillId()).isEmpty()) {
            SugarMill match=all.stream().filter(m->m.getName().equalsIgnoreCase(trip.getTargetMillName()==null?"":trip.getTargetMillName())).findFirst().orElse(null);
            if(match!=null){trip.setTargetMillId(match.getId());trip.setTargetMillName(match.getName());trip.setMillLat(match.getLat());trip.setMillLng(match.getLng());trips.save(trip);}
            else log.warn("Could not link trip {} to a reference mill by exact name",trip.getTripId());
        }
        for(WeighbridgeBatch batch:batches.findAll()) if(batch.getMillId()==null||!mills.existsById(batch.getMillId())) {
            Trip trip=batch.getTripId()==null?null:trips.findById(batch.getTripId()).orElse(null);
            SugarMill match=trip==null?null:all.stream().filter(m->m.getName().equalsIgnoreCase(trip.getTargetMillName()==null?"":trip.getTargetMillName())).findFirst().orElse(null);
            if(match!=null)batch.setMillId(match.getId());
            else users.findByEmailIgnoreCase(batch.getMillEmail()).filter(u->u.getMillId()!=null).ifPresent(u->batch.setMillId(u.getMillId()));
            if(batch.getMillId()!=null)batches.save(batch);else log.warn("Could not link weighbridge batch {} to a reference mill",batch.getBatchId());
        }
    }
    public List<SugarMill> all(){return mills.findAll().stream().sorted(java.util.Comparator.comparing(m -> m.getName() == null ? "" : m.getName())).toList();}
    public SugarMill require(String id){return mills.findById(id).orElseThrow(()->new IllegalArgumentException("Select a valid destination mill"));}
}
