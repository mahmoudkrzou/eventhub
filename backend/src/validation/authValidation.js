import { z } from 'zod';

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please provide a valid email address')
      .transform((email) => email.toLowerCase()),
    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .max(128, 'Password cannot exceed 128 characters'),
  })
  .strict();

export { loginSchema };