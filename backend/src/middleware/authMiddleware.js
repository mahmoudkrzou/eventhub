import mongoose from 'mongoose';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { verifyAccessToken } from '../utils/token.js';

const createAuthenticationError = () => {
  const error = new Error(
    'Authentication is required',
  );

  error.statusCode = 401;

  return error;
};

const authenticate = async (request, response, next) => {
  const authorizationHeader =
    request.get('authorization');

  const bearerMatch = authorizationHeader?.match(
    /^Bearer\s+(.+)$/i,
  );

  if (!bearerMatch) {
    throw createAuthenticationError();
  }

  const token = bearerMatch[1].trim();

  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    const authenticationErrorNames = [
      'JsonWebTokenError',
      'TokenExpiredError',
      'NotBeforeError',
    ];

    if (authenticationErrorNames.includes(error.name)) {
      const authenticationError = new Error(
        'Invalid or expired access token',
      );

      authenticationError.statusCode = 401;
      throw authenticationError;
    }

    throw error;
  }

  if (
    !payload.sub ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    const error = new Error(
      'Invalid or expired access token',
    );

    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(payload.sub).select(
    '_id name email',
  );

  if (!user) {
    throw createAuthenticationError();
  }

  request.auth = {
    user,
    userId: user._id,
  };

  next();
};

const authorizeEventOrganizer = async (
  request,
  response,
  next,
) => {
  const { id: eventId } = request.params;

  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  if (!event.organizer.equals(request.auth.userId)) {
    const error = new Error(
      'Only the event organizer can perform this action',
    );

    error.statusCode = 403;
    throw error;
  }

  request.event = event;

  next();
};

export { authenticate, authorizeEventOrganizer };