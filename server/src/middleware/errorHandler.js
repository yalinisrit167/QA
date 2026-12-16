import { ZodError } from 'zod';
import { sendError } from '../shared/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const errors = err.errors.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }));
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors
    });
  }

  if (err?.code === 'P2002') {
    return sendError(res, {
      statusCode: 409,
      message: 'A record with this unique value already exists'
    });
  }

  if (err?.code === 'P2025') {
    return sendError(res, {
      statusCode: 404,
      message: 'Requested record was not found'
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[ErrorHandler]', err);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: err.errors || []
  });
}
