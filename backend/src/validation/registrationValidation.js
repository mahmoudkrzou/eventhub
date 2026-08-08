import { z } from 'zod';

const createRegistrationSchema = z
  .object({
    ticketCount: z
      .number()
      .int('Ticket count must be a whole number')
      .min(1, 'Ticket count must be at least 1'),
  })
  .strict();

export { createRegistrationSchema };