import express from 'express';
import { updateEvent, createEvent, getEvents, getEventById } from '../controllers/eventController.js';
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



router.put(
  '/:id',
  validateBody(createEventSchema),
  updateEvent,
);




export default router;