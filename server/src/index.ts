import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.routes';
import { movieRoutes, screenRoutes, showtimeRoutes } from './routes/crud.routes';
import bookingRoutes from './routes/booking.routes';
import { authenticate } from './middleware/auth';
import { holdSeat, confirmBooking, releaseExpiredHolds } from './services/booking.service';
import { Showtime } from './models/Showtime';

import { autoSeedDatabase } from './utils/autoSeed';

export const app = express();
export const httpServer = createServer(app);
const configuredClientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const isAllowedClientOrigin = (origin?: string) => !origin || origin === configuredClientUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
export const io = new Server(httpServer, {
  cors: { origin: isAllowedClientOrigin }
});

app.use(cors({ origin: (origin, callback) => callback(null, isAllowedClientOrigin(origin)) }));
app.use(express.json());
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/screens', screenRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/bookings', bookingRoutes);

io.on('connection', socket => {
  socket.on('showtime:join', (showtimeId: string) => socket.join(`showtime:${showtimeId}`));
  socket.on('showtime:leave', (showtimeId: string) => socket.leave(`showtime:${showtimeId}`));

  // REAL-TIME REQUIREMENT: seat:hold is validated on the server then broadcast
  // to every client subscribed to the same Socket.io showtime room.
  socket.on('seat:hold', async ({ showtimeId, seatNumber, userId, seatType }) => {
    try {
      const show = await Showtime.findById(showtimeId);
      if (!show) throw new Error('Showtime not found');
      const booking = await holdSeat(showtimeId, seatNumber, userId, show.price, seatType || 'standard');
      io.to(`showtime:${showtimeId}`).emit('seat:update', booking);
    } catch (e: any) {
      socket.emit('seat:error', { message: e.message });
    }
  });

  // Booking confirmation is broadcast immediately so all connected clients update.
  socket.on('seat:booked', async ({ showtimeId, seatNumber, userId }) => {
    try {
      const booking = await confirmBooking(showtimeId, seatNumber, userId);
      io.to(`showtime:${showtimeId}`).emit('seat:booked', booking);
    } catch (e: any) {
      socket.emit('seat:error', { message: e.message });
    }
  });

  socket.on('seat:released', ({ showtimeId }) => {
    io.to(`showtime:${showtimeId}`).emit('seat:released', { refresh: true });
  });
});

if (process.env.NODE_ENV !== 'test') {
  connectDB().then(async () => {
    await autoSeedDatabase();

    setInterval(async () => {
      await releaseExpiredHolds();
      // Polling is only for server-side expiry; clients receive explicit release events
      // below after detecting expired records in production implementations.
      const expired = await releaseExpiredHolds();
      if (expired.modifiedCount > 0) io.emit('seat:released', { refresh: true });
    }, 15_000);

    httpServer.listen(Number(process.env.PORT || 5000), () => {
      console.log(`API listening on ${process.env.PORT || 5000}`);
    });
  }).catch(console.error);
}

