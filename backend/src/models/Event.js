import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Event title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true,
    maxlength: [2000, 'Event description cannot exceed 2000 characters'],
  },
  startsAt: {
    type: Date,
    required: [true, 'Event start date is required'],
  },
  price: {
    type: Number,
    required: [true, 'Event price is required'],
    min: [0, 'Event price cannot be negative'],
  },
  venue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    required: [true, 'Event venue is required'],
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Event organizer is required'],
  },
  categories: {
    type: [String],
    default: [],
  },
});

eventSchema.index({
  title: 'text',
  description: 'text',
});

const Event = mongoose.model('Event', eventSchema);

export default Event;
