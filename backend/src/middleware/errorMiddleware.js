const notFoundHandler = (request, response, next) => {
  const error = new Error(
    `Route not found: ${request.method} ${request.originalUrl}`,
  );

  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, request, response, next) => {
  const statusCode = error.statusCode || 500;

  response.status(statusCode).json({
    message: error.message || 'Internal server error',
  });
};

export { errorHandler, notFoundHandler };