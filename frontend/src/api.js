const API_BASE = "http://localhost:8080/api";

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }
  return data;
}

function query(params) {
  return new URLSearchParams(params).toString();
}

export async function searchToday(payload) {
  const response = await fetch(`${API_BASE}/today/search?${query(payload)}`);
  return parseJson(response);
}

export async function searchMonthly(payload) {
  const response = await fetch(`${API_BASE}/monthly/search?${query(payload)}`);
  return parseJson(response);
}

export async function searchEvent(payload) {
  const response = await fetch(`${API_BASE}/event/search?${query(payload)}`);
  return parseJson(response);
}

export async function confirmBooking(payload) {
  const response = await fetch(`${API_BASE}/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJson(response);
}

export async function getBookings() {
  const response = await fetch(`${API_BASE}/bookings`);
  return parseJson(response);
}

export async function getRentals() {
  const response = await fetch(`${API_BASE}/rentals`);
  return parseJson(response);
}

export async function createRental(payload) {
  const response = await fetch(`${API_BASE}/rentals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJson(response);
}
