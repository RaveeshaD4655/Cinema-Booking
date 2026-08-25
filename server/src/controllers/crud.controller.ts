import { Request, Response } from 'express';
import { Movie } from '../models/Movie';
import { Screen } from '../models/Screen';
import { Showtime } from '../models/Showtime';

function modelFor(type: string) {
  return type === 'movies' ? Movie : type === 'screens' ? Screen : Showtime;
}

export async function list(type: string, _req: Request, res: Response) {
  const Model: any = modelFor(type);
  let query = Model.find().sort({ createdAt: -1 });
  if (type === 'showtimes') query = query.populate('movieId screenId');
  const data = await query;
  return res.json(data);
}

export async function create(type: string, req: Request, res: Response) {
  const Model: any = modelFor(type);
  const data = await Model.create(req.body);
  return res.status(201).json(data);
}

export async function update(type: string, req: Request, res: Response) {
  const Model: any = modelFor(type);
  const data = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) return res.status(404).json({ message: 'Not found' });
  return res.json(data);
}

export async function remove(type: string, req: Request, res: Response) {
  const Model: any = modelFor(type);
  const data = await Model.findByIdAndDelete(req.params.id);
  if (!data) return res.status(404).json({ message: 'Not found' });
  return res.status(204).send();
}
