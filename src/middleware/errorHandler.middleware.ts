import { logger } from '../logger/logger';

export const errorHandler = (err: any, _req: any, res: any, _next: any) => {
  if (err.name === 'ZodError') {
    logger.warn('Validation error', err.errors);
    return res.status(400).json(err.errors);
  }

  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack
  });

  const statusCode = err.statusCode || 400;

  res.status(statusCode).json({
    message: err.message || 'Unexpected error'
  });
};
