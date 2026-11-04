import Fastify, { FastifyInstance } from "fastify";
import { getCountry } from "../controllers/getCountryController.js";
import { getWeather } from "../controllers/getWeatherController.js";


const fastify = Fastify({ logger: true });
export const WeatherRoutes = async (fastify: FastifyInstance) => {
    fastify.get('/country', {schema: {
        querystring: {
            type: 'object',
            properties: {
                q: { type: 'string' },
                limit: { type: 'number' }
            }
        }
    }}, getCountry
    )


    fastify.get('/weather', {schema: {
        querystring: {
            type: 'object',
            properties: {
                q: {type: 'string'}
            }
        }
    }} ,getWeather)
}