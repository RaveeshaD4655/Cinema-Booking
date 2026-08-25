# Manual System / UAT Test Plan

Run these tests with 3–5 real users. Replace `TBD` with Pass/Fail and add evidence/screenshots.

| Test case | Steps | Expected result | Pass/Fail |
|---|---|---|---|
| UAT-01 Registration | Open Register; enter valid name/email/password; submit | Customer account is created and user is logged in | TBD |
| UAT-02 Login | Logout; login with valid customer credentials | JWT session starts and protected features become available | TBD |
| UAT-03 Browse movies | Open Movies; select a movie | Movie details and available showtimes are displayed | TBD |
| UAT-04 Seat map | Open a showtime | Grid displays available/held/booked seats with legend | TBD |
| UAT-05 Real-time hold | User A and B open same showtime; A selects A1 | B sees A1 become Held without refresh | TBD |
| UAT-06 Real-time booking | A confirms A1 | A1 becomes Booked in B immediately | TBD |
| UAT-07 Hold expiry | Hold a seat and wait 2 minutes (or temporarily reduce TTL for test) | Seat becomes available again and release event refreshes clients | TBD |
| UAT-08 Double booking | Two users attempt the same seat nearly simultaneously | Only one request succeeds; the other receives unavailable/conflict response | TBD |
| UAT-09 My bookings | Customer confirms a booking; open My Bookings implementation/API | Customer sees only their own bookings | TBD |
| UAT-10 Admin access | Customer attempts `/admin` APIs | Backend returns 403; admin can access them | TBD |
| UAT-11 Movie CRUD | Admin creates, edits and deletes a movie | Changes persist in MongoDB and appear in listing | TBD |
| UAT-12 Screen CRUD | Admin creates a screen with rows/columns | Screen capacity and layout data persist | TBD |
| UAT-13 Showtime CRUD | Admin creates showtime assigned to movie/screen | Showtime appears with correct price/time | TBD |
| UAT-14 Security | Inspect stored user document | Password is a bcrypt hash, never plaintext | TBD |
| UAT-15 Docker | Run `docker compose up --build` | Client, server and MongoDB run as separate services | TBD |
