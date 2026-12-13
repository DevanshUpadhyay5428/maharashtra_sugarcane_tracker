package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.MillProductionRecord;
import com.paarth.fmgc_supply_chain_tracker.repository.MillProductionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MillProductionService {
    private final MillProductionRepository repository;

    public MillProductionService(MillProductionRepository repository) {
        this.repository = repository;
    }

    public List<MillProductionRecord> findForMill(String email) {
        return repository.findByMillEmailOrderByYearAsc(email);
    }

    @Transactional
    public MillProductionRecord saveForMill(String email, int year, long cane, long sugar,
                                            long ethanol, long bagasse, long molasses) {
        MillProductionRecord record = repository.findByMillEmailAndYear(email, year)
                .orElseGet(() -> new MillProductionRecord(email, year, cane, sugar, ethanol, bagasse, molasses));
        record.update(cane, sugar, ethanol, bagasse, molasses);
        return repository.save(record);
    }

    @Transactional
    public void deleteForMill(String email,int year){MillProductionRecord row=repository.findByMillEmailAndYear(email,year).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Ledger year not found"));repository.delete(row);}
}
