package com.paarth.fmgc_supply_chain_tracker.controller;

import jakarta.validation.constraints.*;

public record BidCreateRequest(
        @NotNull @Positive @DecimalMax("100000000.0") Double proposedFareInr,
        @NotBlank @Size(max=24) String vehicleRegNo,
        @NotBlank @Size(max=80) String vehicleType,
        @NotNull @Positive @DecimalMax("720.0") Double etaPickupHrs,
        @Size(max=500) String notes,
        @Size(max=80) String transporterId,
        @Size(max=120) String transporterName) {}
