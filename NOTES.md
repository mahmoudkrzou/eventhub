# Technical Notes

## Priorities

I prioritized a complete working path through the application before optional
features:

1. Model the required data and relationships.
2. Implement and validate the REST API.
3. Enforce registration uniqueness and venue capacity.
4. Add repeatable seed data and backend integration tests.
5. Build the three required Vue pages.
6. Document a reproducible local setup.

Elasticsearch and JWT authentication were optional, so I left them out to focus
on correctness, validation, error handling, testing, and usability in the core
application.

## Relationship Modeling

An event stores references to one venue and one organizer. Venues and users are
independent entities that may be associated with multiple events, so embedding
copies of their data inside each event would introduce duplication and make
updates inconsistent.

Categories are embedded directly in each event as an array of normalized
strings. They are small values owned by the event and do not currently require
additional fields or an independent lifecycle.

The many-to-many relationship between users and events is represented by the
Registration collection. A registration stores the user, event, ticket count,
and creation date. This keeps registration-specific data out of the User and
Event documents and allows it to evolve independently.

MongoDB enforces a compound unique index on `user + event`. This provides a
database-level guarantee that one user cannot register for the same event more
than once. A separate index on `event` supports attendee and capacity queries.

## Search

The Event collection has a MongoDB text index covering `title` and
`description`. The event-list endpoint uses this index when the `q` parameter is
provided.

MongoDB text search satisfies the required functionality without introducing
the operational complexity of synchronizing event data with Elasticsearch.

City filtering first identifies matching venues and then filters events using
their venue references. Category filtering uses the normalized category values
stored on each event.

## Validation and Error Handling

Request bodies and route parameters are validated with Zod before controller
logic runs. Event creation and updates reject unknown fields so mistakes in API
requests are not silently ignored.

The API returns JSON errors consistently for validation failures, missing
resources, malformed JSON, duplicate registrations, capacity conflicts, and
unknown routes.

Mongoose schema validation remains in place as a second layer of protection
when documents are written to MongoDB.

## Registration and Capacity

A registration is rejected when:

- The user or event does not exist.
- The user already has a registration for the event.
- The requested ticket count would exceed the venue capacity.

Capacity is calculated from the sum of registered ticket counts rather than the
number of registration documents.

The unique MongoDB index also protects against duplicate registrations if two
requests pass the application-level duplicate check at nearly the same time.

## Event Deletion

Deleting an event also deletes registrations associated with that event. The
controller performs both operations explicitly so registrations do not remain
for an event that no longer exists.

For a larger production system, these writes should run inside a MongoDB
transaction to guarantee atomic behavior if one operation fails.

## Top Venues Aggregation

The top-venues endpoint uses a MongoDB aggregation pipeline. It joins
registrations to their events, groups registrations by venue, sorts the totals,
limits the result, and joins the corresponding venue information.

The ranking uses registration records, as requested by the task. Ticket totals
could be provided as a separate statistic if the product required both
measurements.

## Frontend Structure

API communication is kept in small service modules rather than directly inside
Vue templates. Views manage page-specific loading, error, empty, and success
states.

The selected user is loaded in the root component and shared with descendant
views using Vue's `provide` and `inject`. This avoids adding a global state
library for one small piece of shared state. The selected user ID is stored in
`localStorage` so it survives a browser refresh.

After creating an event, the frontend redirects to its detail page. After a
registration succeeds, the attendee data is reloaded so capacity and attendee
information remain synchronized with the backend.

## Testing

Backend integration tests cover:

- API health and JSON 404 behavior.
- Invalid event creation.
- Successful registration.
- Duplicate-registration rejection.
- Venue-capacity enforcement.
- Deleting registrations when an event is deleted.

Tests use a dedicated `eventhub_test` database and clear their own data. They do
not modify the development database.

The frontend is checked with ESLint, Oxlint, and a production Vite build.
Frontend behavior was also manually tested for searching, combined filters,
pagination, creation, details, registration, empty states, and API errors.

## Improvements With More Time

Given more time, I would add:

- MongoDB transactions or an atomic capacity-reservation design to prevent
  concurrent requests from exceeding venue capacity.
- More integration tests for event updates, search combinations, pagination,
  attendees, and the top-venues aggregation.
- Frontend component and end-to-end tests.
- Edit and delete controls in the frontend.
- URL-synchronized search and pagination state.
- Authentication and authorization for organizer-only event management.
- Production deployment configuration, structured logging, and monitoring.
- Elasticsearch only if the search requirements grow beyond MongoDB text
  search.