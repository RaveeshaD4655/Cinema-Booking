# Architecture and Viva Notes

## Layers

1. **React feature UI** — pages/components render customer/admin workflows.
2. **Services** — Axios handles REST; Socket.io handles real-time seat state.
3. **Express routes** — map HTTP methods to controllers.
4. **Controllers** — validate HTTP input and orchestrate application services.
5. **Services** — contain booking rules, pricing and concurrency logic.
6. **Mongoose models** — persistence boundary for MongoDB.
7. **Socket.io rooms** — one room per `showtimeId`.

## Real-time sequence

```mermaid
sequenceDiagram
  participant A as Browser A
  participant S as Node/Socket.io
  participant B as Browser B
  participant M as MongoDB

  A->>S: seat:hold(showtimeId, seat)
  S->>M: atomic status check + hold
  M-->>S: success
  S-->>A: seat:update
  S-->>B: seat:update
  A->>S: seat:booked(showtimeId, seat)
  S->>M: atomic held->booked
  M-->>S: booked
  S-->>A: seat:booked
  S-->>B: seat:booked
```

## Concurrency explanation for viva

The important protection is not the button disabling in React. The backend uses MongoDB's atomic `findOneAndUpdate` with a status predicate. Therefore two simultaneous requests cannot both convert the same available seat into a successful hold.

## SOLID / DRY

- Single Responsibility: controllers, services, models and middleware have distinct responsibilities.
- Open/Closed: new seat pricing types can extend `SeatType` without rewriting booking orchestration.
- Dependency direction: HTTP/socket layers call services rather than embedding business rules.
- DRY: common auth and validation middleware are reused.
