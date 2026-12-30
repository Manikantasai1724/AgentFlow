import type { ErrorRequestHandler } from 'express';
// Centralized error handling middleware
const errorHandler: ErrorRequestHandler = (err: Error & { statusCode?: number }, req, res, next) => {
  console.error('Unhandled Server Error:', err);

  // Set response code (default to 500)
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    // Omit stack trace in production environment configurations
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

export default errorHandler;
