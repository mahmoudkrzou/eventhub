import 'dotenv/config';
import app from './app.js';
import connectDatabase from './config/database.js';

const port = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(`EventHub API is running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`Failed to start EventHub API: ${error.message}`);
    process.exit(1);
  }
};

startServer();


// dotenv/config loads values from .env into process.env.
// process.env.PORT lets the environment choose the port.
// 3000 is a safe development fallback.
// app.listen() starts the HTTP server.