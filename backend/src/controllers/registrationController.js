import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';





const getEventAttendees = async (request, response) => {
  const { id: eventId } = request.params;

  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const eventExists = await Event.exists({
    _id: eventId,
  });

  if (!eventExists) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  const registrations = await Registration.find({
    event: eventId,
  })
    .select('user ticketCount createdAt')
    .populate('user', 'name email')
    .sort({ createdAt: 1 });

  response.status(200).json({
    data: registrations,
  });
};






const registerForEvent = async (request, response) => {
  const { id: eventId } = request.params;
  const {
    user: userId,
    ticketCount,
  } = request.body;

  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findById(eventId).populate(
    'venue',
    'capacity',
  );

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  if (!event.venue) {
    const error = new Error('Event venue not found');
    error.statusCode = 404;
    throw error;
  }

  const userExists = await User.exists({
    _id: userId,
  });

  if (!userExists) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const duplicateRegistration = await Registration.exists({
    user: userId,
    event: eventId,
  });

  if (duplicateRegistration) {
    const error = new Error(
      'User is already registered for this event',
    );
    error.statusCode = 409;
    throw error;
  }

  const [registrationTotals] = await Registration.aggregate([
    {
      $match: {
        event: event._id,
      },
    },
    {
      $group: {
        _id: null,
        totalTickets: {
          $sum: '$ticketCount',
        },
      },
    },
  ]);

  const registeredTickets =
    registrationTotals?.totalTickets ?? 0;

  const availableTickets =
    event.venue.capacity - registeredTickets;

  if (ticketCount > availableTickets) {
    const error = new Error(
      `Only ${Math.max(availableTickets, 0)} tickets are available`,
    );
    error.statusCode = 409;
    throw error;
  }

  let registration;

  try {
    registration = await Registration.create({
      user: userId,
      event: eventId,
      ticketCount,
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error(
        'User is already registered for this event',
      );

      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }

  const populatedRegistration =
    await Registration.findById(registration._id)
      .select('-__v')
      .populate('user', 'name email');

  response.status(201).json({
    data: populatedRegistration,
  });
};





export { getEventAttendees, registerForEvent };