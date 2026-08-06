import cors from 'cors';
import express from 'express';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (request, response) => {
  response.status(200).json({
    status: 'ok',
    message: 'EventHub API is running',
  });
});

export default app;


// What each part does:

// express() creates the application.
// app.use() installs middleware that runs before routes.
// cors() allows requests from another origin, such as Vue on port 5173.
// express.json() parses JSON request bodies.
// app.get() handles a GET request at a specific URL.
// response.status(200) sets the HTTP status.
// response.json() serializes a JavaScript object as JSON.
// export default app allows another file to import this application.
// request is currently unused, but Express always passes it to the route handler.