import 'dotenv/config';
import mongoose from 'mongoose';
import connectDatabase from '../config/database.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import Venue from '../models/Venue.js';
import { hashPassword } from '../utils/password.js';
import { rebuildEventSearchIndex } from '../services/eventSearchService.js';

const daysFromNow = (days, hour) => {
  const date = new Date();

  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);

  return date;
};

const clearDatabase = async () => {
  await Registration.deleteMany();
  await Event.deleteMany();
  await Venue.deleteMany();
  await User.deleteMany();
};

const seedDatabase = async () => {
  try {
    await connectDatabase();

    await clearDatabase();

    const demoPassword = 'EventHub123!';

    const [
      ahmadPasswordHash,
      linaPasswordHash,
      omarPasswordHash,
    ] = await Promise.all([
      hashPassword(demoPassword),
      hashPassword(demoPassword),
      hashPassword(demoPassword),
    ]);

    const users = await User.create([
      {
        name: 'Ahmad Khalil',
        email: 'ahmad@example.com',
        passwordHash: ahmadPasswordHash,
      },
      {
        name: 'Lina Haddad',
        email: 'lina@example.com',
        passwordHash: linaPasswordHash,
      },
      {
        name: 'Omar Nasser',
        email: 'omar@example.com',
        passwordHash: omarPasswordHash,
      },
    ]);

    const venues = await Venue.create([
      {
        name: 'Amman Tech Hub',
        city: 'Amman',
        address: 'King Hussein Business Park',
        capacity: 80,
      },
      {
        name: 'Jordan Cultural Center',
        city: 'Amman',
        address: 'Jabal Amman',
        capacity: 150,
      },
      {
        name: 'Irbid Workshop Lab',
        city: 'Irbid',
        address: 'University Street',
        capacity: 30,
      },
    ]);

    const [ahmad, lina, omar] = users;
    const [techHub, culturalCenter, workshopLab] = venues;

    const events = await Event.create([
      {
        title: 'Node.js Backend Workshop',
        description:
          'A practical introduction to building REST APIs with Node.js and Express.',
        startsAt: daysFromNow(7, 18),
        price: 15,
        venue: techHub._id,
        organizer: ahmad._id,
        categories: ['technology', 'workshop'],
      },
      {
        title: 'Vue 3 Community Meetup',
        description:
          'An evening meetup covering Vue components, routing, and application state.',
        startsAt: daysFromNow(14, 19),
        price: 0,
        venue: techHub._id,
        organizer: lina._id,
        categories: ['technology', 'meetup'],
      },
      {
        title: 'Jordan Startup Networking Night',
        description:
          'Meet local founders, developers, and technology professionals.',
        startsAt: daysFromNow(21, 18),
        price: 10,
        venue: culturalCenter._id,
        organizer: omar._id,
        categories: ['business', 'networking'],
      },
      {
        title: 'Introduction to MongoDB',
        description:
          'A hands-on workshop about documents, collections, queries, and indexes.',
        startsAt: daysFromNow(28, 17),
        price: 12,
        venue: workshopLab._id,
        organizer: ahmad._id,
        categories: ['technology', 'database', 'workshop'],
      },
    ]);

    const [nodeWorkshop, vueMeetup, networkingNight] = events;

    await Registration.create([
      {
        user: lina._id,
        event: nodeWorkshop._id,
        ticketCount: 2,
      },
      {
        user: omar._id,
        event: nodeWorkshop._id,
        ticketCount: 1,
      },
      {
        user: ahmad._id,
        event: vueMeetup._id,
        ticketCount: 1,
      },
      {
        user: lina._id,
        event: networkingNight._id,
        ticketCount: 3,
      },
    ]);

    const searchResult = await rebuildEventSearchIndex();

    console.log(
      `Indexed ${searchResult.indexedEvents} events for search`,
    );

    console.log('Database seeded successfully');
    console.log(
      `Created ${users.length} users, ${venues.length} venues, ` +
        `${events.length} events, and 4 registrations`,
    );
  } catch (error) {
    console.error(`Database seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();