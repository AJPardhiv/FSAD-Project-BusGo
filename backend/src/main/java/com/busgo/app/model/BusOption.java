package com.busgo.app.model;

import java.util.List;

public record BusOption(
        long id,
        String name,
        String type,
        String departure,
        String arrival,
        int seatsAvailable,
        int price,
        double rating,
        String operator,
        Integer capacity,
        List<String> facilities,
        String timing,
        String contact
) {
}
