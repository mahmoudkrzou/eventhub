import 'dotenv/config';
import mongoose from 'mongoose';
import connectDatabase from '../config/database.js';
import { connectElasticsearch } from '../config/elasticsearch.js';
import { rebuildEventSearchIndex } from '../services/eventSearchService.js';

const reindexEvents = async () => {
  try {
    await connectDatabase();
    await connectElasticsearch();

    const result = await rebuildEventSearchIndex();

    console.log(
      `Event search index rebuilt successfully`,
    );

    console.log(
      `Indexed ${result.indexedEvents} events`,
    );
  } catch (error) {
    console.error(
      `Event reindex failed: ${error.message}`,
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

reindexEvents();