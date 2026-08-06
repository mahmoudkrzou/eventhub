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







// Understand the Registration collection

// A user can attend many events, and an event can have many users:

// User 1 ──┐
// User 2 ──┼── Registration ── Event A
// User 3 ──┘

// User 1 ───── Registration ── Event B

// Each registration connects exactly one user to one event.

// We do not store attendee IDs inside Event because registrations have their own information:

// ticketCount
// createdAt
// Potential future waitlist status









// Why the compound unique index matters

// This index:

// registrationSchema.index(
//   { user: 1, event: 1 },
//   { unique: true },
// );

// does not mean users or events must individually be unique.

// It means the combination must be unique:

// User	Event	Allowed?
// Mahmoud	Node Workshop	Yes
// Mahmoud	Vue Conference	Yes
// Sarah	Node Workshop	Yes
// Mahmoud	Node Workshop	No—duplicate combination

// MongoDB enforces this constraint directly, which is explicitly required by the assignment.

// The separate { event: 1 } index improves queries that retrieve all registrations for one event. The compound index begins with user, so it is not ideal for an event-only query.