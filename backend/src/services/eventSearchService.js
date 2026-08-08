import {
  elasticsearchClient,
  isElasticsearchEnabled,
} from '../config/elasticsearch.js';
import Event from '../models/Event.js';
import '../models/Venue.js';

const getEventsIndexName = () => {
  return (
    process.env.ELASTICSEARCH_EVENTS_INDEX ||
    'eventhub-events'
  );
};

const getEventIndexDefinition = () => {
  return {
    settings: {
      number_of_shards: 1,
      number_of_replicas: 0,
      analysis: {
        normalizer: {
          lowercase_normalizer: {
            type: 'custom',
            filter: ['lowercase'],
          },
        },
      },
    },
    mappings: {
      dynamic: 'strict',
      properties: {
        title: {
          type: 'text',
        },
        description: {
          type: 'text',
        },
        city: {
          type: 'keyword',
          normalizer: 'lowercase_normalizer',
        },
        categories: {
          type: 'keyword',
        },
        startsAt: {
          type: 'date',
        },
      },
    },
  };
};

const toEventSearchDocument = (event) => {
  if (!event.venue?.city) {
    throw new Error(
      'Event venue must be populated before indexing',
    );
  }

  return {
    title: event.title,
    description: event.description,
    city: event.venue.city,
    categories: event.categories,
    startsAt: event.startsAt,
  };
};

const createEventSearchIndex = async () => {
  const index = getEventsIndexName();

  await elasticsearchClient.indices.create({
    index,
    ...getEventIndexDefinition(),
  });
};

const ensureEventSearchIndex = async () => {
  if (!isElasticsearchEnabled()) {
    return false;
  }

  const index = getEventsIndexName();

  const indexExists =
    await elasticsearchClient.indices.exists({
      index,
    });

  if (!indexExists) {
    await createEventSearchIndex();
  }

  return true;
};

const indexEventForSearch = async (event) => {
  if (!isElasticsearchEnabled()) {
    return false;
  }

  await ensureEventSearchIndex();

  await elasticsearchClient.index({
    index: getEventsIndexName(),
    id: event._id.toString(),
    document: toEventSearchDocument(event),
    refresh: 'wait_for',
  });

  return true;
};

const removeEventFromSearch = async (eventId) => {
  if (!isElasticsearchEnabled()) {
    return false;
  }

  const index = getEventsIndexName();

  const indexExists =
    await elasticsearchClient.indices.exists({
      index,
    });

  if (!indexExists) {
    return false;
  }

  try {
    await elasticsearchClient.delete({
      index,
      id: eventId.toString(),
      refresh: 'wait_for',
    });
  } catch (error) {
    if (error.meta?.statusCode === 404) {
      return false;
    }

    throw error;
  }

  return true;
};

const searchEventIds = async ({
  query,
  city,
  category,
  page,
  size,
}) => {
  if (!isElasticsearchEnabled()) {
    return null;
  }

  await ensureEventSearchIndex();

  const filters = [];

  if (city?.trim()) {
    filters.push({
      term: {
        city: city.trim().toLowerCase(),
      },
    });
  }

  if (category?.trim()) {
    filters.push({
      term: {
        categories: category.trim().toLowerCase(),
      },
    });
  }

  const searchResponse =
    await elasticsearchClient.search({
      index: getEventsIndexName(),
      from: (page - 1) * size,
      size,
      track_total_hits: true,
      _source: false,
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: query.trim(),
                fields: [
                  'title^2',
                  'description',
                ],
              },
            },
          ],
          filter: filters,
        },
      },
      sort: [
        {
          _score: {
            order: 'desc',
          },
        },
        {
          startsAt: {
            order: 'asc',
          },
        },
      ],
    });

  const total =
    typeof searchResponse.hits.total === 'number'
      ? searchResponse.hits.total
      : searchResponse.hits.total.value;

  return {
    eventIds: searchResponse.hits.hits.map(
      (hit) => hit._id,
    ),
    total,
  };
};

const rebuildEventSearchIndex = async () => {
  if (!isElasticsearchEnabled()) {
    console.log(
      'Elasticsearch is disabled; event reindex skipped',
    );

    return {
      indexedEvents: 0,
    };
  }

  const index = getEventsIndexName();

  const indexExists =
    await elasticsearchClient.indices.exists({
      index,
    });

  if (indexExists) {
    await elasticsearchClient.indices.delete({
      index,
    });
  }

  await createEventSearchIndex();

  const events = await Event.find()
    .populate('venue', 'city')
    .sort({ _id: 1 });

  if (events.length === 0) {
    return {
      indexedEvents: 0,
    };
  }

  const operations = events.flatMap((event) => [
    {
      index: {
        _index: index,
        _id: event._id.toString(),
      },
    },
    toEventSearchDocument(event),
  ]);

  const bulkResponse = await elasticsearchClient.bulk({
    operations,
    refresh: true,
  });

  if (bulkResponse.errors) {
    const failedItems = bulkResponse.items.filter(
      (item) => item.index?.error,
    );

    throw new Error(
      `Failed to index ${failedItems.length} events`,
    );
  }

  return {
    indexedEvents: events.length,
  };
};

export {
  ensureEventSearchIndex,
  getEventsIndexName,
  indexEventForSearch,
  rebuildEventSearchIndex,
  removeEventFromSearch,
  searchEventIds,
  toEventSearchDocument,
};