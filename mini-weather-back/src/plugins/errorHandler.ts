import { FastifyInstance } from 'fastify';
import { logger } from '../utils/logger.js';

export default async function errorHandlerPlugin(fastify: FastifyInstance) {
  fastify.setErrorHandler((error, request, reply) => {
    const typedError = error as { statusCode?: number; message?: string, stack?: string };
    const statusCode = typedError.statusCode || 500;
    const message = typedError.message || 'Internal Server Error';

    logger.error({
      statusCode,
      message,
      url: request.url,
      method: request.method,
      stack: typedError.stack,
    });

    reply.status(statusCode).send({
      success: false,
      error: message,
      statusCode: statusCode,
      ...(process.env.NODE_ENV === 'development' && { stack: typedError.stack }),
    });
  });


  fastify.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      success: false,
      error: 'Not Found',
      message: `Route ${request.method} ${request.url} does not exist`,
      statusCode: 404,
    });
  });
}