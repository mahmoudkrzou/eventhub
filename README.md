# EventHub

EventHub is a full-stack events application built for the Scigeniq
Full-Stack Developer take-home task.

Users can browse and search events, filter them by city or category, view event
details and attendees, authenticate using seeded accounts, register for
available tickets, and create new events.

## Technology Stack

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- Zod
- JSON Web Tokens
- bcryptjs
- Supertest
- Node.js test runner

### Frontend

- Vue 3
- Vue Router
- Vite
- ESLint
- Oxlint
- Prettier

### Development environment

- Docker Compose for MongoDB
- Node.js 24, specified by `.nvmrc`

## Implemented Features

- Seeded users, venues, events, and registrations
- Event list with pagination
- Text search across event titles and descriptions
- City and category filters
- Populated event, venue, and organizer details
- Event creation and validation
- Event update and deletion API endpoints
- Deletion of registrations when an event is deleted
- JWT login and authenticated-session restoration
- Secure password hashing with bcryptjs
- Bearer-token authentication for protected endpoints
- Organizer-only event updates and deletion
- Event registration with configurable ticket count
- Duplicate-registration prevention
- Venue-capacity enforcement
- Event attendee lists
- Top venues aggregation endpoint
- Consistent JSON API errors
- Backend integration tests

JWT authentication was implemented as an optional extension. Elasticsearch is
not currently implemented; MongoDB text search is used for event search.

## Prerequisites

Install the following tools:

- Git
- Docker with Docker Compose
- NVM
- Node.js 24

The project includes an `.nvmrc` file. From the repository root, run:

```bash
nvm install
nvm use
```

Confirm the Node.js version:

```bash
node --version
```

## Installation

Clone the public repository and enter it:

```bash
git clone https://github.com/mahmoudkrzou/eventhub.git
cd eventhub
```

Start MongoDB:

```bash
docker compose up --detach
```

Confirm that MongoDB is running:

```bash
docker compose ps
```

Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Generate a random JWT secret:

```bash
openssl rand -hex 32
```

Copy the generated value into `backend/.env` as `JWT_SECRET`. Do not use the
placeholder secret outside local development.

Install the backend dependencies:

```bash
cd backend
npm ci
```

Seed the database:

```bash
npm run seed
```

Start the backend development server:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000/api
```

Open another terminal and return to the repository root. Create the frontend
environment file:

```bash
cp frontend/.env.example frontend/.env.local
```

Install the frontend dependencies:

```bash
cd frontend
npm ci
```

Start the frontend:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## Seeded Users

The seed script creates these development accounts:

| Name | Email | Password |
|---|---|---|
| Ahmad Khalil | `ahmad@example.com` | `EventHub123!` |
| Lina Haddad | `lina@example.com` | `EventHub123!` |
| Omar Nasser | `omar@example.com` | `EventHub123!` |

These credentials are development seed data only. Passwords are stored in
MongoDB as bcrypt hashes, not as plain text.

Use the login page to authenticate as one of these users. The authenticated
user becomes the organizer of events they create and the owner of registrations
they submit.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Retrieve the authenticated user |
| GET | `/api/health` | Check API health |
| GET | `/api/events` | List, search, filter, and paginate events |
| GET | `/api/events/:id` | Retrieve one event |
| POST | `/api/events` | Create an event as the authenticated organizer |
| PUT | `/api/events/:id` | Update an event as its organizer |
| DELETE | `/api/events/:id` | Delete an owned event and its registrations |
| POST | `/api/events/:id/register` | Register the authenticated user |
| GET | `/api/events/:id/attendees` | List an event’s attendees |
| GET | `/api/users` | List seeded users |
| GET | `/api/venues` | List venues |
| GET | `/api/stats/top-venues` | Rank venues by registrations |

Event listing, details, attendees, venues, users, health, and statistics are
public. Event creation, update, deletion, registration, and `/api/auth/me`
require an `Authorization: Bearer <token>` header. Event updates and deletion
also require the authenticated user to own the event.

### Event list parameters

`GET /api/events` supports:

| Parameter | Description |
|---|---|
| `q` | Search the event title and description |
| `city` | Filter by venue city |
| `category` | Filter by event category |
| `page` | Positive page number |
| `size` | Page size from 1 to 50 |

Example:

```text
GET /api/events?q=workshop&city=Amman&category=technology&page=1&size=10
```

## Testing

MongoDB must be running before executing the backend integration tests:

```bash
docker compose up --detach
cd backend
npm test
```

The tests use the separate `eventhub_test` database and do not modify the
development database.

Run the frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Project Structure

```text
eventhub/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   └── validation/
│   └── test/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── router/
│       ├── services/
│       └── views/
├── docker-compose.yml
├── NOTES.md
└── README.md
```

## Stopping the Application

Stop the backend and frontend development servers with `Ctrl+C`.

Stop MongoDB while preserving its data:

```bash
docker compose stop
```

Start it again later:

```bash
docker compose up --detach
```

To stop and remove the container while preserving the named volume:

```bash
docker compose down
```
