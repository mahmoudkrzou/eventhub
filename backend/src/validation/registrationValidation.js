import { z } from 'zod';
import { objectId } from './commonValidation.js';

const createRegistrationSchema = z
  .object({
    user: objectId('User'),

    ticketCount: z
      .number()
      .int('Ticket count must be a whole number')
      .min(1, 'Ticket count must be at least 1'),
  })
  .strict();

export { createRegistrationSchema };