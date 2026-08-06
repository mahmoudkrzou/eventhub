import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Registration user is required'],
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Registration event is required'],
  },
  ticketCount: {
    type: Number,
    required: [true, 'Ticket count is required'],
    min: [1, 'Ticket count must be at least 1'],
    validate: {
      validator: Number.isInteger,
      message: 'Ticket count must be a whole number',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

registrationSchema.index(
  {
    user: 1,
    event: 1,
  },
  {
    unique: true,
  },
);

registrationSchema.index({
  event: 1,
});

const Registration = mongoose.model(
  'Registration',
  registrationSchema,
);

export default Registration;
