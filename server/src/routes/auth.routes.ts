import { Router } from 'express';
import { body } from 'express-validator';
import { login, register } from '../controllers/auth.controller';
import { validate } from '../utils/validate';

const router = Router();
router.post('/register',
  body('name').isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  validate, register);
router.post('/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  validate, login);
export default router;
