package com.busgo.app.model;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record RentalListing(
        Long id,
        @NotBlank String busName,
        @NotNull @Min(10) Integer capacity,
        @NotNull @Min(1000) Integer dailyRate,
        List<String> facilities,
        @NotBlank String ownerName,
        @NotBlank String contact,
        String availableFrom
) {
}
