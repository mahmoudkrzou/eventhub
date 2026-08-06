import 'dotenv/config';
import assert from 'node:assert/strict';
import {
  after,
  before,
  beforeEach,
  describe,
  it,
} from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import User from '../src/models/User.js';
import Venue from '../src/models/Venue.js';

const testDatabaseUri = process.env.MONGODB_TEST_URI;

if (
  !testDatabaseUri ||
  !testDatabaseUri.endsWith('/eventhub_test')
) {
  throw new Error(
    'MONGODB_TEST_URI must point to the eventhub_test database',
  );
}

const createFixture = async () => {
  const users = await User.create([
    {
      name: 'Test User One',
      email: 'test-one@example.com',
    },
    {
      name: 'Test User Two',
      email: 'test-two@example.com',
    },
  ]);

  const venue = await Venue.create({
    name: 'Test Venue',
    city: 'Amman',
    address: 'Test Address',
    capacity: 3,
  });

  const event = await Event.create({
    title: 'Test Event',
    description: 'An event created for integration testing.',
    startsAt: new Date(Date.now() + 86_400_000),
    price: 10,
    venue: venue._id,
    organizer: users[0]._id,
    categories: ['test'],
  });

  return {
    event,
    users,
    venue,
  };
};

before(async () => {
  await mongoose.connect(testDatabaseUri);

  await mongoose.connection.dropDatabase();

  await Promise.all([
    User.init(),
    Venue.init(),
    Event.init(),
    Registration.init(),
  ]);
});

beforeEach(async () => {
  await Registration.deleteMany();
  await Event.deleteMany();
  await Venue.deleteMany();
  await User.deleteMany();
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('General API behavior', () => {
  it('returns API health information', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    assert.equal(response.body.status, 'ok');
  });

  it('returns JSON for unknown routes', async () => {
    const response = await request(app)
      .get('/api/unknown')
      .expect(404);

    assert.equal(
      response.body.message,
      'Route not found: GET /api/unknown',
    );
  });

  it('rejects invalid event creation data', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({
        title: '',
        price: -1,
      })
      .expect(400);

    assert.equal(response.body.message, 'Validation failed');
    assert.ok(response.body.errors.length > 0);
  });
});

describe('Event registration', () => {
  it('creates a registration and rejects a duplicate', async () => {
    const { event, users } = await createFixture();

    await request(app)
      .post(`/api/events/${event._id}/register`)
      .send({
        user: users[1]._id.toString(),
        ticketCount: 1,
      })
      .expect(201);

    const duplicateResponse = await request(app)
      .post(`/api/events/${event._id}/register`)
      .send({
        user: users[1]._id.toString(),
        ticketCount: 1,
      })
      .expect(409);

    assert.equal(
      duplicateResponse.body.message,
      'User is already registered for this event',
    );

    assert.equal(
      await Registration.countDocuments(),
      1,
    );
  });

  it('rejects registrations exceeding venue capacity', async () => {
    const { event, users } = await createFixture();

    await request(app)
      .post(`/api/events/${event._id}/register`)
      .send({
        user: users[0]._id.toString(),
        ticketCount: 2,
      })
      .expect(201);

    const response = await request(app)
      .post(`/api/events/${event._id}/register`)
      .send({
        user: users[1]._id.toString(),
        ticketCount: 2,
      })
      .expect(409);

    assert.equal(
      response.body.message,
      'Only 1 tickets are available',
    );
  });

  it('deletes registrations when deleting an event', async () => {
    const { event, users } = await createFixture();

    await Registration.create({
      user: users[1]._id,
      event: event._id,
      ticketCount: 1,
    });

    await request(app)
      .delete(`/api/events/${event._id}`)
      .expect(200);

    assert.equal(
      await Event.countDocuments({
        _id: event._id,
      }),
      0,
    );

    assert.equal(
      await Registration.countDocuments({
        event: event._id,
      }),
      0,
    );
  });
});