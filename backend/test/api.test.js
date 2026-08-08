import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import User from '../src/models/User.js';
import Venue from '../src/models/Venue.js';
import { hashPassword } from '../src/utils/password.js';
import { createAccessToken } from '../src/utils/token.js';

const testDatabaseUri = process.env.MONGODB_TEST_URI;

if (
  !testDatabaseUri ||
  !testDatabaseUri.endsWith('/eventhub_test')
) {
  throw new Error(
    'MONGODB_TEST_URI must point to the eventhub_test database',
  );
}

const getAuthorizationHeader = (user) => {
  const accessToken = createAccessToken(user._id);

  return `Bearer ${accessToken}`;
};

const createFixture = async () => {

  const password = 'TestPassword123!';
  const passwordHash = await hashPassword(password);

  const users = await User.create([
    {
      name: 'Test User One',
      email: 'test-one@example.com',
      passwordHash,
    },
    {
      name: 'Test User Two',
      email: 'test-two@example.com',
      passwordHash,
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
    password,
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
    const { users } = await createFixture();

    const response = await request(app)
      .post('/api/events')
      .set(
        'Authorization',
        getAuthorizationHeader(users[0]),
      )
      .send({
        title: '',
        price: -1,
      })
      .expect(400);

    assert.equal(
      response.body.message,
      'Validation failed',
    );

    assert.ok(response.body.errors.length > 0);
  });

  it('uses MongoDB text search when Elasticsearch is disabled', async () => {
    await createFixture();

    const response = await request(app)
      .get('/api/events')
      .query({
        q: 'integration',
      })
      .expect(200);

    assert.equal(response.body.pagination.total, 1);
    assert.equal(response.body.data.length, 1);
    assert.equal(
      response.body.data[0].title,
      'Test Event',
    );
  });


});

describe('Authentication', () => {

  it('returns the authenticated user', async () => {
    const { users } = await createFixture();

    const response = await request(app)
      .get('/api/auth/me')
      .set(
        'Authorization',
        getAuthorizationHeader(users[0]),
      )
      .expect(200);

    assert.equal(
      response.body.data.user._id,
      users[0]._id.toString(),
    );

    assert.equal(
      response.body.data.user.email,
      users[0].email,
    );

    assert.equal(
      response.body.data.user.passwordHash,
      undefined,
    );
  });

  it('logs in with valid credentials', async () => {
    const { password, users } = await createFixture();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: users[0].email,
        password,
      })
      .expect(200);

    assert.equal(response.body.data.tokenType, 'Bearer');
    assert.equal(
      response.body.data.user._id,
      users[0]._id.toString(),
    );
    assert.equal(
      response.body.data.user.email,
      users[0].email,
    );
    assert.ok(response.body.data.accessToken);
    assert.equal(
      response.body.data.user.passwordHash,
      undefined,
    );
  });

  it('rejects invalid credentials', async () => {
    const { users } = await createFixture();

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: users[0].email,
        password: 'WrongPassword123!',
      })
      .expect(401);

    assert.equal(
      response.body.message,
      'Invalid email or password',
    );
  });
});

describe('Authorization', () => {
  it('rejects a protected request without a token', async () => {
    const { event } = await createFixture();

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .expect(401);

    assert.equal(
      response.body.message,
      'Authentication is required',
    );
  });

  it('rejects an invalid access token', async () => {
    const { event } = await createFixture();

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set(
        'Authorization',
        'Bearer invalid-token',
      )
      .expect(401);

    assert.equal(
      response.body.message,
      'Invalid or expired access token',
    );
  });

  it('prevents another user from deleting an event', async () => {
    const { event, users } = await createFixture();

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set(
        'Authorization',
        getAuthorizationHeader(users[1]),
      )
      .expect(403);

    assert.equal(
      response.body.message,
      'Only the event organizer can perform this action',
    );

    assert.ok(await Event.exists({ _id: event._id }));
  });

  it('uses the authenticated user as the organizer', async () => {
    const { users, venue } = await createFixture();

    const response = await request(app)
      .post('/api/events')
      .set(
        'Authorization',
        getAuthorizationHeader(users[1]),
      )
      .send({
        title: 'Authenticated Event',
        description:
          'An event created by an authenticated user.',
        startsAt: new Date(
          Date.now() + 172_800_000,
        ).toISOString(),
        price: 5,
        venue: venue._id.toString(),
        categories: ['authentication'],
      })
      .expect(201);

    assert.equal(
      response.body.data.organizer._id,
      users[1]._id.toString(),
    );
  });
});

describe('Event registration', () => {
  it('creates a registration and rejects a duplicate', async () => {
    const { event, users } = await createFixture();

    await request(app)
      .post(`/api/events/${event._id}/register`)
      .set(
        'Authorization',
        getAuthorizationHeader(users[1]),
      )
      .send({
        ticketCount: 1,
      })
      .expect(201);

    const duplicateResponse = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set(
        'Authorization',
        getAuthorizationHeader(users[1]),
      )
      .send({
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
      .set(
        'Authorization',
        getAuthorizationHeader(users[0]),
      )
      .send({
        ticketCount: 2,
      })
      .expect(201);

    const response = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set(
        'Authorization',
        getAuthorizationHeader(users[1]),
      )
      .send({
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
      .set(
        'Authorization',
        getAuthorizationHeader(users[0]),
      )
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