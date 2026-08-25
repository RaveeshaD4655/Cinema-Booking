import { Schema, model } from 'mongoose';

const showtimeSchema = new Schema({
  movieId: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  screenId: { type: Schema.Types.ObjectId, ref: 'Screen', required: true },
  startTime: { type: Date, required: true },
  price: { type: Number, required: true, min: 0 }
}, { timestamps: true });

export const Showtime = model('Showtime', showtimeSchema);
