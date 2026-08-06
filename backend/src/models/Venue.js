import mongoose from 'mongoose';

const venueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Venue name is required'],
    trim: true,
    maxlength: [150, 'Venue name cannot exceed 150 characters'],
  },
  city: {
    type: String,
    required: [true, 'Venue city is required'],
    trim: true,
    maxlength: [100, 'City cannot exceed 100 characters'],
  },
  address: {
    type: String,
    required: [true, 'Venue address is required'],
    trim: true,
    maxlength: [250, 'Address cannot exceed 250 characters'],
  },
  capacity: {
    type: Number,
    required: [true, 'Venue capacity is required'],
    min: [1, 'Venue capacity must be at least 1'],
    validate: {
      validator: Number.isInteger,
      message: 'Venue capacity must be a whole number',
    },
  },
});

const Venue = mongoose.model('Venue', venueSchema);

export default Venue;




// Why validate capacity?

// A capacity must be:

// Present
// Numeric
// At least 1
// A whole number

// Without Number.isInteger, Mongoose would accept something like:

// 25.5 attendees

// That does not make sense for ticket capacity.

// The brief says an event has no capacity of its own. Its maximum attendance comes from:

// Event → Venue reference → Venue capacity