package com.busgo.app.model;

public record BookingResponse(
        String bookingId,
        String status,
        String partition,
        String message,
        BusOption bus,
        String driverName,
        String driverContact,
        int amountPaid
) {
}
