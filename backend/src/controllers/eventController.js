import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Venue from '../models/Venue.js';
import User from '../models/User.js';
import Registration from '../models/Registration.js';







const deleteEvent = async (request, response) => {
  const { id } = request.params;

  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findById(id);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  const registrationResult = await Registration.deleteMany({
    event: id,
  });

  await event.deleteOne();

  response.status(200).json({
    message: 'Event deleted successfully',
    deletedRegistrations: registrationResult.deletedCount,
  });
};








const updateEvent = async (request, response) => {
  const { id } = request.params;

  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const eventExists = await Event.exists({
    _id: id,
  });

  if (!eventExists) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  const {
    venue,
    organizer,
  } = request.body;

  const [venueExists, organizerExists] = await Promise.all([
    Venue.exists({ _id: venue }),
    User.exists({ _id: organizer }),
  ]);

  if (!venueExists) {
    const error = new Error('Venue not found');
    error.statusCode = 404;
    throw error;
  }

  if (!organizerExists) {
    const error = new Error('Organizer not found');
    error.statusCode = 404;
    throw error;
  }

  const updatedEvent = await Event.findByIdAndUpdate(
    id,
    request.body,
    {
      new: true,
      runValidators: true,
    },
  )
    .select('-__v')
    .populate('venue', 'name city address capacity')
    .populate('organizer', 'name email');

  response.status(200).json({
    data: updatedEvent,
  });
};






const createEvent = async (request, response) => {
  const {
    title,
    description,
    startsAt,
    price,
    venue,
    organizer,
    categories,
  } = request.body;

  const [venueExists, organizerExists] = await Promise.all([
    Venue.exists({ _id: venue }),
    User.exists({ _id: organizer }),
  ]);

  if (!venueExists) {
    const error = new Error('Venue not found');
    error.statusCode = 404;
    throw error;
  }

  if (!organizerExists) {
    const error = new Error('Organizer not found');
    error.statusCode = 404;
    throw error;
  }

  const event = await Event.create({
    title,
    description,
    startsAt,
    price,
    venue,
    organizer,
    categories,
  });

  const populatedEvent = await Event.findById(event._id)
    .select('-__v')
    .populate('venue', 'name city address capacity')
    .populate('organizer', 'name email');

  response.status(201).json({
    data: populatedEvent,
  });
};







const getEvents = async (request, response) => {

  const {
    q,
    city,
    category,
    page: pageQuery = '1',
    size: sizeQuery = '10',
  } = request.query;

  const page = Number(pageQuery);
  const size = Number(sizeQuery);

  if (!Number.isInteger(page) || page < 1) {
    const error = new Error('Page must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(size) || size < 1 || size > 50) {
    const error = new Error(
      'Size must be an integer between 1 and 50',
    );
    error.statusCode = 400;
    throw error;
  }

  const eventFilter = {};

  if (q?.trim()) {
    eventFilter.$text = {
      $search: q.trim(),
    };
  }

  if (category?.trim()) {
    eventFilter.categories = category.trim().toLowerCase();
  }

  if (city?.trim()) {
    const venueIds = await Venue.find({
      city: city.trim(),
    }).distinct('_id');

    eventFilter.venue = {
      $in: venueIds,
    };
  }

  const skip = (page - 1) * size;

  const [events, total] = await Promise.all([
    Event.find(eventFilter)
      .select('-__v')
      .populate('venue', 'name city address capacity')
      .populate('organizer', 'name email')
      .sort({ startsAt: 1 })
      .skip(skip)
      .limit(size),
    Event.countDocuments(eventFilter),
  ]);

  response.status(200).json({
    data: events,
    pagination: {
      page,
      size,
      total,
      totalPages: Math.ceil(total / size),
    },
  });
};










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





export { deleteEvent, updateEvent, createEvent, getEvents, getEventById };