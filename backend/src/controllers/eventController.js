import mongoose from 'mongoose';
import Event from '../models/Event.js';

const getEventById = async (request, response) => {
  const { id } = request.params;

  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findById(id)
    .select('-__v')
    .populate('venue', 'name city address capacity')
    .populate('organizer', 'name email');

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  response.status(200).json({
    data: event,
  });
};

export { getEventById };