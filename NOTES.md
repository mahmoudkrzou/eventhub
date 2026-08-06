# Technical Notes

## Relationship Modeling

An event stores references to one venue and one organizer. Venues and users are
independent entities that may be associated with multiple events, so embedding
copies of their data inside each event would create duplication and make updates
inconsistent.

Categories are stored directly on each event as an array of strings. They are
small values owned by the event and do not currently need additional fields or
an independent lifecycle.

The many-to-many relationship between users and events is modeled through the
Registration collection. A registration stores the user, event, ticket count,
and creation date. This allows registration-specific information to be added
without placing a growing array inside either User or Event.

MongoDB enforces a compound unique index on Registration using `user + event`.
This prevents one user from registering for the same event more than once.
A separate event index supports attendee and capacity queries.

## Text Search

Events have a MongoDB text index covering their title and description. The
events-list endpoint will use this index when a search query is supplied. This
keeps the required implementation within MongoDB and avoids adding
Elasticsearch before the core application is complete.

## Improvements With More Time

This section will be completed after the required application features are
implemented and tested.