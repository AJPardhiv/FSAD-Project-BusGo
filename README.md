# BusGo Full Project (React + Spring Boot)

This project upgrades the existing BusGo UI into a professional full-stack app with:

- React frontend for modern, responsive booking experience
- Spring Boot backend for API-driven booking and rental flows
- Three functional partitions:
  - Today Partition (same-day travel)
  - Monthly Partition (student and employee commuter pass)
  - Event Partition (book for event and give for rental)

The original prototype file is still available as `busgo_full_app.html`.

## Project Structure

- `frontend/` - React (Vite)
- `backend/` - Spring Boot REST API
- `busgo_full_app.html` - original single-file prototype

## Backend API Endpoints

Base URL: `http://localhost:8080/api`

- `GET /health`
- `GET /today/search?from=&to=&type=`
- `GET /monthly/search?from=&to=&timing=&userType=&organization=`
- `GET /event/search?eventType=&destination=&seats=`
- `POST /book`
- `GET /rentals`
- `POST /rentals`

## Run Instructions

### 1) Start Backend

Prerequisites:
- Java 17+
- Maven installed and available in PATH

Commands:

```bash
cd backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

### 2) Start Frontend

Prerequisites:
- Node.js 18+

Commands:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Feature Coverage

### Today Partition

- Select pickup and destination
- Filter by bus type (AC, Non-AC, all)
- View available buses with timings, price, rating, and type
- Confirm booking and receive driver contact

### Monthly Partition

- Choose Student or Employee
- Provide college/company name
- Choose route and timing (morning/evening)
- View matching monthly buses
- Purchase pass and receive driver contact

### Event Partition

Book for an Event:
- Select event type, destination, and passenger count
- View suitable buses with facilities and pricing
- Confirm booking and get driver details

Give for Rental:
- Bus owners can publish rental listings
- Listings are persisted in backend memory during runtime
- Public rental list shown in UI

## Notes

- Data is currently in-memory in backend service for demo/development.
- You can extend this by integrating a database and authentication.
