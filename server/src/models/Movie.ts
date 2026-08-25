import { Schema, model } from 'mongoose';

const movieSchema = new Schema({
  title: { type: String, required: true, trim: true },
  genre: { type: String, required: true, trim: true },
  duration: { type: Number, required: true, min: 1 },
  description: { type: String, required: true },
  posterUrl: { type: String, default: '' },
  ageRating: { type: String, required: true },
  releaseDate: { type: Date }
}, { timestamps: true });

export const Movie = model('Movie', movieSchema);
