import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth';
import { create, list, remove, update } from '../controllers/crud.controller';
import { validate } from '../utils/validate';

function build(type: string) {
  const router = Router();
  router.get('/', list.bind(null, type));
  router.post('/',
    authenticate, requireRole('admin'),
    body().isObject(), validate, create.bind(null, type));
  router.put('/:id',
    authenticate, requireRole('admin'),
    body().isObject(), validate, update.bind(null, type));
  router.delete('/:id', authenticate, requireRole('admin'), remove.bind(null, type));
  return router;
}
export const movieRoutes = build('movies');
export const screenRoutes = build('screens');
export const showtimeRoutes = build('showtimes');
