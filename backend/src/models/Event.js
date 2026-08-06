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





// Understand references

// We will not copy the entire venue and organizer into an event. Instead, the event stores their MongoDB _id values:

// Event
// ├── venue ──────► Venue
// └── organizer ──► User

// This avoids duplicating venue/user data. If a venue’s address changes, it only needs to be updated in one document.

// Mongoose’s populate() will later follow these references and return full venue and organizer details.







// Important decisions
// ObjectId

// MongoDB identifies each document using an ObjectId, for example:

// 6894cb0aa03a5cae81ab1234

// The venue and organizer fields store IDs like this.

// ref

// This tells Mongoose which model the ID points to:

// ref: 'Venue'

// The spelling must match:

// mongoose.model('Venue', venueSchema)
// Categories

// Categories are embedded as strings:

// ['technology', 'workshop']

// They belong directly to one event, are small, and don’t need their own collection.

// Text index

// This index supports MongoDB text search across both:

// title
// description

// Later, GET /api/events?q=... can use $text. We will explain this choice in NOTES.md.