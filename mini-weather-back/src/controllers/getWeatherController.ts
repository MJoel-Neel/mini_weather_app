
import { FastifyRequest, FastifyReply } from 'fastify';
import { fetchWeather } from '../services/getWeatherService.js';
import { logger } from '../utils/logger.js';
import type { FullWeatherResponse, WeatherQuery } from '../types/getWeather.type.js';


/**
 * Controller: GET /weather
 * Searches for a weather unsin Open-Meteo API
 */
export async function getWeather(
  request: FastifyRequest<{ Querystring: WeatherQuery }>,
  reply: FastifyReply
) {
  try {
    const { q } = request.query;

    if (!q || q.trim().length < 2) {
      return reply.status(400).send({
        success: false,
        error: 'Search query must be at least 2 characters long',
      });
    }

    const data = await fetchWeather({ q });

    return reply.status(200).send({
      success: true,
      query: q,
      data,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error({ error: errorMessage, query: request.query.q }, '❌ getCountry failed');
    return reply.status(500).send({
      success: false,
      error: 'Failed to fetch country data',
      message: errorMessage,
    });
  }
}
