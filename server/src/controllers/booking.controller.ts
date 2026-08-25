import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { Showtime } from '../models/Showtime';
import { Screen } from '../models/Screen';
import { confirmBooking, holdSeat, releaseSeat } from '../services/booking.service';

async function validateSeatForShowtime(showtimeId: string, seatNumber: string) {
  const show = await Showtime.findById(showtimeId).select('screenId price');
  if (!show) return { show: null, error: 'Showtime not found' };
  const screen = await Screen.findById(show.screenId).select('rows columns');
  const match = /^([A-Z]+)(\d+)$/.exec(seatNumber);
  if (!screen || !match) return { show, error: 'Invalid seat number' };
  const rowIndex = match[1].split('').reduce((total, character) => total * 26 + character.charCodeAt(0) - 64, 0) - 1;
  const column = Number(match[2]);
  if (rowIndex < 0 || rowIndex >= screen.rows || column < 1 || column > screen.columns) return { show, error: 'Seat is outside this screen layout' };
  return { show, error: null };
}

export async function state(req: AuthRequest, res: Response) {
  const data = await Booking.find({ showtimeId: req.params.showtimeId }).lean();
  return res.json(data);
}

export async function hold(req: AuthRequest, res: Response) {
  try {
    const showtimeId = String(req.params.showtimeId);
    const { show, error } = await validateSeatForShowtime(showtimeId, req.body.seatNumber);
    if (error) return res.status(error === 'Showtime not found' ? 404 : 400).json({ message: error });
    if (!show) return res.status(404).json({ message: 'Showtime not found' });
    const result = await holdSeat(showtimeId, req.body.seatNumber, req.user!.id, show.price, req.body.seatType || 'standard');
    return res.status(201).json(result);
  } catch (e: any) {
    return res.status(409).json({ message: e.message });
  }
}

export async function confirm(req: AuthRequest, res: Response) {
  try {
    const showtimeId = String(req.params.showtimeId);
    const { error } = await validateSeatForShowtime(showtimeId, req.body.seatNumber);
    if (error) return res.status(error === 'Showtime not found' ? 404 : 400).json({ message: error });
    const result = await confirmBooking(showtimeId, req.body.seatNumber, req.user!.id);
    return res.json(result);
  } catch (e: any) {
    return res.status(409).json({ message: e.message });
  }
}

export async function release(req: AuthRequest, res: Response) {
  try {
    const showtimeId = String(req.params.showtimeId);
    const { error } = await validateSeatForShowtime(showtimeId, req.body.seatNumber);
    if (error) return res.status(error === 'Showtime not found' ? 404 : 400).json({ message: error });
    const result = await releaseSeat(showtimeId, req.body.seatNumber, req.user!.id);
    return res.json(result);
  } catch (e: any) {
    return res.status(409).json({ message: e.message });
  }
}

export async function mine(req: AuthRequest, res: Response) {
  return res.json(await Booking.find({ userId: req.user!.id, status: 'booked' }).populate({ path: 'showtimeId', populate: [{ path: 'movieId' }, { path: 'screenId' }] }).sort({ bookedAt: -1 }));
}

export async function all(_req: AuthRequest, res: Response) {
  return res.json(await Booking.find({ status: 'booked' }).populate('showtimeId userId').sort({ bookedAt: -1 }));
}
