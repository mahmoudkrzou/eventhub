import cors from 'cors';
import express from 'express';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/errorMiddleware.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.disable('x-powered-by');

app.use(cors());
app.use(express.json());

app.get('/api/health', (request, response) => {
  response.status(200).json({
    status: 'ok',
    message: 'EventHub API is running',
  });
});

app.use('/api/users', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;