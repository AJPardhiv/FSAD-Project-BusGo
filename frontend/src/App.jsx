import { useEffect, useMemo, useState } from "react";
import {
  confirmBooking,
  createRental,
  getBookings,
  getRentals,
  searchEvent,
  searchMonthly,
  searchToday
} from "./api";

const stops = ["Secunderabad", "Ameerpet", "Hitech City", "Kukatpally", "LB Nagar", "Miyapur"];
const destinations = ["Charminar", "Banjara Hills", "Madhapur", "Gachibowli", "Uppal", "Mehdipatnam"];
const eventTypes = ["Wedding", "School Trip", "Corporate Tour", "Family Outing", "Pilgrimage", "Sports Event"];

const initialToday = {
  from: "",
  to: "",
  type: "all",
  results: [],
  selected: null,
  step: 1,
  confirm: null,
  name: "",
  phone: ""
};

const initialMonthly = {
  userType: "Student",
  organization: "",
  from: "",
  to: "",
  timing: "morning",
  results: [],
  selected: null,
  step: 1,
  confirm: null,
  name: "",
  phone: ""
};

const initialEvent = {
  eventType: "",
  destination: "",
  seats: 30,
  results: [],
  selected: null,
  step: 1,
  confirm: null,
  name: "",
  phone: ""
};

