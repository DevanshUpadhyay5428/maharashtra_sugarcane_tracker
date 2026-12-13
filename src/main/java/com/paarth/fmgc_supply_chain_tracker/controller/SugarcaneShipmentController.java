package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.entity.SugarcaneShipment;
import com.paarth.fmgc_supply_chain_tracker.service.SugarcaneShipmentService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/sugarcane-shipments")
public class SugarcaneShipmentController {

    private final SugarcaneShipmentService service;

    public SugarcaneShipmentController(SugarcaneShipmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<SugarcaneShipment> getAllShipments() {
        return service.getAllShipments();
    }

    @GetMapping("/{id}")
    public SugarcaneShipment getShipment(@PathVariable UUID id) {
        return service.getShipmentById(id)
                .orElseThrow(() -> new RuntimeException("Shipment not found"));
    }

    @GetMapping("/by-shipment-id/{shipmentId}")
    public SugarcaneShipment getByShipmentId(@PathVariable String shipmentId) {
        return service.getShipmentByShipmentId(shipmentId)
                .orElseThrow(() -> new RuntimeException("Shipment not found"));
    }

    @GetMapping("/origin/{originHub}")
    public List<SugarcaneShipment> getByOriginHub(@PathVariable String originHub) {
        return service.getByOriginHub(originHub);
    }

    @GetMapping("/destination/{destinationHub}")
    public List<SugarcaneShipment> getByDestinationHub(@PathVariable String destinationHub) {
        return service.getByDestinationHub(destinationHub);
    }

    @GetMapping("/status/{status}")
    public List<SugarcaneShipment> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SugarcaneShipment createShipment(@RequestBody SugarcaneShipment shipment) {
        return service.createShipment(shipment);
    }

    @PutMapping("/{id}")
    public SugarcaneShipment updateShipment(@PathVariable UUID id, @RequestBody SugarcaneShipment shipment) {
        return service.updateShipment(id, shipment);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteShipment(@PathVariable UUID id) {
        service.deleteShipment(id);
    }
}