import 'dotenv/config';
import app from './app.js';

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`EventHub API is running on http://localhost:${port}`);
});


// dotenv/config loads values from .env into process.env.
// process.env.PORT lets the environment choose the port.
// 3000 is a safe development fallback.
// app.listen() starts the HTTP server.