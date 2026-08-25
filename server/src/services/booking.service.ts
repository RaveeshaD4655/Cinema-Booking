import { Booking } from '../models/Booking';
import { calculatePrice } from './seatTypes';

export async function getSeatState(showtimeId: string) {
  return Booking.find({ showtimeId }).lean();
}

export async function holdSeat(showtimeId: string, seatNumber: string, userId: string, basePrice: number, seatType: 'standard' | 'premium' | 'vip' = 'standard') {
  const now = new Date();

  // Race-condition protection:
  // MongoDB atomically checks the state and changes it in one operation.
  // A second concurrent request cannot pass the status predicate.
  const result = await Booking.findOneAndUpdate(
    {
      showtimeId,
      seatNumber,
      $or: [
        { status: 'available' },
        { status: 'held', heldAt: { $lt: new Date(now.getTime() - Number(process.env.HOLD_TTL_MS || 120000)) } }
      ]
    },
    {
      $set: {
        status: 'held',
        userId,
        heldAt: now,
        price: calculatePrice(basePrice, seatType)
      }
    },
    { new: true, upsert: true }
  );

  if (!result) throw new Error('Seat is not available');
  return result;
}

export async function confirmBooking(showtimeId: string, seatNumber: string, userId: string) {
  const result = await Booking.findOneAndUpdate(
    { showtimeId, seatNumber, status: 'held', userId },
    { $set: { status: 'booked', bookedAt: new Date() }, $unset: { heldAt: 1 } },
    { new: true }
  );
  if (!result) throw new Error('Seat is not held by this user');
  return result;
}

export async function releaseSeat(showtimeId: string, seatNumber: string, userId: string) {
  const result = await Booking.findOneAndUpdate(
    { showtimeId, seatNumber, status: 'held', userId },
    { $set: { status: 'available' }, $unset: { userId: 1, heldAt: 1 } },
    { new: true }
  );
  if (!result) throw new Error('Seat is not held by this user');
  return result;
}

export async function releaseExpiredHolds() {
  const cutoff = new Date(Date.now() - Number(process.env.HOLD_TTL_MS || 120000));
  return Booking.updateMany(
    { status: 'held', heldAt: { $lt: cutoff } },
    { $set: { status: 'available' }, $unset: { userId: 1, heldAt: 1 } }
  );
}
