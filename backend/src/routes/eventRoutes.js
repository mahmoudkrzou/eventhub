import express from 'express';
import { deleteEvent, updateEvent, createEvent, getEvents, getEventById } from '../controllers/eventController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { createEventSchema } from '../validation/eventValidation.js';
import { getEventAttendees, registerForEvent } from '../controllers/registrationController.js';
import { createRegistrationSchema } from '../validation/registrationValidation.js';

const router = express.Router();



router.get('/', getEvents);


router.post(
  '/',
  validateBody(createEventSchema),
  createEvent,
);


router.post(
  '/:id/register',
  validateBody(createRegistrationSchema),
  registerForEvent,
);


router.get('/:id/attendees', getEventAttendees);


router.get('/:id', getEventById);


router.put(
  '/:id',
  validateBody(createEventSchema),
  updateEvent,
);


router.delete('/:id', deleteEvent);




export default router;