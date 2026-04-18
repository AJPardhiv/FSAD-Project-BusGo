package com.busgo.app.controller;

import com.busgo.app.model.BookingRequest;
import com.busgo.app.model.BookingResponse;
import com.busgo.app.model.BusOption;
import com.busgo.app.model.RentalListing;
import com.busgo.app.model.StoredBooking;
import com.busgo.app.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return bookingService.health();
    }

    @GetMapping("/today/search")
    public List<BusOption> searchToday(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(defaultValue = "all") String type
    ) {
        return bookingService.searchToday(from, to, type);
    }

    @GetMapping("/monthly/search")
    public List<BusOption> searchMonthly(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam String timing,
            @RequestParam String userType,
            @RequestParam String organization
    ) {
        return bookingService.searchMonthly(from, to, timing, userType, organization);
    }

    @GetMapping("/event/search")
    public List<BusOption> searchEvent(
            @RequestParam String eventType,
            @RequestParam String destination,
            @RequestParam Integer seats
    ) {
        return bookingService.searchEvents(eventType, destination, seats);
    }

    @PostMapping("/book")
    public ResponseEntity<?> book(@Valid @RequestBody BookingRequest bookingRequest) {
        try {
            BookingResponse response = bookingService.confirmBooking(bookingRequest);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/bookings")
    public List<StoredBooking> bookings() {
        return bookingService.getBookings();
    }

    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<?> bookingById(@PathVariable String bookingId) {
        StoredBooking booking = bookingService.getBookingById(bookingId);
        if (booking == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Booking not found"));
        }
        return ResponseEntity.ok(booking);
    }

    @GetMapping("/rentals")
    public List<RentalListing> rentals() {
        return bookingService.getRentals();
    }

    @PostMapping("/rentals")
    public ResponseEntity<RentalListing> createRental(@Valid @RequestBody RentalListing rentalListing) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.addRental(rentalListing));
    }
}
