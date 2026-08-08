import express from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
} from '../controllers/eventController.js';
import {
  getEventAttendees,
  registerForEvent,
} from '../controllers/registrationController.js';
import {
  authenticate,
  authorizeEventOrganizer,
} from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import { createEventSchema } from '../validation/eventValidation.js';
import { createRegistrationSchema } from '../validation/registrationValidation.js';

const router = express.Router();

router.get('/', getEvents);

router.post(
  '/',
  authenticate,
  validateBody(createEventSchema),
  createEvent,
);

router.post(
  '/:id/register',
  authenticate,
  validateBody(createRegistrationSchema),
  registerForEvent,
);

router.get('/:id/attendees', getEventAttendees);

router.get('/:id', getEventById);

router.put(
  '/:id',
  authenticate,
  authorizeEventOrganizer,
  validateBody(createEventSchema),
  updateEvent,
);

router.delete(
  '/:id',
  authenticate,
  authorizeEventOrganizer,
  deleteEvent,
);

export default router;