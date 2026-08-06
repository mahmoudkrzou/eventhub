import express from 'express';
import { createEvent, getEventById, getEvents } from '../controllers/eventController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { createEventSchema } from '../validation/eventValidation.js';

const router = express.Router();

router.get('/', getEvents);

router.post(
  '/',
  validateBody(createEventSchema),
  createEvent,
);

router.get('/:id', getEventById);

export default router;