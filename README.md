# EventHub

EventHub is a full-stack events application built for the Scigeniq
Full-Stack Developer take-home task.

Users can browse and search events, filter them by city or category, view event
details and attendees, select a seeded user, register for available tickets,
and create new events.

## Technology Stack

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- Zod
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
- User selection through a “Logged in as” dropdown
- Event registration with configurable ticket count
- Duplicate-registration prevention
- Venue-capacity enforcement
- Event attendee lists
- Top venues aggregation endpoint
- Consistent JSON API errors
- Backend integration tests

Elasticsearch and JWT authentication were optional parts of the task and were
not implemented. MongoDB text search is used for the required event search.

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
git clone <repository-url>
cd eventhub
```

Replace `<repository-url>` with the URL of this repository.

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

The seed script creates these users:

- Ahmad Khalil
- Lina Haddad
- Omar Nasser

Use the “Logged in as” selector in the page header to choose the user used for
event registration.

Running the seed script again resets the application database to its initial
data:

```bash
cd backend
npm run seed
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/events` | List, search, filter, and paginate events |
| GET | `/api/events/:id` | Retrieve one event |
| POST | `/api/events` | Create an event |
| PUT | `/api/events/:id` | Update an event |
| DELETE | `/api/events/:id` | Delete an event and its registrations |
| POST | `/api/events/:id/register` | Register a user for an event |
| GET | `/api/events/:id/attendees` | List an event’s attendees |
| GET | `/api/users` | List seeded users |
| GET | `/api/venues` | List venues |
| GET | `/api/stats/top-venues` | Rank venues by registrations |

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
