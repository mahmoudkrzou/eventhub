import 'dotenv/config';
import app from './app.js';
import connectDatabase from './config/database.js';
import { connectElasticsearch } from './config/elasticsearch.js';
import { ensureEventSearchIndex } from './services/eventSearchService.js';

const port = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDatabase();

    try {
      const elasticsearchConnected =
        await connectElasticsearch();

      if (elasticsearchConnected) {
        await ensureEventSearchIndex();
      }
    } catch (error) {
      console.warn(
        `Elasticsearch unavailable; MongoDB search fallback will be used: ${error.message}`,
      );
    }

    app.listen(port, () => {
      console.log(`EventHub API is running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`Failed to start EventHub API: ${error.message}`);
    process.exit(1);
  }
};

startServer();
