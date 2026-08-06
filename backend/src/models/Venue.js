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
