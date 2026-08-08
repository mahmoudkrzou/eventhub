import { Client } from '@elastic/elasticsearch';

const isElasticsearchEnabled = () => {
  return process.env.ELASTICSEARCH_ENABLED !== 'false';
};

const elasticsearchClient = new Client({
  node:
    process.env.ELASTICSEARCH_URL ||
    'http://127.0.0.1:9200',
  requestTimeout: 5_000,
  maxRetries: 2,
});

const connectElasticsearch = async () => {
  if (!isElasticsearchEnabled()) {
    return false;
  }

  const information = await elasticsearchClient.info();

  console.log(
    `Elasticsearch connected: ${information.version.number}`,
  );

  return true;
};

export {
  connectElasticsearch,
  elasticsearchClient,
  isElasticsearchEnabled,
};