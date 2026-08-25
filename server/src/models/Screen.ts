import { Schema, model } from 'mongoose';

const screenSchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  rows: { type: Number, required: true, min: 1, max: 30 },
  columns: { type: Number, required: true, min: 1, max: 40 },
  capacity: { type: Number, required: true }
}, { timestamps: true });

export const Screen = model('Screen', screenSchema);
