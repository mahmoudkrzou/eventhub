import express from 'express';
import {
  getCurrentUser,
  login,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import { loginSchema } from '../validation/authValidation.js';

const router = express.Router();

router.post(
  '/login',
  validateBody(loginSchema),
  login,
);

router.get(
  '/me',
  authenticate,
  getCurrentUser,
);

export default router;