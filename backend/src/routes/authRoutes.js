import express from 'express';
import { login } from '../controllers/authController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { loginSchema } from '../validation/authValidation.js';

const router = express.Router();

router.post(
  '/login',
  validateBody(loginSchema),
  login,
);

export default router;