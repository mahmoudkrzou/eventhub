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
  toEventSearchDocument,
};