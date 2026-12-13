package com.paarth.fmgc_supply_chain_tracker.controller;

import jakarta.validation.constraints.*;

public record TripCreateRequest(
        @NotBlank @Size(max=80) String plotId,
        @NotBlank @Size(max=240) String plotAddress,
        @NotBlank @Size(max=80) String district,
        @Size(max=80) String caneVariety,
        @Size(max=80) String cropType,
        @NotBlank @Pattern(regexp="\\d{4}-\\d{2}-\\d{2}") String harvestDate,
        @Size(max=80) String harvestWindow,
        @NotBlank @Size(max=48) String targetMillId,
        @NotNull @DecimalMin("0.01") @DecimalMax("100000.0") Double quantityMt,
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double plotLat,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double plotLng,
        @Size(max=80) String farmerId,
        @Size(max=120) String farmerName) {}
