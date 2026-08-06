import mongoose from 'mongoose';
import { z } from 'zod';

const objectId = (fieldName) =>
  z.string().refine(
    (value) => mongoose.isValidObjectId(value),
    {
      message: `${fieldName} must be a valid MongoDB ID`,
    },
  );

export { objectId };