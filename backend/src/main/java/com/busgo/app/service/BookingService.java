package com.busgo.app.service;

import com.busgo.app.model.BookingRequest;
import com.busgo.app.model.BookingResponse;
import com.busgo.app.model.BusOption;
import com.busgo.app.model.RentalListing;
import com.busgo.app.model.StoredBooking;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final AtomicLong rentalId = new AtomicLong(1000);
    private final List<StoredBooking> bookings = new ArrayList<>();

    private final List<BusOption> todayBuses = List.of(
            new BusOption(1, "Hyderabad Express", "AC", "07:30", "09:15", 12, 180, 4.8, "Vijay Travels", null, List.of(), null, "+91 98765 43210"),
            new BusOption(2, "City Rider", "Non-AC", "08:00", "09:45", 24, 90, 4.4, "Sri Sai Travels", null, List.of(), null, "+91 98654 32109"),
            new BusOption(3, "Deccan Comfort", "AC", "09:30", "11:00", 8, 200, 4.9, "Royal Coaches", null, List.of(), null, "+91 98543 21098"),
            new BusOption(4, "Metro Connect", "Non-AC", "10:00", "11:30", 30, 75, 4.2, "City Bus Services", null, List.of(), null, "+91 98432 10987")
    );

    private final List<BusOption> monthlyBuses = List.of(
            new BusOption(101, "Student Express A", "AC", "07:00", "08:10", 5, 1200, 4.7, "Green Routes", null, List.of(), "morning", "+91 98321 09876"),
            new BusOption(102, "Campus Connect B", "Non-AC", "08:15", "09:20", 10, 1100, 4.5, "City Transit", null, List.of(), "morning", "+91 98210 98765"),
            new BusOption(103, "Office Shuttle X", "AC", "09:00", "10:00", 8, 1500, 4.8, "Corporate Bus Co.", null, List.of(), "morning", "+91 98109 87654"),
            new BusOption(104, "Evening Star C", "Non-AC", "17:30", "18:40", 15, 1050, 4.3, "Green Routes", null, List.of(), "evening", "+91 98098 76543"),
            new BusOption(105, "Dusk Rider D", "AC", "18:45", "19:50", 7, 1300, 4.6, "Sri Travels", null, List.of(), "evening", "+91 97987 65432")
    );

    private final List<BusOption> eventBuses = List.of(
            new BusOption(201, "Luxury Maharaja Coach", "AC", "Flexible", "Flexible", 45, 12000, 4.9, "Elite Coaches Pvt Ltd", 45, List.of("AC", "WiFi", "Entertainment"), null, "+91 99887 76655"),
            new BusOption(202, "Grand Celebration Bus", "AC", "Flexible", "Flexible", 40, 9500, 4.7, "Wedding Rides", 40, List.of("AC", "Sound System"), null, "+91 88776 65544"),
            new BusOption(203, "Standard Tour Coach", "AC", "Flexible", "Flexible", 50, 7000, 4.5, "Tour Express", 50, List.of("AC", "Luggage Space"), null, "+91 77665 54433"),
            new BusOption(204, "Mini Party Bus", "AC", "Flexible", "Flexible", 22, 5500, 4.6, "City Event Rides", 22, List.of("AC", "LED Lighting"), null, "+91 66554 43322")
    );

    private final List<RentalListing> rentals = new ArrayList<>(List.of(
            new RentalListing(101L, "AC Luxury Sleeper", 35, 8000, List.of("AC", "Sleeper", "GPS"), "Ramesh B.", "+91 99111 22233", "2026-04-20"),
            new RentalListing(102L, "Mini Bus 20 Seater", 20, 3500, List.of("Non-AC", "Luggage Rack"), "Priya Travels", "+91 99222 33344", "2026-04-21"),
            new RentalListing(103L, "Semi-Sleeper Coach", 45, 6000, List.of("AC", "Semi-Sleeper", "TV"), "Kumar Transports", "+91 99333 44455", "2026-04-22")
    ));

    public List<BusOption> searchToday(String from, String to, String type) {
        if (isBlank(from) || isBlank(to)) {
            return List.of();
        }

        String normalized = type == null ? "all" : type.toLowerCase(Locale.ROOT);
        return todayBuses.stream()
                .filter(bus -> {
                    if (Objects.equals(normalized, "all")) {
                        return true;
                    }
                    return bus.type().equalsIgnoreCase(normalized);
                })
                .sorted(Comparator.comparing(BusOption::departure))
                .toList();
    }

    public List<BusOption> searchMonthly(String from, String to, String timing, String userType, String organization) {
        if (isBlank(from) || isBlank(to) || isBlank(timing) || isBlank(userType) || isBlank(organization)) {
            return List.of();
        }

        return monthlyBuses.stream()
                .filter(bus -> bus.timing() != null && bus.timing().equalsIgnoreCase(timing))
                .sorted(Comparator.comparing(BusOption::price))
                .toList();
    }

    public List<BusOption> searchEvents(String eventType, String destination, Integer seats) {
        if (isBlank(eventType) || isBlank(destination) || seats == null || seats < 1) {
            return List.of();
        }

        return eventBuses.stream()
                .filter(bus -> bus.capacity() != null && bus.capacity() >= seats)
                .sorted(Comparator.comparing(BusOption::price))
                .toList();
    }

    public BookingResponse confirmBooking(BookingRequest request) {
        BusOption bus = findBusByPartition(request.partition(), request.busId());
        if (bus == null) {
            throw new IllegalArgumentException("Selected bus not found for partition: " + request.partition());
        }

        String driverName = defaultDriverForPartition(request.partition());
        String bookingId = "BG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        StoredBooking storedBooking = new StoredBooking(
                bookingId,
                "CONFIRMED",
                request.partition(),
                request.passengerName(),
                request.phone(),
                request.fromLocation(),
                request.toLocation(),
                request.organization(),
                request.userType(),
                request.eventType(),
                request.seats(),
                bus,
                driverName,
                bus.contact(),
                request.amount(),
                LocalDateTime.now()
        );
        bookings.add(storedBooking);

        return new BookingResponse(
                bookingId,
                "CONFIRMED",
                request.partition(),
                "Payment successful. Booking confirmed.",
                bus,
                driverName,
                bus.contact(),
                request.amount()
        );
    }

    public List<StoredBooking> getBookings() {
        return List.copyOf(bookings);
    }

    public StoredBooking getBookingById(String bookingId) {
        return bookings.stream()
                .filter(booking -> booking.bookingId().equalsIgnoreCase(bookingId))
                .findFirst()
                .orElse(null);
    }

    public List<RentalListing> getRentals() {
        return rentals.stream()
                .sorted(Comparator.comparing(RentalListing::dailyRate))
                .toList();
    }

    public RentalListing addRental(RentalListing rentalListing) {
        List<String> normalizedFacilities = rentalListing.facilities() == null
                ? List.of()
                : rentalListing.facilities().stream()
                .map(String::trim)
                .filter(value -> !value.isBlank())
                .collect(Collectors.toList());

        RentalListing created = new RentalListing(
                rentalId.incrementAndGet(),
                rentalListing.busName(),
                rentalListing.capacity(),
                rentalListing.dailyRate(),
                normalizedFacilities,
                rentalListing.ownerName(),
                rentalListing.contact(),
                rentalListing.availableFrom()
        );

        rentals.add(created);
        return created;
    }

    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "BusGo API");
    }

    private BusOption findBusByPartition(String partition, long busId) {
        String key = partition == null ? "" : partition.toLowerCase(Locale.ROOT);
        List<BusOption> source = switch (key) {
            case "today" -> todayBuses;
            case "monthly" -> monthlyBuses;
            case "event" -> eventBuses;
            default -> List.of();
        };

        return source.stream().filter(bus -> bus.id() == busId).findFirst().orElse(null);
    }

    private String defaultDriverForPartition(String partition) {
        String key = partition == null ? "" : partition.toLowerCase(Locale.ROOT);
        return switch (key) {
            case "today" -> "Ravi Kumar";
            case "monthly" -> "Suresh G";
            case "event" -> "Mohan Das";
            default -> "BusGo Driver";
        };
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
