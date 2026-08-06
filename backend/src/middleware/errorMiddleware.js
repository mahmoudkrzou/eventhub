const notFoundHandler = (request, response, next) => {
  const error = new Error(
    `Route not found: ${request.method} ${request.originalUrl}`,
  );

  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, request, response, next) => {
  let statusCode =
    error.statusCode || error.status || 500;

  let message =
    error.message || 'Request failed';

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (error.name === 'ValidationError') {
    statusCode = 400;
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = 'Duplicate resource';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Internal server error';
  }

  response.status(statusCode).json({
    message,
  });
};

export { errorHandler, notFoundHandler };