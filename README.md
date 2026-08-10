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
- Elasticsearch
- Official Elasticsearch JavaScript client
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

- Docker Compose for MongoDB and Elasticsearch
- Node.js 24, specified by `.nvmrc`

### Environment Note

MongoDB 8.3 encountered a Docker compatibility issue on my Ubuntu development machine with Linux kernel 7.0 (6.19+ kernels). The issue was identified through
the MongoDB container logs and resolved by using kernel 6.17.

This is an environment-specific MongoDB/kernel compatibility issue and is not
related to the application code. Docker Desktop on Windows and compatible Linux
kernels should not be affected.

## Implemented Features

- Seeded users, venues, events, and registrations
- Event list with pagination
- Elasticsearch relevance search across event titles and descriptions
- Automatic MongoDB text-search fallback when Elasticsearch is unavailable
- Elasticsearch synchronization for event creation, updates, and deletion
- Repeatable Elasticsearch index rebuilding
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

JWT authentication and Elasticsearch search were implemented as optional
extensions. MongoDB remains the source of truth, while Elasticsearch provides
relevance-ranked event search. The API automatically falls back to MongoDB text
search if Elasticsearch is disabled or unavailable.


## Prerequisites

Before installing EventHub, make sure the following tools are available on your machine:

- Git
- Docker with Docker Compose
- NVM (Node Version Manager)
- Node.js 24

If you already have these tools installed, you can skip to the Installation section, following are instructions to install them on Linux Ubuntu.

1. Install Git

Git is required to clone the repository.

```bash
sudo apt update
sudo apt install git
```

Verify:

```bash
git --version
```

2. Install Docker and Docker Compose

Docker is used to run MongoDB and Elasticsearch.

Follow Docker's official installation instructions:

```bash
https://docs.docker.com/engine/install/ubuntu/
```

After installation, verify:

```bash
docker --version
docker compose version
```

3. Install NVM and Node.js 24

EventHub uses Node.js 24.

Install NVM by following the official NVM installation instructions:

```bash
https://github.com/nvm-sh/nvm#installing-and-updating
```

After installing NVM, close and reopen your terminal, then verify:

```bash
nvm --version
```

You do not need to manually install Node.js yet. After cloning the repository, the project's .nvmrc file will be used to install the correct Node.js version.


## Installation

Clone the public repository and enter it:

```bash
git clone https://github.com/mahmoudkrzou/eventhub.git
cd eventhub
```

The project includes an `.nvmrc` file. From the repository root, run:

```bash
nvm install
nvm use
```

Confirm the Node.js version:

```bash
node --version
```

Elasticsearch requires a higher virtual-memory map limit on Linux. Apply it
before starting the Docker services:

```bash
sudo sysctl -w vm.max_map_count=1048576
```

This setting lasts until the next reboot. For a persistent Linux configuration,
follow the Elasticsearch operating-system setup guidance for your environment.

Start MongoDB and Elasticsearch:

```bash
docker compose up --detach
```

Confirm that both services are running:

```bash
docker compose ps
```

Wait until `eventhub-elasticsearch` reports `healthy`. The first startup may
take longer while Docker downloads the Elasticsearch image.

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

The backend environment example also enables Elasticsearch at
`http://127.0.0.1:9200` and configures the `eventhub-events` index. Set
`ELASTICSEARCH_ENABLED=false` if Elasticsearch should not be used; event search
will then use MongoDB text search.

Install the backend dependencies:

```bash
cd backend
npm ci
```

Seed MongoDB and rebuild the Elasticsearch event index:

```bash
npm run seed
```

The seed command creates the demonstration data and indexes the seeded events.
To rebuild only the Elasticsearch index later, run:

```bash
npm run search:reindex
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
development database. Elasticsearch is disabled during automated tests so the
MongoDB fallback is deterministic and independently verified. Live
Elasticsearch search and create/update/delete synchronization were also tested
manually.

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
│   │   ├── services/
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

Stop MongoDB and Elasticsearch while preserving their data:

```bash
docker compose stop
```

Start both services again later:

```bash
docker compose up --detach
```

To stop and remove the container while preserving the named volume:

```bash
docker compose down
```
