import '../models/Venue.js';

import {
  elasticsearchClient,
  isElasticsearchEnabled,
} from '../config/elasticsearch.js';
import Event from '../models/Event.js';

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
  rebuildEventSearchIndex,
  toEventSearchDocument,
};