export default function App() {
  const [view, setView] = useState("home");
  const [eventMode, setEventMode] = useState("book");
  const [today, setToday] = useState(initialToday);
  const [monthly, setMonthly] = useState(initialMonthly);
  const [eventBooking, setEventBooking] = useState(initialEvent);
  const [rentals, setRentals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rentalForm, setRentalForm] = useState({
    busName: "",
    capacity: 30,
    dailyRate: 5000,
    facilities: "AC, GPS",
    ownerName: "",
    contact: "",
    availableFrom: ""
  });

  const todayDate = useMemo(
    () => new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    []
  );

  useEffect(() => {
    void loadBookings();

    if (view === "event" && eventMode === "rental") {
      void loadRentals();
    }
  }, [view, eventMode]);

  async function loadBookings() {
    try {
      const data = await getBookings();
      setBookings(data);
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadRentals() {
    setLoading(true);
    setError("");
    try {
      const data = await getRentals();
      setRentals(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onTodaySearch() {
    if (!today.from || !today.to) {
      setError("Please select pickup and destination for same-day travel.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const results = await searchToday({ from: today.from, to: today.to, type: today.type });
      setToday((prev) => ({ ...prev, results, step: 2, selected: null, confirm: null }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onMonthlySearch() {
    if (!monthly.from || !monthly.to || !monthly.organization.trim()) {
      setError("Please fill organization, pickup, and destination for monthly pass.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const results = await searchMonthly({
        from: monthly.from,
        to: monthly.to,
        timing: monthly.timing,
        userType: monthly.userType,
        organization: monthly.organization
      });
      setMonthly((prev) => ({ ...prev, results, step: 2, selected: null, confirm: null }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onEventSearch() {
    if (!eventBooking.eventType || !eventBooking.destination) {
      setError("Please select event type and destination.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const results = await searchEvent({
        eventType: eventBooking.eventType,
        destination: eventBooking.destination,
        seats: eventBooking.seats
      });
      setEventBooking((prev) => ({ ...prev, results, step: 2, selected: null, confirm: null }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onConfirm(partition, payload, reset) {
    setLoading(true);
    setError("");
    try {
      const response = await confirmBooking(payload);
      reset(response);
      await loadBookings();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onCreateRental(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const created = await createRental({
        ...rentalForm,
        facilities: rentalForm.facilities.split(",").map((x) => x.trim()).filter(Boolean)
      });
      setRentals((prev) => [created, ...prev]);
      setRentalForm({
        busName: "",
        capacity: 30,
        dailyRate: 5000,
        facilities: "AC, GPS",
        ownerName: "",
        contact: "",
        availableFrom: ""
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function busCard(bus, actionLabel, action) {
    return (
      <article key={bus.id} className="bus-card">
        <div className="bus-head">
          <h4>{bus.name}</h4>
          <span className="chip">{bus.type || "Event"}</span>
        </div>
        <p>{bus.operator}</p>
        <div className="bus-meta">
          <span>{bus.departure} - {bus.arrival}</span>
          <span>Seats: {bus.seatsAvailable}</span>
          {bus.capacity ? <span>Capacity: {bus.capacity}</span> : null}
        </div>
        {bus.facilities?.length ? <div className="facility">{bus.facilities.join(" • ")}</div> : null}
        <div className="bus-foot">
          <strong>Rs. {bus.price}</strong>
          <button onClick={() => action(bus)}>{actionLabel}</button>
        </div>
      </article>
    );
  }

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">BusGo</div>
        <nav>
          <button className={view === "home" ? "active" : ""} onClick={() => setView("home")}>Home</button>
          <button className={view === "today" ? "active" : ""} onClick={() => setView("today")}>Today</button>
          <button className={view === "monthly" ? "active" : ""} onClick={() => setView("monthly")}>Monthly</button>
          <button className={view === "event" ? "active" : ""} onClick={() => setView("event")}>Event</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <h1>Bus Booking for Today, Monthly Commute, and Events</h1>
          <p>Professional booking platform for passengers and bus owners with instant confirmation and driver contact.</p>
        </section>

        {error ? <div className="error">{error}</div> : null}

        <section className="panel" style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h2>Saved Bookings</h2>
            <button className="ghost" onClick={loadBookings}>Refresh Bookings</button>
          </div>
          {bookings.length === 0 ? (
            <p style={{ color: "#4d5d72", marginTop: 10 }}>No bookings stored yet. Complete a booking to see it here.</p>
          ) : (
            <div className="cards">
              {bookings.slice(0, 6).map((booking) => (
                <article key={booking.bookingId} className="bus-card">
                  <div className="bus-head">
                    <h4>{booking.bookingId}</h4>
                    <span className="chip">{booking.partition}</span>
                  </div>
                  <p>{booking.passengerName}</p>
                  <div className="bus-meta">
                    <span>{booking.fromLocation || "-"} → {booking.toLocation || "-"}</span>
                    <span>Paid: Rs. {booking.amountPaid}</span>
                  </div>
                  <div className="facility">Driver: {booking.driverName} | {booking.driverContact}</div>
                </article>
              ))}
            </div>
          )}
        </section>

        {view === "home" ? (
          <section className="grid3">
            <article>
              <h3>Today Partition</h3>
              <p>Search available buses for same-day travel by route, timing, and AC type.</p>
              <button onClick={() => setView("today")}>Book for Today</button>
            </article>
            <article>
              <h3>Monthly Partition</h3>
              <p>Get student or employee monthly passes with route and timing preferences.</p>
              <button onClick={() => setView("monthly")}>Get Monthly Pass</button>
            </article>
            <article>
              <h3>Event Partition</h3>
              <p>Book buses for events or list your own bus for rental as an owner.</p>
              <button onClick={() => setView("event")}>Explore Event Booking</button>
            </article>
          </section>
        ) : null}

        {view === "today" ? (
          <section className="panel">
            <h2>Today Partition - Same-Day Travel</h2>
            {today.confirm ? (
              <div className="confirm">
                <h3>Booking Confirmed: {today.confirm.bookingId}</h3>
                <p>{today.confirm.message}</p>
                <p>Bus: {today.confirm.bus.name}</p>
                <p>Driver: {today.confirm.driverName} ({today.confirm.driverContact})</p>
                <button onClick={() => setToday(initialToday)}>Book Another</button>
              </div>
            ) : null}

            {today.step === 1 ? (
              <div className="form-grid">
                <label>Pickup
                  <select value={today.from} onChange={(e) => setToday((s) => ({ ...s, from: e.target.value }))}>
                    <option value="">Select</option>
                    {stops.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>Destination
                  <select value={today.to} onChange={(e) => setToday((s) => ({ ...s, to: e.target.value }))}>
                    <option value="">Select</option>
                    {destinations.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>Bus Type
                  <select value={today.type} onChange={(e) => setToday((s) => ({ ...s, type: e.target.value }))}>
                    <option value="all">All</option>
                    <option value="AC">AC</option>
                    <option value="Non-AC">Non-AC</option>
                  </select>
                </label>
                <label>Date
                  <input value={todayDate} readOnly />
                </label>
                <button onClick={onTodaySearch} disabled={loading}>{loading ? "Searching..." : "Search Buses"}</button>
              </div>
            ) : null}

            {today.step === 2 ? (
              <>
                <div className="cards">{today.results.map((bus) => busCard(bus, "Choose", (selected) => setToday((s) => ({ ...s, selected, step: 3 }))))}</div>
                <button className="ghost" onClick={() => setToday((s) => ({ ...s, step: 1 }))}>Modify Search</button>
              </>
            ) : null}

            {today.step === 3 && today.selected ? (
              <div className="booking-box">
                <h3>Payment and Confirmation</h3>
                <p>{today.selected.name} | Rs. {today.selected.price}</p>
                <input placeholder="Passenger name" value={today.name} onChange={(e) => setToday((s) => ({ ...s, name: e.target.value }))} />
                <input placeholder="Phone number" value={today.phone} onChange={(e) => setToday((s) => ({ ...s, phone: e.target.value }))} />
                <button
                  onClick={() => onConfirm("today", {
                    partition: "today",
                    busId: today.selected.id,
                    passengerName: today.name,
                    phone: today.phone,
                    fromLocation: today.from,
                    toLocation: today.to,
                    amount: today.selected.price
                  }, (confirm) => setToday((s) => ({ ...s, confirm })))}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Pay and Confirm"}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {view === "monthly" ? (
          <section className="panel">
            <h2>Monthly Partition - Students and Employees</h2>
            {monthly.confirm ? (
              <div className="confirm">
                <h3>Pass Activated: {monthly.confirm.bookingId}</h3>
                <p>{monthly.confirm.message}</p>
                <p>Bus: {monthly.confirm.bus.name}</p>
                <p>Driver: {monthly.confirm.driverName} ({monthly.confirm.driverContact})</p>
                <button onClick={() => setMonthly(initialMonthly)}>Create New Pass</button>
              </div>
            ) : null}

            {monthly.step === 1 ? (
              <div className="form-grid">
                <label>User Type
                  <select value={monthly.userType} onChange={(e) => setMonthly((s) => ({ ...s, userType: e.target.value }))}>
                    <option>Student</option>
                    <option>Employee</option>
                  </select>
                </label>
                <label>{monthly.userType === "Student" ? "College Name" : "Company Name"}
                  <input value={monthly.organization} onChange={(e) => setMonthly((s) => ({ ...s, organization: e.target.value }))} />
                </label>
                <label>Pickup
                  <select value={monthly.from} onChange={(e) => setMonthly((s) => ({ ...s, from: e.target.value }))}>
                    <option value="">Select</option>
                    {stops.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>Destination
                  <select value={monthly.to} onChange={(e) => setMonthly((s) => ({ ...s, to: e.target.value }))}>
                    <option value="">Select</option>
                    {destinations.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>Timing
                  <select value={monthly.timing} onChange={(e) => setMonthly((s) => ({ ...s, timing: e.target.value }))}>
                    <option value="morning">Morning</option>
                    <option value="evening">Evening</option>
                  </select>
                </label>
                <button onClick={onMonthlySearch} disabled={loading}>{loading ? "Searching..." : "Search Monthly Buses"}</button>
              </div>
            ) : null}

            {monthly.step === 2 ? (
              <>
                <div className="cards">{monthly.results.map((bus) => busCard(bus, "Choose", (selected) => setMonthly((s) => ({ ...s, selected, step: 3 }))))}</div>
                <button className="ghost" onClick={() => setMonthly((s) => ({ ...s, step: 1 }))}>Edit Inputs</button>
              </>
            ) : null}

            {monthly.step === 3 && monthly.selected ? (
              <div className="booking-box">
                <h3>Monthly Payment</h3>
                <p>{monthly.selected.name} | Rs. {monthly.selected.price}</p>
                <input placeholder="Passenger name" value={monthly.name} onChange={(e) => setMonthly((s) => ({ ...s, name: e.target.value }))} />
                <input placeholder="Phone number" value={monthly.phone} onChange={(e) => setMonthly((s) => ({ ...s, phone: e.target.value }))} />
                <button
                  onClick={() => onConfirm("monthly", {
                    partition: "monthly",
                    busId: monthly.selected.id,
                    passengerName: monthly.name,
                    phone: monthly.phone,
                    fromLocation: monthly.from,
                    toLocation: monthly.to,
                    organization: monthly.organization,
                    userType: monthly.userType,
                    amount: monthly.selected.price
                  }, (confirm) => setMonthly((s) => ({ ...s, confirm })))}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Pay and Activate"}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {view === "event" ? (
          <section className="panel">
            <h2>Event Partition - Booking and Rental</h2>
            <div className="toggle-row">
              <button className={eventMode === "book" ? "active" : ""} onClick={() => setEventMode("book")}>Book for Event</button>
              <button className={eventMode === "rental" ? "active" : ""} onClick={() => setEventMode("rental")}>Give for Rental</button>
            </div>

            {eventMode === "book" ? (
              <>
                {eventBooking.confirm ? (
                  <div className="confirm">
                    <h3>Event Booking Confirmed: {eventBooking.confirm.bookingId}</h3>
                    <p>{eventBooking.confirm.message}</p>
                    <p>Bus: {eventBooking.confirm.bus.name}</p>
                    <p>Driver: {eventBooking.confirm.driverName} ({eventBooking.confirm.driverContact})</p>
                    <button onClick={() => setEventBooking(initialEvent)}>Book Another Event</button>
                  </div>
                ) : null}

                {eventBooking.step === 1 ? (
                  <div className="form-grid">
                    <label>Event Type
                      <select value={eventBooking.eventType} onChange={(e) => setEventBooking((s) => ({ ...s, eventType: e.target.value }))}>
                        <option value="">Select</option>
                        {eventTypes.map((x) => <option key={x} value={x}>{x}</option>)}
                      </select>
                    </label>
                    <label>Destination
                      <input value={eventBooking.destination} onChange={(e) => setEventBooking((s) => ({ ...s, destination: e.target.value }))} />
                    </label>
                    <label>Passengers
                      <input type="number" min={10} max={60} value={eventBooking.seats} onChange={(e) => setEventBooking((s) => ({ ...s, seats: Number(e.target.value) }))} />
                    </label>
                    <button onClick={onEventSearch} disabled={loading}>{loading ? "Searching..." : "Find Event Buses"}</button>
                  </div>
                ) : null}

                {eventBooking.step === 2 ? (
                  <>
                    <div className="cards">{eventBooking.results.map((bus) => busCard(bus, "Choose", (selected) => setEventBooking((s) => ({ ...s, selected, step: 3 }))))}</div>
                    <button className="ghost" onClick={() => setEventBooking((s) => ({ ...s, step: 1 }))}>Edit Event Details</button>
                  </>
                ) : null}

                {eventBooking.step === 3 && eventBooking.selected ? (
                  <div className="booking-box">
                    <h3>Event Payment</h3>
                    <p>{eventBooking.selected.name} | Rs. {eventBooking.selected.price}</p>
                    <input placeholder="Organizer name" value={eventBooking.name} onChange={(e) => setEventBooking((s) => ({ ...s, name: e.target.value }))} />
                    <input placeholder="Phone number" value={eventBooking.phone} onChange={(e) => setEventBooking((s) => ({ ...s, phone: e.target.value }))} />
                    <button
                      onClick={() => onConfirm("event", {
                        partition: "event",
                        busId: eventBooking.selected.id,
                        passengerName: eventBooking.name,
                        phone: eventBooking.phone,
                        eventType: eventBooking.eventType,
                        toLocation: eventBooking.destination,
                        seats: eventBooking.seats,
                        amount: eventBooking.selected.price
                      }, (confirm) => setEventBooking((s) => ({ ...s, confirm })))}
                      disabled={loading}
                    >
                      {loading ? "Processing..." : "Pay and Confirm Event Bus"}
                    </button>
                  </div>
                ) : null}
              </>
            ) : null}

            {eventMode === "rental" ? (
              <div className="rental-grid">
                <form className="booking-box" onSubmit={onCreateRental}>
                  <h3>List Bus for Rental</h3>
                  <input placeholder="Bus name" value={rentalForm.busName} onChange={(e) => setRentalForm((s) => ({ ...s, busName: e.target.value }))} required />
                  <input type="number" min={10} placeholder="Capacity" value={rentalForm.capacity} onChange={(e) => setRentalForm((s) => ({ ...s, capacity: Number(e.target.value) }))} required />
                  <input type="number" min={1000} placeholder="Daily rate" value={rentalForm.dailyRate} onChange={(e) => setRentalForm((s) => ({ ...s, dailyRate: Number(e.target.value) }))} required />
                  <input placeholder="Facilities comma separated" value={rentalForm.facilities} onChange={(e) => setRentalForm((s) => ({ ...s, facilities: e.target.value }))} />
                  <input placeholder="Owner name" value={rentalForm.ownerName} onChange={(e) => setRentalForm((s) => ({ ...s, ownerName: e.target.value }))} required />
                  <input placeholder="Contact" value={rentalForm.contact} onChange={(e) => setRentalForm((s) => ({ ...s, contact: e.target.value }))} required />
                  <input type="date" value={rentalForm.availableFrom} onChange={(e) => setRentalForm((s) => ({ ...s, availableFrom: e.target.value }))} />
                  <button type="submit" disabled={loading}>{loading ? "Saving..." : "Publish Rental Listing"}</button>
                </form>

                <div className="cards">
                  {rentals.map((item) => (
                    <article key={item.id} className="bus-card">
                      <h4>{item.busName}</h4>
                      <p>Owner: {item.ownerName}</p>
                      <div className="bus-meta">
                        <span>Capacity: {item.capacity}</span>
                        <span>Rs. {item.dailyRate}/day</span>
                      </div>
                      <div className="facility">{(item.facilities || []).join(" • ")}</div>
                      <div className="bus-meta">
                        <span>Contact: {item.contact}</span>
                        <span>From: {item.availableFrom || "Immediate"}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
      </main>
    </div>
  );
}
