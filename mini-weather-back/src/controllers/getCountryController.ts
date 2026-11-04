
import { FastifyRequest, FastifyReply } from 'fastify';
import { searchLocation } from '../services/getCountryService.js';
import { logger } from '../utils/logger.js';
import type { GeoFeature, GeoQuery } from '../types/getCountry.type.js';


/**
 * Controller: GET /country
 * Searches for a country/location using Nominatim API
 */
export async function getCountry(
  request: FastifyRequest<{ Querystring: GeoQuery }>,
  reply: FastifyReply
) {
  try {
    const { q, limit = 5 } = request.query;

    if (!q || q.trim().length < 2) {
      return reply.status(400).send({
        success: false,
        error: 'Search query must be at least 2 characters long',
      });
    }

    const data = await searchLocation({ q, limit });

    // 4. Send the response
    return reply.status(200).send({
      success: true,
      query: q,
      count: data.length,
      data,
    });
  } catch (error) {
    // 5. Handle any errors
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error({ error: errorMessage, query: request.query.q }, '❌ getCountry failed');

    return reply.status(500).send({
      success: false,
      error: 'Failed to fetch country data',
      message: errorMessage,
    });
  }
}
