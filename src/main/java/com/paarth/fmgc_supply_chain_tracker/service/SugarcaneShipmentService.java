package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.SugarcaneShipment;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarcaneShipmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class SugarcaneShipmentService {

    private final SugarcaneShipmentRepository repository;

    public SugarcaneShipmentService(SugarcaneShipmentRepository repository) {
        this.repository = repository;
    }

    public List<SugarcaneShipment> getAllShipments() {
        return repository.findAll();
    }

    public Optional<SugarcaneShipment> getShipmentById(UUID id) {
        return repository.findById(id);
    }

    public Optional<SugarcaneShipment> getShipmentByShipmentId(String shipmentId) {
        return repository.findByShipmentId(shipmentId);
    }

    public List<SugarcaneShipment> getByOriginHub(String originHub) {
        return repository.findByOriginHub(originHub);
    }

    public List<SugarcaneShipment> getByDestinationHub(String destinationHub) {
        return repository.findByDestinationHub(destinationHub);
    }

    public List<SugarcaneShipment> getByStatus(String status) {
        return repository.findByCurrentStatus(status);
    }

    public SugarcaneShipment createShipment(SugarcaneShipment shipment) {
        return repository.save(shipment);
    }

    public SugarcaneShipment updateShipment(UUID id, SugarcaneShipment updated) {
        SugarcaneShipment existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shipment not found: " + id));

        existing.setOriginHub(updated.getOriginHub());
        existing.setDestinationHub(updated.getDestinationHub());
        existing.setQuantityTonnes(updated.getQuantityTonnes());
        existing.setHarvestDate(updated.getHarvestDate());
        existing.setExpectedDeliveryDate(updated.getExpectedDeliveryDate());
        existing.setElNinoRiskLevel(updated.getElNinoRiskLevel());
        existing.setCurrentStatus(updated.getCurrentStatus());
        existing.setNotes(updated.getNotes());

        return repository.save(existing);
    }

    public void deleteShipment(UUID id) {
        SugarcaneShipment existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shipment not found: " + id));
        repository.delete(existing);
    }
}