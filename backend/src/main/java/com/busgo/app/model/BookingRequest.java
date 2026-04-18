package com.busgo.app.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookingRequest(
        @NotBlank String partition,
        @NotNull Long busId,
        @NotBlank String passengerName,
        @NotBlank String phone,
        String fromLocation,
        String toLocation,
        String organization,
        String userType,
        String eventType,
        Integer seats,
        @NotNull Integer amount
) {
}
