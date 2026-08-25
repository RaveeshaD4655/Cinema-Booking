# Cinema Booking System

University coursework reference implementation using the required stack:

- React + TypeScript + CSS
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- Socket.io for real-time seat state
- JWT + bcrypt authentication
- Jest + Supertest
- Docker + docker-compose
- GitHub Actions CI

## 1. Local setup

Requirements: Node.js 20+, npm, and MongoDB (or Docker).

### Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Client

```bash
cd client
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## 2. Docker

From the project root:

```bash
docker compose up --build
```

Services:
- client: React/Vite static app served by Nginx
- server: Express + Socket.io
- mongo: MongoDB

## Demo accounts

Seed an admin with:

```bash
cd server
npm run seed:admin
```

The values come from `.env`.

## Testing

```bash
cd server
npm test
npm run test:coverage
npm run lint
```

Coverage is generated in `server/coverage`. Open `coverage/lcov-report/index.html` to inspect line, branch, function and statement coverage.

The client also has Jest/Testing Library component tests:

```bash
cd client
npm test
```

## Real-time demo

1. Create/login as a customer in browser A.
2. Open the same showtime in browser B.
3. Select the same available seat in A.
4. A sends `seat:hold`; the server validates it and broadcasts `seat:update` to the Socket.io room for that showtime.
5. B immediately sees the seat as held without refreshing.
6. Confirm booking in A; the server changes the seat to booked and broadcasts `seat:booked`.
7. If the hold is not confirmed, the server releases it after two minutes and broadcasts `seat:released`.

## Architecture

```mermaid
flowchart LR
  UI[React Client] -->|REST JSON| API[Express MVC API]
  UI <-->|Socket.io WebSocket| RT[Socket.io Layer]
  API --> SVC[Services]
  RT --> SVC
  SVC --> DB[(MongoDB)]
  API --> AUTH[JWT Auth + RBAC]
```

The backend is deliberately monolithic-but-modular: routes delegate to controllers, controllers delegate business rules to services, and services use Mongoose models.

SOLID/DRY examples:
- Controllers have one responsibility: HTTP orchestration.
- Booking rules are isolated in `booking.service.ts`, making them reusable by REST and Socket.io.
- Repeated authentication/role checks are middleware instead of duplicated in every route.
- Seat-type pricing uses polymorphism (`StandardSeat`, `PremiumSeat`, `VIPSeat`).

## Coursework notes

The implementation is intentionally understandable rather than microservice-heavy. MongoDB's atomic `findOneAndUpdate` with a status predicate prevents two clients from successfully claiming the same seat at the same time.

Never commit `.env` or production JWT secrets.
