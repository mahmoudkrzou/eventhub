import { z } from 'zod';
import { objectId } from './commonValidation.js';

const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .max(200, 'Title cannot exceed 200 characters'),

    description: z
      .string()
      .trim()
      .min(1, 'Description is required')
      .max(
        2000,
        'Description cannot exceed 2000 characters',
      ),

    startsAt: z
      .string()
      .datetime({
        offset: true,
        message:
          'startsAt must be a valid ISO date and time',
      })
      .transform((value) => new Date(value)),

    price: z
      .number()
      .min(0, 'Price cannot be negative'),

    venue: objectId('Venue'),

    categories: z
      .array(
        z
          .string()
          .trim()
          .min(
            1,
            'Categories cannot contain empty values',
          ),
      )
      .min(1, 'At least one category is required')
      .transform((categories) => [
        ...new Set(
          categories.map((category) =>
            category.toLowerCase(),
          ),
        ),
      ]),
  })
  .strict();

export { createEventSchema };