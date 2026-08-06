import mongoose from 'mongoose';
import { z } from 'zod';

const objectId = (fieldName) =>
  z.string().refine(
    (value) => mongoose.isValidObjectId(value),
    {
      message: `${fieldName} must be a valid MongoDB ID`,
    },
  );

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
        message: 'startsAt must be a valid ISO date and time',
      })
      .transform((value) => new Date(value)),

    price: z
      .number()
      .min(0, 'Price cannot be negative'),

    venue: objectId('Venue'),

    organizer: objectId('Organizer'),

    categories: z
      .array(
        z
          .string()
          .trim()
          .min(1, 'Categories cannot contain empty values'),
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