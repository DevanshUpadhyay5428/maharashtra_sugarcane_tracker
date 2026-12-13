package com.paarth.fmgc_supply_chain_tracker.controller;

import jakarta.validation.constraints.*;

public record MillShipmentCreateRequest(
        @NotBlank @Size(max = 240) String originAddress,
        @DecimalMin("-90") @DecimalMax("90") Double originLat,
        @DecimalMin("-180") @DecimalMax("180") Double originLng,
        @NotBlank @Pattern(regexp = "WAREHOUSE|WHOLESALER|EXPORT_PORT") String destinationCategory,
        @NotBlank @Size(max = 240) String destinationAddress,
        @DecimalMin("-90") @DecimalMax("90") Double destLat,
        @DecimalMin("-180") @DecimalMax("180") Double destLng,
        @NotBlank @Size(max = 80) String cargoType,
        @NotNull @DecimalMin("0.01") @DecimalMax("100000.0") Double quantityMt,
        @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String pickupDate,
        @Size(max = 80) String pickupWindow
) {}
