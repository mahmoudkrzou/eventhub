import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Venue from '../models/Venue.js';
import {
  indexEventForSearch,
  removeEventFromSearch,
  searchEventIds,
} from '../services/eventSearchService.js';

const synchronizeEventSearch = async (event) => {
  try {
    await indexEventForSearch(event);
  } catch (error) {
    console.warn(
      `Event ${event._id} saved in MongoDB but could not be indexed: ${error.message}`,
    );
  }
};

const removeSynchronizedEvent = async (eventId) => {
  try {
    await removeEventFromSearch(eventId);
  } catch (error) {
    console.warn(
      `Event ${eventId} deleted from MongoDB but could not be removed from Elasticsearch: ${error.message}`,
    );
  }
};

const deleteEvent = async (request, response) => {
  const event = request.event;

  const registrationResult =
    await Registration.deleteMany({
      event: event._id,
    });

  await event.deleteOne();

  await removeSynchronizedEvent(event._id);

  response.status(200).json({
    message: 'Event deleted successfully',
    deletedRegistrations:
      registrationResult.deletedCount,
  });
};

const updateEvent = async (request, response) => {
  const event = request.event;
  const { venue } = request.body;

  const venueExists = await Venue.exists({
    _id: venue,
  });

  if (!venueExists) {
    const error = new Error('Venue not found');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(event, request.body);

  await event.save();

  const populatedEvent = await Event.findById(event._id)
    .select('-__v')
    .populate(
      'venue',
      'name city address capacity',
    )
    .populate('organizer', 'name email');

    await synchronizeEventSearch(populatedEvent);

    response.status(200).json({
      data: populatedEvent,
  });
};

const createEvent = async (request, response) => {
  const {
    title,
    description,
    startsAt,
    price,
    venue,
    categories,
  } = request.body;

  const venueExists = await Venue.exists({
    _id: venue,
  });

  if (!venueExists) {
    const error = new Error('Venue not found');
    error.statusCode = 404;
    throw error;
  }

  const event = await Event.create({
    title,
    description,
    startsAt,
    price,
    venue,
    organizer: request.auth.userId,
    categories,
  });

  const populatedEvent = await Event.findById(event._id)
    .select('-__v')
    .populate(
      'venue',
      'name city address capacity',
    )
    .populate('organizer', 'name email');

  await synchronizeEventSearch(populatedEvent);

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
    const error = new Error(
      'Page must be a positive integer',
    );

    error.statusCode = 400;
    throw error;
  }

  if (
    !Number.isInteger(size) ||
    size < 1 ||
    size > 50
  ) {
    const error = new Error(
      'Size must be an integer between 1 and 50',
    );

    error.statusCode = 400;
    throw error;
  }

  const searchQuery = q?.trim();

  if (searchQuery) {
    try {
      const searchResult = await searchEventIds({
        query: searchQuery,
        city,
        category,
        page,
        size,
      });

      if (searchResult) {
        const unorderedEvents = await Event.find({
          _id: {
            $in: searchResult.eventIds,
          },
        })
          .select('-__v')
          .populate(
            'venue',
            'name city address capacity',
          )
          .populate('organizer', 'name email');

        const eventsById = new Map(
          unorderedEvents.map((event) => [
            event._id.toString(),
            event,
          ]),
        );

        const events = searchResult.eventIds
          .map((eventId) =>
            eventsById.get(eventId),
          )
          .filter(Boolean);

        if (
          events.length !==
          searchResult.eventIds.length
        ) {
          throw new Error(
            'Elasticsearch index is out of sync with MongoDB',
          );
        }

        return response.status(200).json({
          data: events,
          pagination: {
            page,
            size,
            total: searchResult.total,
            totalPages: Math.ceil(
              searchResult.total / size,
            ),
          },
        });
      }
    } catch (error) {
      console.warn(
        `Elasticsearch search failed; using MongoDB fallback: ${error.message}`,
      );
    }
  }

  const eventFilter = {};

  if (request.query.q?.trim()) {
    eventFilter.$text = {
      $search: request.query.q.trim(),
    };
  }

  if (category?.trim()) {
    eventFilter.categories = category
      .trim()
      .toLowerCase();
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
      .populate(
        'venue',
        'name city address capacity',
      )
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
    .populate(
      'venue',
      'name city address capacity',
    )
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

export {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
};