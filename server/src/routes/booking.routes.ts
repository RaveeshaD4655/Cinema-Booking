import { Router } from 'express';
import { body } from 'express-validator';
import { all, confirm, hold, mine, release, state } from '../controllers/booking.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../utils/validate';

const router = Router();
router.get('/user/me', authenticate, mine);
router.get('/admin/all', authenticate, requireRole('admin'), all);
router.get('/:showtimeId', authenticate, state);
router.post('/:showtimeId/hold', authenticate,
  body('seatNumber').matches(/^[A-Z]{1,2}\d{1,3}$/),
  validate, hold);
router.post('/:showtimeId/confirm', authenticate,
  body('seatNumber').matches(/^[A-Z]{1,2}\d{1,3}$/),
  validate, confirm);
router.post('/:showtimeId/release', authenticate,
  body('seatNumber').matches(/^[A-Z]{1,2}\d{1,3}$/),
  validate, release);
export default router;
