import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { connectDB, disconnectDB } from '../config/db';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});

test('booking API confirms a held seat and persists booked state', async () => {
  const { app } = await import('../index');
  const { User } = await import('../models/User');
  const { Movie } = await import('../models/Movie');
  const { Screen } = await import('../models/Screen');
  const { Showtime } = await import('../models/Showtime');
  const { Booking } = await import('../models/Booking');

  const passwordHash = await bcrypt.hash('Password123!', 4);
  const user = await User.create({ name: 'Test User', email: 'test@example.com', passwordHash, role: 'customer' });
  const token = jwt.sign({ id: user._id.toString(), role: 'customer' }, 'test-secret');
  const movie = await Movie.create({ title: 'Test Movie', genre: 'Drama', duration: 120, description: 'Test', ageRating: 'PG' });
  const screen = await Screen.create({ name: 'Screen 1', rows: 5, columns: 5, capacity: 25 });
  const show = await Showtime.create({ movieId: movie._id, screenId: screen._id, startTime: new Date(Date.now() + 86400000), price: 100 });

  await request(app).post(`/api/bookings/${show._id}/hold`)
    .set('Authorization', `Bearer ${token}`)
    .send({ seatNumber: 'A1', seatType: 'standard' })
    .expect(201);

  await request(app).post(`/api/bookings/${show._id}/confirm`)
    .set('Authorization', `Bearer ${token}`)
    .send({ seatNumber: 'A1' })
    .expect(200);

  const saved = await Booking.findOne({ showtimeId: show._id, seatNumber: 'A1' });
  expect(saved?.status).toBe('booked');

  await request(app).post(`/api/bookings/${show._id}/hold`)
    .set('Authorization', `Bearer ${token}`)
    .send({ seatNumber: 'F1', seatType: 'standard' })
    .expect(400);
});
