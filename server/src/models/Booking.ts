import { Schema, model } from 'mongoose';

const bookingSchema = new Schema({
  showtimeId: { type: Schema.Types.ObjectId, ref: 'Showtime', required: true },
  seatNumber: { type: String, required: true },
  status: { type: String, enum: ['available', 'held', 'booked'], default: 'available' },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  heldAt: Date,
  bookedAt: Date,
  price: { type: Number, required: true, min: 0 }
}, { timestamps: true });

bookingSchema.index({ showtimeId: 1, seatNumber: 1 }, { unique: true });

export const Booking = model('Booking', bookingSchema);
