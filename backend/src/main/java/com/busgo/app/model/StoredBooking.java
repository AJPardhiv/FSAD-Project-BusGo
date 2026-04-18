package com.busgo.app.model;

import java.time.LocalDateTime;

public record StoredBooking(
        String bookingId,
        String status,
        String partition,
        String passengerName,
        String phone,
        String fromLocation,
        String toLocation,
        String organization,
        String userType,
        String eventType,
        Integer seats,
        BusOption bus,
        String driverName,
        String driverContact,
        int amountPaid,
        LocalDateTime createdAt
) {
}
